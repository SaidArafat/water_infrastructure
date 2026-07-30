import { NextRequest, NextResponse } from "next/server";
import { fetchWFSLayerWithAuth } from "@/lib/geoserver";

/**
 * Optional proxy: `GET /api/wfs/desalination_plants`
 *
 * Only needed if the GeoServer WFS endpoint is locked down and requires
 * Basic Auth — the credentials then live in server-only env vars
 * (GEOSERVER_BASIC_AUTH_USER / GEOSERVER_BASIC_AUTH_PASSWORD) and never
 * reach the browser. If your `GetFeature` endpoint is public/anonymous,
 * you don't need this route at all — `useWFSLayer` calls GeoServer
 * directly from the client.
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { layer: string } }
) {
  const cqlFilter = request.nextUrl.searchParams.get("cql_filter") ?? undefined;

  try {
    const data = await fetchWFSLayerWithAuth(params.layer, { cqlFilter });
    return NextResponse.json(data, {
      headers: { "Cache-Control": "s-maxage=300, stale-while-revalidate=60" },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown GeoServer error";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
