"use client";

import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { useDashboardData } from "@/hooks/useDashboardData";
import { COLORS, LAYER_LABELS_AR } from "@/lib/constants";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { Topbar } from "@/components/dashboard/Topbar";
import { KpiCard } from "@/components/dashboard/KpiCard";
import { GaugeCard } from "@/components/dashboard/GaugeCard";
import { MiniGrid, MiniDonutCell, MiniBarCell } from "@/components/dashboard/MiniDonutGrid";
import { BarListCard } from "@/components/dashboard/BarListCard";
import { StatusStackedCard } from "@/components/dashboard/StatusStackedCard";
import { CapacityByRegionCard } from "@/components/dashboard/CapacityByRegionCard";
import { WellStatsCard } from "@/components/dashboard/WellStatsCard";
import {
  IconDesal,
  IconPurif,
  IconPump,
  IconTank,
  IconPipeline,
  IconWellProd,
  IconAlert,
} from "@/components/ui/icons";

// ArcGIS needs `window` — load the map only on the client.
const AssetMap = dynamic(
  () => import("@/components/dashboard/AssetMap").then((m) => m.AssetMap),
  { ssr: false, loading: () => <MapSkeleton /> }
);

function MapSkeleton() {
  return (
    <div className="h-full min-h-0 rounded-xl2 overflow-hidden border border-border bg-panelHi animate-pulse flex items-center justify-center text-muted text-[11px]">
      جارٍ تحميل الخريطة…
    </div>
  );
}

const fmt = (n: number) => n.toLocaleString("en-US");

export default function DashboardPage() {
  // null = "جميع المناطق" (all regions) — the default on load, so every
  // layer's data (and the map) renders unfiltered from the start.
  const [selectedRegion, setSelectedRegion] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const data = useDashboardData(selectedRegion);

  useEffect(() => {
    if (!data.isLoading) setLastUpdated(new Date());
  }, [data.isLoading]);

  return (
    <div className="h-screen w-screen overflow-hidden flex bg-bg text-text">
      <Sidebar />

      <div className="flex-1 min-w-0 h-full overflow-hidden flex flex-col px-4 py-3 gap-2">
        <Topbar
          regions={data.allRegions}
          selectedRegion={selectedRegion}
          onRegionChange={setSelectedRegion}
          onRefresh={data.refreshAll}
          isLoading={data.isLoading}
          lastUpdated={lastUpdated}
          kpis={data.kpis}
          capacityByLayerBar={data.capacityByLayerBar}
        />

        {data.error && (
          <div className="shrink-0 flex items-center gap-2 bg-brand-red/10 border border-brand-red/30 text-brand-red rounded-xl2 px-3 py-1.5 text-[11px]">
            <IconAlert className="w-3.5 h-3.5 flex-shrink-0" />
            تعذّر الاتصال بـ GeoServer ({data.error.message}) — تحقق من{" "}
            <code className="ltr-num">NEXT_PUBLIC_GEOSERVER_URL</code>.
          </div>
        )}

        {/* ===================== KPI ROW (10 cards) ===================== */}
        <div className="shrink-0 h-[92px] grid grid-cols-10 gap-2">
          <GaugeCard percent={data.kpis.utilizationPct} label="نسبة استغلال الطاقة" sublabel="تشغيلية / تصميمية" />
          <KpiCard
            icon={<IconTank className="w-full h-full" />}
            color={COLORS.reservoirs}
            value={fmt(data.kpis.designCapacity)}
            label="إجمالي الطاقة التصميمية"
          />
          <KpiCard
            icon={<IconTank className="w-full h-full" />}
            color={COLORS.purification}
            value={fmt(data.kpis.operationalCapacity)}
            label="إجمالي الطاقة التشغيلية"
          />
          <KpiCard
            icon={<IconPipeline className="w-full h-full" />}
            color={COLORS.pipelines}
            value={fmt(data.kpis.conveyanceCapacity)}
            label="سعة النقل والضخ الإجمالية"
          />
          <KpiCard
            icon={<IconDesal className="w-full h-full" />}
            color={COLORS.desalination}
            value={data.counts.desalination}
            label={LAYER_LABELS_AR.desalination}
          />
          <KpiCard
            icon={<IconPurif className="w-full h-full" />}
            color={COLORS.purification}
            value={data.counts.purification}
            label={LAYER_LABELS_AR.purification}
          />
          <KpiCard
            icon={<IconPump className="w-full h-full" />}
            color={COLORS.pumping}
            value={data.counts.pumping}
            label={LAYER_LABELS_AR.pumping}
          />
          <KpiCard
            icon={<IconTank className="w-full h-full" />}
            color={COLORS.reservoirs}
            value={data.counts.reservoirs}
            label={LAYER_LABELS_AR.reservoirs}
          />
          <KpiCard
            icon={<IconPipeline className="w-full h-full" />}
            color={COLORS.pipelines}
            value={data.counts.pipelines}
            label={LAYER_LABELS_AR.pipelines}
          />
          <KpiCard
            icon={<IconWellProd className="w-full h-full" />}
            color={COLORS.wells}
            value={data.counts.wells}
            label={LAYER_LABELS_AR.wells}
          />
        </div>

        {/* ===================== 3x2 GRID (6 small charts) + MAP — one merged row ===================== */}
        <div className="flex-[2.4] min-h-0 grid grid-cols-[1fr_1fr] gap-2">
          <MiniGrid>
            <MiniDonutCell title="مصادر المياه" data={data.waterSources} />
            <MiniDonutCell title="تقنيات التحلية" data={data.desalTech} />
            <MiniDonutCell title="تقنيات التنقية" data={data.purifTech} />
            <MiniDonutCell title="تصنيف الخزانات" data={data.reservoirClass} />
            <MiniDonutCell title="توزيع الأصول حسب النوع" data={data.typeDistribution} />
            <MiniBarCell title="توزيع الأصول حسب المنطقة" data={data.regionDistribution} />
          </MiniGrid>
          <AssetMap cql={data.cql} regionSelected={!!selectedRegion} />
        </div>

        {/* ===================== STATUS / CAPACITY BY REGION / WELLS / OWNERS ===================== */}
        <div className="flex-[1.3] min-h-0 grid grid-cols-4 gap-2">
          <StatusStackedCard data={data.statusByLayer3} />
          <CapacityByRegionCard data={data.capacityByRegionSeries} />
          <WellStatsCard classification={data.wellClass} status={data.wellStatus} />
          <BarListCard title="توزيع الجهات المالكة" tag="عدد" data={data.ownerDistribution} color={COLORS.pumping} />
        </div>

        <p className="shrink-0 text-[9.5px] text-muted2 truncate">
          كل رقم على هذه اللوحة استُعلم مباشرة (hits / GROUP BY-SUM / sortBy+count) — لا تحميل كامل لأي طبقة إلى
          المتصفح. <span className="ltr-num">infrastrucure_master</span> · GeoServer WFS.
        </p>
      </div>
    </div>
  );
}
