import { NextRequest, NextResponse } from "next/server";
import { fetchWFSLayer } from "@/lib/geoserver";

/**
 * GET /api/aggregate/<layer>?groupBy=RegName_ar&sum=D_Des_Cap,D_Op_Cap&cql_filter=...
 *
 * WFS `GetFeature` has no GROUP BY / SUM — it returns rows, full stop. So
 * for anything a chart needs as "N per region" or "total capacity", one of
 * two things has to aggregate:
 *
 *   1. A GeoServer SQL View (a virtual layer backed by a GROUP BY query on
 *      the actual database) — GeoServer does the aggregation, this app
 *      just calls it like any other WFS layer. This is the right answer
 *      once your layers are backed by PostGIS/Oracle/etc. and you're past
 *      a few thousand rows per layer. See README → "Scaling past this".
 *
 *   2. This route — until/unless you have SQL views, it fetches ONLY the
 *      columns being grouped/summed (`propertyName=<groupBy>,<sum...>`,
 *      no geometry, no unrelated attributes) with server-side paging, and
 *      aggregates in Node. The browser never sees the raw rows — only the
 *      grouped totals below. It's still an O(n) scan per request, so it's
 *      a stopgap for "thousands," not "millions," of rows per layer.
 *
 * Response shape:
 *   { count: number, sums: {field: number}, groups?: [{ key, count, sums }] }
 */

const PAGE_SIZE = 2000;
const MAX_PAGES = 50; // safety cap: 100k rows per aggregate request

export async function GET(request: NextRequest, { params }: { params: { layer: string } }) {
  const sp = request.nextUrl.searchParams;
  const groupBy = sp.get("groupBy") || undefined;
  const sumFields = (sp.get("sum") || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const cqlFilter = sp.get("cql_filter") || undefined;

  const propertyNames = [...new Set([groupBy, ...sumFields].filter(Boolean))] as string[];

  try {
    const groups = new Map<string, { count: number; sums: Record<string, number> }>();
    const totalSums: Record<string, number> = Object.fromEntries(sumFields.map((f) => [f, 0]));
    let totalCount = 0;

    for (let page = 0; page < MAX_PAGES; page++) {
      const data = await fetchWFSLayer<Record<string, unknown>>(params.layer, {
        cqlFilter,
        propertyNames: propertyNames.length ? propertyNames : undefined,
        maxFeatures: PAGE_SIZE,
        startIndex: page * PAGE_SIZE,
      });

      for (const f of data.features) {
        totalCount++;
        const key = groupBy ? String(f.properties[groupBy] ?? "غير محدد") : "__all__";
        const bucket = groups.get(key) ?? { count: 0, sums: Object.fromEntries(sumFields.map((f2) => [f2, 0])) };
        bucket.count++;
        for (const field of sumFields) {
          const v = Number(f.properties[field] ?? 0) || 0;
          bucket.sums[field] += v;
          totalSums[field] += v;
        }
        groups.set(key, bucket);
      }

      if (data.features.length < PAGE_SIZE) break; // last page
    }

    const response: {
      count: number;
      sums: Record<string, number>;
      groups?: { key: string; count: number; sums: Record<string, number> }[];
    } = { count: totalCount, sums: totalSums };

    if (groupBy) {
      response.groups = [...groups.entries()]
        .map(([key, v]) => ({ key, count: v.count, sums: v.sums }))
        .sort((a, b) => b.count - a.count);
    }

    return NextResponse.json(response, {
      headers: { "Cache-Control": "s-maxage=120, stale-while-revalidate=60" },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown aggregation error";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
