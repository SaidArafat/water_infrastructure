/**
 * Thin client around the GeoServer WFS `GetFeature` endpoint.
 *
 * This talks to the same `infrastrucure_master` workspace you publish to
 * with the REST API (the `PUT .../datastores/<layer>/file.gpkg` calls) —
 * publishing and reading are two different GeoServer APIs (REST vs WFS/OWS),
 * so nothing here touches the admin/REST side or needs those credentials.
 *
 * ⚠️ The curl example you pasted has a live admin password in plain text
 * (`admin:...`). Treat that as compromised — rotate it in GeoServer's user
 * management, and going forward keep publishing credentials out of shell
 * history / chat / committed files. The REST publish step should only ever
 * run from a trusted CI/admin machine, never from this Next.js app.
 *
 * SCALE NOTE: with thousands of rows per layer, nothing in this app should
 * ever fetch a full unfiltered layer to the browser just to count or sum it.
 * The functions below map to the three query patterns that actually keep
 * payload small:
 *   - fetchWFSHits    → maxFeatures=1 GetFeature, reads totalFeatures — one
 *                        row downloaded, not zero (resultType=hits isn't
 *                        reliably supported for JSON output — see fetchWFSHits)
 *   - fetchWFSTopN     → sortBy + count  — only the N rows you're going to render
 *   - fetchWFSLayer     → cql_filter + propertyName (+ optional bbox) for the
 *                         map, trimmed to the fields actually drawn/popup'd
 * True GROUP BY / SUM aggregation (region totals, capacity sums) isn't
 * something WFS GetFeature can do at all — see app/api/aggregate/[layer]
 * for how that's handled without pulling raw rows into the browser.
 */

export interface GeoJSONFeature<P> {
  type: "Feature";
  id: string;
  geometry: GeoJSON.Geometry;
  geometry_name?: string;
  properties: P;
}

export interface WFSFeatureCollection<P> {
  type: "FeatureCollection";
  totalFeatures: number;
  numberMatched: number;
  numberReturned: number;
  timeStamp: string;
  crs?: unknown;
  features: GeoJSONFeature<P>[];
}

const GEOSERVER_URL =
  process.env.NEXT_PUBLIC_GEOSERVER_URL ?? "https://geo-server.vara360.com/geoserver";
const WORKSPACE = process.env.NEXT_PUBLIC_GEOSERVER_WORKSPACE ?? "infrastrucure_master";

export interface FetchWFSLayerOptions {
  /** CQL filter, e.g. `OP_Stat=1` or `RegName_ar IN ('الرياض')` */
  cqlFilter?: string;
  /** Cap the number of returned features (maps to WFS `count`) */
  maxFeatures?: number;
  /** WFS `startIndex` — paginate through a layer N rows at a time */
  startIndex?: number;
  /** Only fetch these attributes (+ geometry) — cuts payload a lot on wide schemas */
  propertyNames?: string[];
  /** `field asc|desc` (WFS 2.0 sortBy), e.g. "D_Op_Cap D" for descending */
  sortBy?: string;
  /** `minx,miny,maxx,maxy[,CRS]` — restrict to a map viewport */
  bbox?: string;
  /** Reproject on the server; defaults to WGS84 to match the source data */
  srsName?: string;
  signal?: AbortSignal;
}

function buildParams(layerName: string, opts: FetchWFSLayerOptions, resultType?: "hits") {
  const params = new URLSearchParams({
    service: "WFS",
    version: "2.0.0",
    request: "GetFeature",
    typeNames: `${WORKSPACE}:${layerName}`,
    outputFormat: "application/json",
    srsName: opts.srsName ?? "EPSG:4326",
  });
  if (opts.cqlFilter) params.set("cql_filter", opts.cqlFilter);
  if (opts.maxFeatures) params.set("count", String(opts.maxFeatures));
  if (opts.startIndex) params.set("startIndex", String(opts.startIndex));
  if (opts.propertyNames?.length) params.set("propertyName", opts.propertyNames.join(","));
  if (opts.sortBy) params.set("sortBy", opts.sortBy);
  if (opts.bbox) params.set("bbox", opts.bbox);
  if (resultType) params.set("resultType", resultType);
  return params;
}

/** Build the WFS GetFeature URL — exported for "open in GeoServer" / debug links. */
export function buildWFSUrl(layerName: string, opts: FetchWFSLayerOptions = {}): string {
  return `${GEOSERVER_URL}/${WORKSPACE}/ows?${buildParams(layerName, opts).toString()}`;
}

