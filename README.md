# نظام إدارة البنية التحتية للمياه — لوحة معلومات الأصول

Next.js 14 (App Router) + TypeScript + Tailwind dashboard reading live from
your GeoServer `infrastrucure_master` workspace. Every chart is backed by a
targeted query — nothing bulk-loads a full layer to compute a number in the
browser. See **"How data gets to a chart"** below; that's the part worth
reading before extending this.

## ⚠️ Credential exposure — do this first

The `curl -u admin:...` command you shared has a live GeoServer admin
password in plain text. Rotate it in GeoServer's user management. Nothing
in this repo contains it — `.env.local.example` only has empty placeholders
— and this app never needs admin/REST credentials: publishing
(`PUT .../rest/workspaces/.../datastores/.../file.gpkg`) is GeoServer's REST
API and is an operator/CI concern; this app only ever calls the WFS/OWS
`GetFeature` endpoint (read-only).

## Getting started

```bash
cp .env.local.example .env.local   # fill in your GeoServer URL/workspace
npm install
npm run dev                        # http://localhost:3000
```

## How data gets to a chart

**The rule: no hook or component downloads a full layer's features just to
count, sum, or sort them.** With a handful of rows per layer that wouldn't
matter; with the "thousands of records" you mentioned, it would mean
shipping the whole dataset (geometry included) to every browser tab on
every page load. Instead, each chart maps to one of four query shapes:

| Need                                   | Query                                                    | Where |
|-----------------------------------------|-----------------------------------------------------------|-------|
| "N stations", "N in region X"          | WFS `resultType=hits` — GeoServer returns a count, zero features cross the wire | `lib/geoserver.ts#fetchWFSHits`, `hooks/useWFSCount.ts` |
| "Top 5 by capacity"                     | WFS `sortBy` + `count` — sorted and capped server-side     | `lib/geoserver.ts#fetchWFSTopN`, `hooks/useWFSTopN.ts` |
| "Total capacity", "count/sum per region"| GROUP BY + SUM — WFS itself can't aggregate (see below), so a Next.js route does it | `app/api/aggregate/[layer]/route.ts`, `hooks/useAggregate.ts` |
| The map (needs geometry)                | WFS `cql_filter` (region) + `propertyName` (trimmed columns) + a row cap when unfiltered | `components/dashboard/AssetMap.tsx` |

`hooks/useDashboardData.ts` is the one place that wires all of this
together per chart — open it to see exactly which query shape backs which
panel.

### Why there's a `/api/aggregate` route at all

WFS `GetFeature` returns rows; it has no `GROUP BY` / `SUM`. Two ways to get
an aggregated number without shipping raw rows to the *browser*:

1. **A GeoServer SQL View** (a virtual layer backed by a `GROUP BY` query
   against the actual database) — GeoServer does the aggregation at the
   data source, and this app would call it exactly like any other WFS
   layer. **This is the right long-term answer once you're past a few
   thousand rows per layer** — see "Scaling past this" below for the exact
   SQL views to add.
2. **`app/api/aggregate/[layer]/route.ts`** — what's implemented now. It
   asks GeoServer for *only* the columns being grouped/summed
   (`propertyName=RegName_ar,D_Des_Cap`, no geometry, no unrelated
   attributes) with server-side paging, and aggregates in Node. The
   **browser never sees the raw rows** — only the small grouped result. It's
   still an O(n) scan per request on the Node side, so it's a solid stopgap
   for thousands of rows, not the answer for millions.

### The region filter

Selecting a region in the topbar builds a real `cql_filter` per layer
(`lib/cql.ts#buildRegionCqlForLayer`) and re-queries — it does not filter an
already-downloaded array. Two things worth knowing:

- Each layer spells some regions inconsistently in the raw data (e.g.
  `"الحدود الشمالية"` vs `"الحدود الشماليه"`). `lib/constants.ts#REGION_RAW_VARIANTS`
  maps a normalized region to every raw spelling so the CQL `IN (...)`
  filter still matches. Extend that map as you find more variants.
