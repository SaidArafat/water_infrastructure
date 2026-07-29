"use client";

import { useEffect, useRef, useState } from "react";
import { SectionPanel } from "../ui/SectionPanel";
import { COLORS, LAYER_LABELS_AR, LAYER_NAMES } from "@/lib/constants";
import { fetchWFSLayer } from "@/lib/geoserver";

const MAP_LEGEND: Array<{ key: keyof typeof COLORS; label: string; kind: "point" | "line" }> = [
  { key: "desalination", label: LAYER_LABELS_AR.desalination, kind: "point" },
  { key: "purification", label: LAYER_LABELS_AR.purification, kind: "point" },
  { key: "pumping", label: LAYER_LABELS_AR.pumping, kind: "point" },
  { key: "reservoirs", label: LAYER_LABELS_AR.reservoirs, kind: "point" },
  { key: "wells", label: LAYER_LABELS_AR.wells, kind: "point" },
  { key: "observation", label: LAYER_LABELS_AR.observation, kind: "point" },
  { key: "pipelines", label: LAYER_LABELS_AR.pipelines, kind: "line" },
];

// Fetching full features (no propertyName restriction) below, so this is
// only needed as the key set for addPointsFor's type — see the comment on
// the query effect for why propertyName trimming was removed.
const POINT_LAYER_KEYS = ["desalination", "purification", "pumping", "reservoirs", "wells", "observation"] as const;
type PointLayerKey = (typeof POINT_LAYER_KEYS)[number];

// Without a region filter, cap points per layer so an "overview" view of a
// production dataset (thousands of rows) doesn't try to render them all at
// once. Selecting a region removes this cap — a single region's assets are
// a bounded, renderable set.
const OVERVIEW_CAP = 300;

export interface AssetMapProps {
  cql: Record<"desalination" | "purification" | "pumping" | "reservoirs" | "wells" | "observation" | "pipelines", string | undefined>;
  regionSelected: boolean;
}

