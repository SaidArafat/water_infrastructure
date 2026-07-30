"use client";

import { useEffect, useRef } from "react";
import { COLORS, LAYER_LABELS_AR, LAYER_NAMES } from "@/lib/constants";
import { fetchWFSLayer } from "@/lib/geoserver";

const POINT_LAYER_KEYS = ["desalination", "purification", "pumping", "reservoirs", "wells", "observation"] as const;
type PointLayerKey = (typeof POINT_LAYER_KEYS)[number];

export interface AssetMapProps {
  /** Per-layer CQL filter from useDashboardData().cql — same filter every other panel uses. */
  cql: Record<
    "desalination" | "purification" | "pumping" | "reservoirs" | "wells" | "observation" | "pipelines",
    string | undefined
  >;
  regionSelected: boolean;
}

/**
 * Bare, full-bleed map — no title bar, no padding, no custom legend. Layer
 * visibility/labels are handled by Esri's own LayerList widget instead of
 * a hand-built legend, and each asset type is its own GraphicsLayer (with
 * a `title`) specifically so LayerList has something meaningful to list.
 */
export function AssetMap({ cql, regionSelected }: AssetMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<__esri.MapView | null>(null);
  const layersRef = useRef<Partial<Record<PointLayerKey | "pipelines", __esri.GraphicsLayer>>>({});

  async function loadAllLayers(
    layers: Partial<Record<PointLayerKey | "pipelines", __esri.GraphicsLayer>>,
    filters: AssetMapProps["cql"],
    signal: { cancelled: boolean }
  ) {
    const [Graphic, Point, Polyline] = await Promise.all([
      import("@arcgis/core/Graphic").then((m) => m.default),
      import("@arcgis/core/geometry/Point").then((m) => m.default),
      import("@arcgis/core/geometry/Polyline").then((m) => m.default),
    ]);
    if (signal.cancelled) return;

    Object.values(layers).forEach((l) => l?.removeAll());

    const addPointsFor = async (
      key: PointLayerKey,
      color: string,
      title: (p: any) => string,
      content: (p: any) => string
    ) => {
      const layer = layers[key];
      if (!layer) return;
      try {
        const res = await fetchWFSLayer<any>(LAYER_NAMES[key], { cqlFilter: filters[key] });
        for (const f of res.features) {
          if (!f.geometry || f.geometry.type !== "Point") continue;
          const [lon, lat] = f.geometry.coordinates as number[];
          layer.add(
            new Graphic({
              geometry: new Point({ longitude: lon, latitude: lat }),
              symbol: { type: "simple-marker", color, size: 8, outline: { color: "#0A1120", width: 1.2 } },
              popupTemplate: { title: title(f.properties), content: content(f.properties) },
            })
          );
        }
      } catch (err) {
        console.error(`AssetMap: failed to load "${key}" layer`, err);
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
        const layer = layers.pipelines;
        if (!layer) return;
        try {
          const res = await fetchWFSLayer<any>(LAYER_NAMES.pipelines, { cqlFilter: filters.pipelines });
          for (const f of res.features) {
            if (!f.geometry || f.geometry.type !== "MultiLineString") continue;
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
        } catch (err) {
          console.error(`AssetMap: failed to load "pipelines" layer`, err);
        }
      })(),
    ]);
  }

  useEffect(() => {
    const signal = { cancelled: false };

    async function init() {
      if (!containerRef.current) return;
      const [Map, MapView, GraphicsLayer, LayerList, Fullscreen, Expand] = await Promise.all([
        import("@arcgis/core/Map").then((m) => m.default),
        import("@arcgis/core/views/MapView").then((m) => m.default),
        import("@arcgis/core/layers/GraphicsLayer").then((m) => m.default),
        import("@arcgis/core/widgets/LayerList").then((m) => m.default),
        import("@arcgis/core/widgets/Fullscreen").then((m) => m.default),
        import("@arcgis/core/widgets/Expand").then((m) => m.default),
      ]);
      if (signal.cancelled || !containerRef.current) return;

      // One GraphicsLayer per asset type, each titled — this is what makes
      // the LayerList widget below show a real per-layer toggle list
      // instead of one opaque "graphics" entry.
      const layers: Record<PointLayerKey | "pipelines", __esri.GraphicsLayer> = {
        desalination: new GraphicsLayer({ title: LAYER_LABELS_AR.desalination }),
        purification: new GraphicsLayer({ title: LAYER_LABELS_AR.purification }),
        pumping: new GraphicsLayer({ title: LAYER_LABELS_AR.pumping }),
        reservoirs: new GraphicsLayer({ title: LAYER_LABELS_AR.reservoirs }),
        wells: new GraphicsLayer({ title: LAYER_LABELS_AR.wells }),
        observation: new GraphicsLayer({ title: LAYER_LABELS_AR.observation }),
        pipelines: new GraphicsLayer({ title: LAYER_LABELS_AR.pipelines }),
      };
      layersRef.current = layers;

      const map = new Map({ basemap: "dark-gray-vector", layers: Object.values(layers) });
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

      // Layer list inside a collapsible Expand (keeps the map clear until
      // opened) + a real fullscreen control — both native Esri widgets.
      const layerList = new LayerList({ view });
      const layerListExpand = new Expand({
        view,
        content: layerList,
        expandIcon: "layers",
        expandTooltip: "الطبقات",
      });
      const fullscreen = new Fullscreen({ view });

      view.ui.add(layerListExpand, "top-right");
      view.ui.add(fullscreen, "top-left");

      await loadAllLayers(layers, cql, signal);
    }

    init();
    return () => {
      signal.cancelled = true;
      viewRef.current?.destroy();
      viewRef.current = null;
    };
    // Mount-only: runs once with whatever `cql` is at that point (unfiltered
    // on first load). The effect below reloads on actual filter changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isFirstFilterRun = useRef(true);
  useEffect(() => {
    if (isFirstFilterRun.current) {
      isFirstFilterRun.current = false;
      return;
    }
    if (!layersRef.current.desalination) return; // map not ready yet
    const signal = { cancelled: false };
    loadAllLayers(layersRef.current, cql, signal);
    return () => {
      signal.cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cql, regionSelected]);

  return (
    <div className="h-full min-h-0 rounded-xl2 overflow-hidden border border-border">
      <div ref={containerRef} className="arcgis-map-container" />
    </div>
  );
}