- The region-comparison charts (`توزيع الأصول حسب المنطقة`, the
  design/operational-by-region bar) deliberately **stay unfiltered** even
  when a region is selected — filtering a "compare all regions" chart down
  to one region would defeat its purpose. Everything else (KPIs, the map,
  tech/classification donuts, top-5 tables) is filtered.
- The filter dropdown itself is a static list of Saudi Arabia's 13 regions
  (`lib/constants.ts#KSA_REGIONS`), not derived by scanning the dataset —
  region names are a fixed enumeration, so that belongs in config, not a
  query.

### The map

`AssetMap.tsx` queries GeoServer directly (it's not handed pre-fetched
features as a prop). With a region selected, it fetches that region's
assets, trimmed to only the properties the popup shows. With **no** region
selected, it caps each layer at `OVERVIEW_CAP` (300, in the same file) so an
"overview" of a large production dataset never tries to render every point
in the country at once — the panel's tag shows "عرض أول N أصل" when capped.
For real production scale, the next step here is bounding-box-driven
loading (query only what's in the current map viewport, refetch on
pan/zoom) — not implemented yet, flagged as the obvious next iteration.

## Scaling past this: GeoServer SQL Views

Once your layers are in the thousands, replace `/api/aggregate` calls with
real GeoServer SQL Views — they push the `GROUP BY`/`SUM` down to the
database instead of scanning rows in Node. If your datastore is PostGIS (or
another JDBC store — GeoServer's GeoPackage store supports SQL views too in
recent versions), add a view per aggregate you need, e.g.:

```sql
-- exposed as workspace layer `desal_capacity_by_region`
SELECT
  "RegName_ar" AS region,
  count(*)      AS n,
  sum("D_Des_Cap") AS design_cap,
  sum("D_Op_Cap")  AS op_cap
FROM desalination_plants
GROUP BY "RegName_ar";
```

Publish that as a SQL View layer in GeoServer, then swap the matching call
in `useDashboardData.ts` from `useAggregate("desalination_plants", {...})`
to a plain `useWFSLayer("desal_capacity_by_region")` — GeoServer already
did the grouping, so it's just a small feature collection read. The
`hooks/useAggregate.ts` / `/api/aggregate` path can stay as a fallback for
anything you haven't built a view for yet.

## Project layout

```
lib/geoserver.ts        WFS client: fetchWFSLayer / fetchWFSHits / fetchWFSTopN
lib/cql.ts                Region CQL filter builder + combinators
lib/format.ts              Small formatters/mergers over already-aggregated results
lib/constants.ts            Layer names, colors, region field map, region name normalization
lib/types.ts                  Per-layer WFS property interfaces

hooks/useWFSCount.ts     resultType=hits wrapper (SWR)
hooks/useWFSTopN.ts        sortBy+count wrapper (SWR)
hooks/useAggregate.ts        /api/aggregate wrapper (SWR)
hooks/useDashboardData.ts       composes all of the above per chart

app/api/aggregate/[layer]/route.ts   server-side GROUP BY/SUM proxy
app/api/wfs/[layer]/route.ts           optional Basic-Auth proxy (see below)
app/page.tsx                              binds hook output to components/dashboard/*
components/dashboard/AssetMap.tsx           self-fetching ArcGIS JS API map
```

## If the WFS endpoint needs auth

Don't put credentials in a `NEXT_PUBLIC_*` env var (ships to every
browser). Use `app/api/wfs/[layer]/route.ts` — it reads server-only
`GEOSERVER_BASIC_AUTH_USER` / `GEOSERVER_BASIC_AUTH_PASSWORD` and attaches
the `Authorization` header server-side. Point the relevant hook at
`/api/wfs/<layer>` instead of GeoServer directly, and do the equivalent for
`/api/aggregate` (it currently calls `fetchWFSLayer` unauthenticated —
swap to `fetchWFSLayerWithAuth` in that route if your endpoint needs it).

## Stack

Next.js 14 (App Router) · TypeScript · Tailwind CSS · SWR · Recharts ·
`@arcgis/core` (ArcGIS API for JavaScript) · Google Fonts (Tajawal, IBM Plex
Sans Arabic, JetBrains Mono) via `next/font`.