export function AssetMap({ cql, regionSelected }: AssetMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<__esri.MapView | null>(null);
  const graphicsLayerRef = useRef<__esri.GraphicsLayer | null>(null);
  const [rendered, setRendered] = useState(0);
  const [capped, setCapped] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function init() {
      if (!containerRef.current) return;
      const [Map, MapView, GraphicsLayer] = await Promise.all([
        import("@arcgis/core/Map").then((m) => m.default),
        import("@arcgis/core/views/MapView").then((m) => m.default),
        import("@arcgis/core/layers/GraphicsLayer").then((m) => m.default),
      ]);
      if (cancelled || !containerRef.current) return;

      const graphicsLayer = new GraphicsLayer();
      const map = new Map({ basemap: "dark-gray-vector", layers: [graphicsLayer] });
      const view = new MapView({
        container: containerRef.current,
        map,
        center: [45, 24.5],
        zoom: 5,
        constraints: { snapToZoom: false },
        popup: { dockEnabled: false },
      });
      view.ui.remove("attribution");

      viewRef.current = view;
      graphicsLayerRef.current = graphicsLayer;
    }

    init();
    return () => {
      cancelled = true;
      viewRef.current?.destroy();
      viewRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Query GeoServer directly — scoped by the same region CQL filter as the
  // rest of the dashboard, and capped when there's no filter so an overview
  // never tries to pull an entire production layer's worth of points into
  // the browser. NOT trimming `propertyName` here anymore: WFS only omits
  // geometry when you explicitly restrict properties, and guessing the
  // exact geometry/attribute column names against a schema we can't see
  // live was the actual bug (map rendered zero points). Fetching full
  // features guarantees geometry comes back; re-add propertyName trimming
  // once the real column names are confirmed against your GeoServer.
  useEffect(() => {
    let cancelled = false;

    async function populate() {
      const layer = graphicsLayerRef.current;
      if (!layer) return;
      const [Graphic, Point, Polyline] = await Promise.all([
        import("@arcgis/core/Graphic").then((m) => m.default),
        import("@arcgis/core/geometry/Point").then((m) => m.default),
        import("@arcgis/core/geometry/Polyline").then((m) => m.default),
      ]);
      if (cancelled) return;

      layer.removeAll();
      let total = 0;
      let anyCapped = false;

      const maxFeatures = regionSelected ? undefined : OVERVIEW_CAP;

      const addPointsFor = async (
        key: PointLayerKey,
        color: string,
        title: (p: any) => string,
        content: (p: any) => string
      ) => {
        const res = await fetchWFSLayer<any>(LAYER_NAMES[key], {
          cqlFilter: cql[key],
          maxFeatures,
        });
        if (maxFeatures && res.totalFeatures > maxFeatures) anyCapped = true;
        for (const f of res.features) {
          if (!f.geometry || f.geometry.type !== "Point") continue;
          const [lon, lat] = f.geometry.coordinates as number[];
          total++;
          layer.add(
            new Graphic({
              geometry: new Point({ longitude: lon, latitude: lat }),
              symbol: { type: "simple-marker", color, size: 8, outline: { color: "#0A1120", width: 1.2 } },
              popupTemplate: { title: title(f.properties), content: content(f.properties) },
            })
          );
        }
      };

      await Promise.all([
        addPointsFor(
          "desalination",
          COLORS.desalination,
          (p) => p.DPlnt_Nm_a,
          (p) => `محطة تحلية · ${p.RegName_ar}<br/>الحالة: ${p.OP_Stat === 1 ? "تعمل" : "مخططة/غير عاملة"}<br/>السعة: ${Number(p.D_Des_Cap).toLocaleString("en-US")} م³/يوم`
        ),
        addPointsFor(
          "purification",
          COLORS.purification,
          (p) => p.Plnt_Nm_ar,
          (p) => `محطة تنقية · ${p.RegName_ar}<br/>الحالة: ${p.OP_Stat === 1 ? "تعمل" : "مخططة/غير عاملة"}<br/>التشغيلية: ${Number(p.D_Op_Cap).toLocaleString("en-US")} م³/يوم`
        ),
        addPointsFor(
          "pumping",
          COLORS.pumping,
          (p) => p.PS_Nm_ar,
          (p) => `محطة ضخ · ${p.RegName_ar}<br/>الحالة: ${p.OP_Stat === 1 ? "تعمل" : "مخططة/غير عاملة"}`
        ),
        addPointsFor(
          "reservoirs",
          COLORS.reservoirs,
          (p) => p.TK_Nm_ar,
          (p) => `خزان · ${p.RegName_ar}<br/>السعة (أفق +75): ${Number(p.To_Cap_P75).toLocaleString("en-US")} م³`
        ),
        addPointsFor(
          "wells",
          COLORS.wells,
          (p) => p.اسم_و,
          (p) => `بئر إنتاج · ${p.المنط}<br/>الحالة: ${p.الحال}<br/>العمق: ${p.العمق} م`
        ),
        addPointsFor(
          "observation",
          COLORS.observation,
          (p) => p.WELL_CODE,
          (p) => `بئر مراقبة · ${p.REGION}<br/>الحالة: ${p.STATUS}`
        ),
        (async () => {
          const res = await fetchWFSLayer<any>(LAYER_NAMES.pipelines, {
            cqlFilter: cql.pipelines,
            maxFeatures,
          });
          if (maxFeatures && res.totalFeatures > maxFeatures) anyCapped = true;
          for (const f of res.features) {
            if (!f.geometry || f.geometry.type !== "MultiLineString") continue;
            total++;
            layer.add(
              new Graphic({
                geometry: new Polyline({ paths: f.geometry.coordinates as number[][][] }),
                symbol: {
                  type: "simple-line",
                  color: COLORS.pipelines,
                  width: 2.5,
                  style: f.properties.OP_Stat === 1 ? "solid" : "dash",
                },
                popupTemplate: {
                  title: f.properties.PL_Nm_ar,
                  content: `خط نقل · ${f.properties.RegName_ar}<br/>الطول: ${(f.properties.length_m / 1000).toFixed(1)} كم`,
                },
              })
            );
          }
        })(),
      ]);

      if (!cancelled) {
        setRendered(total);
        setCapped(anyCapped);
      }
    }

    populate();
    return () => {
      cancelled = true;
    };
  }, [cql, regionSelected]);

  return (
    <SectionPanel
      title="خريطة الأصول"
      tag={capped ? `عرض أول ${rendered} أصل (نطاق غير مُصفّى)` : `${rendered} أصل معروض`}
    >
      <div
        ref={containerRef}
        className="arcgis-map-container flex-1 min-h-0 rounded-[10px] overflow-hidden border border-border"
      />
      <div className="shrink-0 flex flex-wrap gap-x-2.5 gap-y-0.5 mt-1.5">
        {MAP_LEGEND.map((item) => (
          <div key={item.key} className="flex items-center gap-1 text-[9px] text-muted">
            {item.kind === "point" ? (
              <span className="w-1.5 h-1.5 rounded-full inline-block" style={{ background: COLORS[item.key] }} />
            ) : (
              <span className="w-3 h-0.5 inline-block" style={{ background: COLORS[item.key] }} />
            )}
            {item.label}
          </div>
        ))}
      </div>
    </SectionPanel>
  );
}