/**
 * GeoServer reports service exceptions as an OWS XML ExceptionReport by
 * default — regardless of the `outputFormat` you asked for on success.
 * So a bad request can come back as HTTP 200 *or* 400 with an XML body,
 * and blindly calling `res.json()` on that just throws a useless
 * "Unexpected token '<'" SyntaxError. Read as text first, and if it's not
 * JSON, pull GeoServer's actual <ExceptionText> out so the real cause
 * (bad CQL, unknown property, wrong typeName, ...) is visible.
 */
async function runFetch<T>(url: string, layerName: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(url, { signal });
  const text = await res.text();
  const contentType = res.headers.get("content-type") ?? "";

  if (!res.ok || !contentType.includes("json")) {
    const exceptionText = text.match(
      /<(?:ows:)?ExceptionText[^>]*>([\s\S]*?)<\/(?:ows:)?ExceptionText>/i
    )?.[1]?.trim();
    throw new Error(
      exceptionText
        ? `GeoServer error for layer "${layerName}": ${exceptionText}`
        : `GeoServer WFS request failed for layer "${layerName}" (${res.status} ${res.statusText}): ${text.slice(0, 300)}`
    );
  }

  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    throw new Error(`GeoServer returned a non-JSON response for layer "${layerName}"`);
  }
  if (!json || typeof json !== "object" || !("features" in json)) {
    throw new Error(`GeoServer returned an OWS exception for layer "${layerName}"`);
  }
  return json as T;
}

/**
 * Fetch matching features. Always pass `propertyNames` when you don't need
 * every column (the map component does — geometry + display fields only),
 * and prefer `cqlFilter`/`sortBy`+`maxFeatures` over fetching broad and
 * slicing/sorting client-side.
 */
export async function fetchWFSLayer<P = Record<string, unknown>>(
  layerName: string,
  opts: FetchWFSLayerOptions = {}
): Promise<WFSFeatureCollection<P>> {
  const url = `${GEOSERVER_URL}/${WORKSPACE}/ows?${buildParams(layerName, opts).toString()}`;
  return runFetch<WFSFeatureCollection<P>>(url, layerName, opts.signal);
}

/**
 * A count, via a minimal GetFeature request (`maxFeatures=1`, default
 * columns) — NOT `resultType=hits`. Some GeoServer setups don't implement
 * JSON output for hits-only requests and silently fall back to XML no
 * matter what `outputFormat` you ask for, which is exactly the class of
 * bug this app hit. `totalFeatures` is present on every normal WFS JSON
 * response regardless of how many features you actually asked for, so
 * this reuses the exact request shape that's already proven to work (the
 * same one `fetchWFSLayer` uses everywhere else) instead of a separate,
 * less-supported code path — one feature row crosses the wire, not the
 * whole match set.
 */
export async function fetchWFSHits(
  layerName: string,
  opts: Pick<FetchWFSLayerOptions, "cqlFilter" | "signal"> = {}
): Promise<number> {
  const data = await fetchWFSLayer<unknown>(layerName, { ...opts, maxFeatures: 1 });
  return data.totalFeatures;
}

/**
 * Top-N query: sort server-side and only pull back `count` rows. Use this
 * instead of downloading a full layer and doing `.sort().slice(0, 5)` in
 * the browser.
 */
export async function fetchWFSTopN<P = Record<string, unknown>>(
  layerName: string,
  opts: FetchWFSLayerOptions & { count: number; sortBy: string }
): Promise<GeoJSONFeature<P>[]> {
  const data = await fetchWFSLayer<P>(layerName, { ...opts, maxFeatures: opts.count });
  return data.features;
}

/**
 * Server-side variant for use inside a Next.js Route Handler when the
 * endpoint needs Basic Auth. Keep this OUT of any client component — it
 * reads server-only env vars.
 */
export async function fetchWFSLayerWithAuth<P = Record<string, unknown>>(
  layerName: string,
  opts: FetchWFSLayerOptions = {}
): Promise<WFSFeatureCollection<P>> {
  const user = process.env.GEOSERVER_BASIC_AUTH_USER;
  const pass = process.env.GEOSERVER_BASIC_AUTH_PASSWORD;
  const url = `${GEOSERVER_URL}/${WORKSPACE}/ows?${buildParams(layerName, opts).toString()}`;

  const headers: HeadersInit = {};
  if (user && pass) {
    headers.Authorization = `Basic ${Buffer.from(`${user}:${pass}`).toString("base64")}`;
  }

  const res = await fetch(url, { headers, signal: opts.signal, cache: "no-store" });
  if (!res.ok) {
    throw new Error(
      `GeoServer WFS request failed for layer "${layerName}" (${res.status} ${res.statusText})`
    );
  }
  return res.json();
}
