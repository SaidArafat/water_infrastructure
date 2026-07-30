"use client";

import { useMemo } from "react";
import { useWFSCount } from "./useWFSCount";
import { useAggregate } from "./useAggregate";
import { useWFSTopN } from "./useWFSTopN";
import { LAYER_NAMES, REGION_FIELD, COLORS, LAYER_LABELS_AR } from "@/lib/constants";
import { buildRegionCqlForLayer, combineCql, strContainsCql } from "@/lib/cql";
import {
  ChartDatum,
  RankedRow,
  StatusRow3,
  groupsToChartData,
  uniqueRegions,
  mergeRegionCounts,
  mergeOwnerCounts,
  mergeCapacityByRegion,
} from "@/lib/format";
import type {
  DesalinationPlantProps,
  PurificationPlantProps,
  PumpingStationProps,
  ReservoirProps,
} from "@/lib/types";

const L = LAYER_NAMES;

/**
 * Powers the whole dashboard from targeted GeoServer queries only:
 *   - per-layer / per-region counts        → WFS `resultType=hits`
 *   - capacity totals, region/owner splits → GROUP BY+SUM via /api/aggregate
 *   - top-5 tables                          → WFS `sortBy` + `count`
 * No hook here ever downloads a full layer's features to compute a chart.
 * (The map is the one place raw features + geometry are needed — see
 * AssetMap, which queries for itself, scoped by the same region filter.)
 */
export function useDashboardData(selectedRegion: string | null) {
  const cql = useMemo(
    () => ({
      desalination: buildRegionCqlForLayer("desalination", selectedRegion) ?? undefined,
      purification: buildRegionCqlForLayer("purification", selectedRegion) ?? undefined,
      pumping: buildRegionCqlForLayer("pumping", selectedRegion) ?? undefined,
      reservoirs: buildRegionCqlForLayer("reservoirs", selectedRegion) ?? undefined,
      wells: buildRegionCqlForLayer("wells", selectedRegion) ?? undefined,
      observation: buildRegionCqlForLayer("observation", selectedRegion) ?? undefined,
      pipelines: buildRegionCqlForLayer("pipelines", selectedRegion) ?? undefined,
    }),
    [selectedRegion]
  );

  // ---- per-layer counts (resultType=hits — zero features downloaded) ----
  const desalCount = useWFSCount(L.desalination, cql.desalination);
  const purifCount = useWFSCount(L.purification, cql.purification);
  const pumpCount = useWFSCount(L.pumping, cql.pumping);
  const reservoirsCount = useWFSCount(L.reservoirs, cql.reservoirs);
  const wellsCount = useWFSCount(L.wells, cql.wells);
  const obsCount = useWFSCount(L.observation, cql.observation);
  const pipelinesCount = useWFSCount(L.pipelines, cql.pipelines);

  // ---- capacity sums (GROUP BY-free — single aggregate per layer) ----
  const desalSums = useAggregate(L.desalination, { sum: ["D_Des_Cap", "D_Op_Cap"], cqlFilter: cql.desalination });
  const purifSums = useAggregate(L.purification, { sum: ["D_Des_Cap", "D_Op_Cap"], cqlFilter: cql.purification });
  const pumpSums = useAggregate(L.pumping, { sum: ["PS_Cap"], cqlFilter: cql.pumping });
  const pipelineSums = useAggregate(L.pipelines, { sum: ["D_Des_Cap", "length_m"], cqlFilter: cql.pipelines });

  // ---- region distribution — always unfiltered: this chart IS the region comparison ----
  const desalByRegion = useAggregate(L.desalination, { groupBy: REGION_FIELD.desalination });
  const purifByRegion = useAggregate(L.purification, { groupBy: REGION_FIELD.purification });
  const pumpByRegion = useAggregate(L.pumping, { groupBy: REGION_FIELD.pumping });
  const reservoirsByRegion = useAggregate(L.reservoirs, { groupBy: REGION_FIELD.reservoirs });
  const pipelinesByRegion = useAggregate(L.pipelines, { groupBy: REGION_FIELD.pipelines });
  const wellsByRegion = useAggregate(L.wells, { groupBy: REGION_FIELD.wells });
  const obsByRegion = useAggregate(L.observation, { groupBy: REGION_FIELD.observation });

  // ---- capacity by region (design vs operational) — also always unfiltered ----
  const desalCapByRegion = useAggregate(L.desalination, {
    groupBy: REGION_FIELD.desalination,
    sum: ["D_Des_Cap", "D_Op_Cap"],
  });
  const purifCapByRegion = useAggregate(L.purification, {
    groupBy: REGION_FIELD.purification,
    sum: ["D_Des_Cap", "D_Op_Cap"],
  });

  // ---- owner distribution (region-scoped) ----
  const desalByOwner = useAggregate(L.desalination, { groupBy: "owner_ar", cqlFilter: cql.desalination });
  const purifByOwner = useAggregate(L.purification, { groupBy: "owner_ar", cqlFilter: cql.purification });
  const pumpByOwner = useAggregate(L.pumping, { groupBy: "owner_ar", cqlFilter: cql.pumping });
  const reservoirsByOwner = useAggregate(L.reservoirs, { groupBy: "owner_ar", cqlFilter: cql.reservoirs });
  const pipelinesByOwner = useAggregate(L.pipelines, { groupBy: "owner_ar", cqlFilter: cql.pipelines });

  // ---- desal tech: RO vs other, via a substring count (matches both "تناضح"/"تناضج" typos) ----
  const desalRo = useWFSCount(L.desalination, combineCql(cql.desalination, strContainsCql("Desal_Tech", "تناض")));

  // ---- purif tech: cooling towers present or not ----
  const purifCooling = useWFSCount(
    L.purification,
    combineCql(cql.purification, strContainsCql("Pu_Tech", "أبراج تبريد"))
  );

  // ---- reservoir / well classification (region-scoped, small group counts) ----
  const reservoirClassGroups = useAggregate(L.reservoirs, { groupBy: "TK_Class", cqlFilter: cql.reservoirs });
  const wellClassGroups = useAggregate(L.wells, { groupBy: "تصنيف", cqlFilter: cql.wells });
  const wellStatusGroups = useAggregate(L.wells, { groupBy: "الحال", cqlFilter: cql.wells });

  // ---- status by layer: operating / idle / planned via targeted hits ----
  const statusLayers: { key: keyof typeof L; label: string }[] = [
    { key: "desalination", label: LAYER_LABELS_AR.desalination },
    { key: "purification", label: LAYER_LABELS_AR.purification },
    { key: "pumping", label: LAYER_LABELS_AR.pumping },
    { key: "reservoirs", label: LAYER_LABELS_AR.reservoirs },
    { key: "pipelines", label: LAYER_LABELS_AR.pipelines },
  ];
  const desalOp = useWFSCount(L.desalination, combineCql(cql.desalination, "OP_Stat=1"));
  const desalIdle = useWFSCount(L.desalination, combineCql(cql.desalination, "OP_Stat=2 AND Exe_Stat=1"));
  const purifOp = useWFSCount(L.purification, combineCql(cql.purification, "OP_Stat=1"));
  const purifIdle = useWFSCount(L.purification, combineCql(cql.purification, "OP_Stat=2 AND Exe_Stat=1"));
  const pumpOp = useWFSCount(L.pumping, combineCql(cql.pumping, "OP_Stat=1"));
  const pumpIdle = useWFSCount(L.pumping, combineCql(cql.pumping, "OP_Stat=2 AND Exe_Stat=1"));
  const resOp = useWFSCount(L.reservoirs, combineCql(cql.reservoirs, "OP_Stat=1"));
  const resIdle = useWFSCount(L.reservoirs, combineCql(cql.reservoirs, "OP_Stat=2 AND Exe_Stat=1"));
  const pipeOp = useWFSCount(L.pipelines, combineCql(cql.pipelines, "OP_Stat=1"));
  const pipeIdle = useWFSCount(L.pipelines, combineCql(cql.pipelines, "OP_Stat=2 AND Exe_Stat=1"));

  // ---- top-5 tables: sorted + capped server-side, never sorted client-side ----
  const topDesal = useWFSTopN<DesalinationPlantProps>(L.desalination, {
    sortBy: "D_Op_Cap D",
    count: 5,
    cqlFilter: cql.desalination,
    propertyNames: ["DPlnt_Nm_a", "RegName_ar", "D_Op_Cap"],
  });
  const topPurif = useWFSTopN<PurificationPlantProps>(L.purification, {
    sortBy: "D_Op_Cap D",
    count: 5,
    cqlFilter: cql.purification,
    propertyNames: ["Plnt_Nm_ar", "RegName_ar", "D_Op_Cap"],
  });
  const topReservoirsQ = useWFSTopN<ReservoirProps>(L.reservoirs, {
    sortBy: "To_Cap_P75 D",
    count: 5,
    cqlFilter: cql.reservoirs,
    propertyNames: ["TK_Nm_ar", "RegName_ar", "To_Cap_P75", "Cap_m3_Ex"],
  });
  const topPipelinesQ = useWFSTopN<PumpingStationProps & { PL_Nm_ar: string; length_m: number }>(L.pipelines, {
    sortBy: "length_m D",
    count: 5,
    cqlFilter: cql.pipelines,
    propertyNames: ["PL_Nm_ar", "RegName_ar", "length_m"],
  });

  // ------------------------------------------------------------------
  // derived (all from small, already-aggregated results — no raw scans)
  // ------------------------------------------------------------------

  const isLoading = [
    desalCount, purifCount, pumpCount, reservoirsCount, wellsCount, obsCount, pipelinesCount,
    desalSums, purifSums, pumpSums, pipelineSums,
    desalByRegion, purifByRegion, pumpByRegion, reservoirsByRegion, pipelinesByRegion, wellsByRegion, obsByRegion,
  ].some((q) => q.isLoading);

  const error = [desalCount, desalByRegion, desalSums].find((q) => q.error)?.error;

  const kpis = {
    totalAssets:
      desalCount.count + purifCount.count + pumpCount.count + reservoirsCount.count +
      wellsCount.count + obsCount.count + pipelinesCount.count,
    designCapacity: (desalSums.sums.D_Des_Cap ?? 0) + (purifSums.sums.D_Des_Cap ?? 0),
    operationalCapacity: (desalSums.sums.D_Op_Cap ?? 0) + (purifSums.sums.D_Op_Cap ?? 0),
    conveyanceCapacity: (pumpSums.sums.PS_Cap ?? 0) + (pipelineSums.sums.D_Des_Cap ?? 0),
    pipelineKm: (pipelineSums.sums.length_m ?? 0) / 1000,
    pipelineSegments: pipelinesCount.count,
  };
  const utilizationPct = kpis.designCapacity > 0 ? (kpis.operationalCapacity / kpis.designCapacity) * 100 : 0;

  const typeDistribution: ChartDatum[] = [
    { label: LAYER_LABELS_AR.desalination, value: desalCount.count, color: COLORS.desalination },
    { label: LAYER_LABELS_AR.purification, value: purifCount.count, color: COLORS.purification },
    { label: LAYER_LABELS_AR.pumping, value: pumpCount.count, color: COLORS.pumping },
    { label: LAYER_LABELS_AR.reservoirs, value: reservoirsCount.count, color: COLORS.reservoirs },
    { label: LAYER_LABELS_AR.pipelines, value: pipelinesCount.count, color: COLORS.pipelines },
    { label: LAYER_LABELS_AR.wells, value: wellsCount.count, color: COLORS.wells },
    { label: LAYER_LABELS_AR.observation, value: obsCount.count, color: COLORS.observation },
  ];

  const regionDistribution = mergeRegionCounts([
    desalByRegion.groups, purifByRegion.groups, pumpByRegion.groups, reservoirsByRegion.groups,
    pipelinesByRegion.groups, wellsByRegion.groups, obsByRegion.groups,
  ]);

  const allRegions = uniqueRegions([
    desalByRegion.groups, purifByRegion.groups, pumpByRegion.groups, reservoirsByRegion.groups,
    pipelinesByRegion.groups, wellsByRegion.groups, obsByRegion.groups,
  ]);

  const capacityByRegionSeries = mergeCapacityByRegion(desalCapByRegion.groups, purifCapByRegion.groups);

  const ownerDistribution = mergeOwnerCounts([
    desalByOwner.groups, purifByOwner.groups, pumpByOwner.groups, reservoirsByOwner.groups, pipelinesByOwner.groups,
  ]);

  const desalTech: ChartDatum[] = [
    { label: "تناضح عكسي RO", value: desalRo.count, color: COLORS.desalination },
    { label: "غير محدد", value: Math.max(0, desalCount.count - desalRo.count), color: COLORS.muted },
  ];

  const purifTech: ChartDatum[] = [
    { label: "RO مع أبراج تبريد", value: purifCooling.count, color: COLORS.purification },
    { label: "RO بدون أبراج تبريد", value: Math.max(0, purifCount.count - purifCooling.count), color: COLORS.muted },
  ];

  const waterSources: ChartDatum[] = [
    { label: "مياه بحر (تحلية)", value: desalCount.count, color: COLORS.desalination },
    { label: "مياه جوفية (تنقية + آبار إنتاج)", value: purifCount.count + wellsCount.count, color: COLORS.purification },
  ];

  const RESERVOIR_CLASS_LABELS: Record<string, string> = { "1": "استراتيجي", "3": "تشغيلي (مياه منتجة)" };
  const reservoirClass = groupsToChartData(
    reservoirClassGroups.groups?.map((g) => ({ ...g, key: RESERVOIR_CLASS_LABELS[g.key] ?? `فئة ${g.key}` })),
    (_key, i) => [COLORS.reservoirs, COLORS.pipelines, COLORS.purification][i % 3]
  );
  const wellClass = groupsToChartData(wellClassGroups.groups, (_k, i) => [COLORS.wells, COLORS.pumping][i % 2]);
  const wellStatus = groupsToChartData(wellStatusGroups.groups, (k) => (k === "تعمل" ? COLORS.wells : COLORS.red));

  const statusByLayer3: StatusRow3[] = [
    { label: statusLayers[0].label, operating: desalOp.count, idle: desalIdle.count, planned: Math.max(0, desalCount.count - desalOp.count - desalIdle.count) },
    { label: statusLayers[1].label, operating: purifOp.count, idle: purifIdle.count, planned: Math.max(0, purifCount.count - purifOp.count - purifIdle.count) },
    { label: statusLayers[2].label, operating: pumpOp.count, idle: pumpIdle.count, planned: Math.max(0, pumpCount.count - pumpOp.count - pumpIdle.count) },
    { label: statusLayers[3].label, operating: resOp.count, idle: resIdle.count, planned: Math.max(0, reservoirsCount.count - resOp.count - resIdle.count) },
    { label: statusLayers[4].label, operating: pipeOp.count, idle: pipeIdle.count, planned: Math.max(0, pipelinesCount.count - pipeOp.count - pipeIdle.count) },
  ];

  const capacityByLayerBar: ChartDatum[] = [
    { label: LAYER_LABELS_AR.desalination, value: desalSums.sums.D_Des_Cap ?? 0, color: COLORS.desalination },
    { label: LAYER_LABELS_AR.purification, value: purifSums.sums.D_Des_Cap ?? 0, color: COLORS.purification },
    { label: LAYER_LABELS_AR.pumping, value: pumpSums.sums.PS_Cap ?? 0, color: COLORS.pumping },
    { label: LAYER_LABELS_AR.pipelines, value: pipelineSums.sums.D_Des_Cap ?? 0, color: COLORS.pipelines },
  ];

  const topStations: RankedRow[] = [
    ...topDesal.features.map((f) => ({
      label: `${f.properties.DPlnt_Nm_a} — ${f.properties.RegName_ar}`,
      value: f.properties.D_Op_Cap,
      unit: "م³/يوم",
    })),
    ...topPurif.features.map((f) => ({
      label: `${f.properties.Plnt_Nm_ar} — ${f.properties.RegName_ar}`,
      value: f.properties.D_Op_Cap,
      unit: "م³/يوم",
    })),
  ]
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);

  const topReservoirs: RankedRow[] = topReservoirsQ.features
    .map((f: any) => ({
      label: `${f.properties.TK_Nm_ar} — ${f.properties.RegName_ar}`,
      value: f.properties.Cap_m3_Ex > 0 ? f.properties.Cap_m3_Ex : f.properties.To_Cap_P75,
      unit: "م³",
    }))
    .sort((a, b) => b.value - a.value);

  const topPipelines: RankedRow[] = topPipelinesQ.features.map((f: any) => ({
    label: `${f.properties.PL_Nm_ar} — ${f.properties.RegName_ar}`,
    value: Math.round((f.properties.length_m / 1000) * 10) / 10,
    unit: "كم",
  }));

  const refreshAll = () => {
    [
      desalCount, purifCount, pumpCount, reservoirsCount, wellsCount, obsCount, pipelinesCount,
      desalSums, purifSums, pumpSums, pipelineSums,
      desalByRegion, purifByRegion, pumpByRegion, reservoirsByRegion, pipelinesByRegion, wellsByRegion, obsByRegion,
      desalCapByRegion, purifCapByRegion,
      desalByOwner, purifByOwner, pumpByOwner, reservoirsByOwner, pipelinesByOwner,
      desalRo, purifCooling, reservoirClassGroups, wellClassGroups, wellStatusGroups,
      desalOp, desalIdle, purifOp, purifIdle, pumpOp, pumpIdle, resOp, resIdle, pipeOp, pipeIdle,
      topDesal, topPurif, topReservoirsQ, topPipelinesQ,
    ].forEach((q) => q.refresh());
  };

  return {
    cql,
    allRegions,
    isLoading,
    error,
    refreshAll,
    counts: {
      desalination: desalCount.count,
      purification: purifCount.count,
      pumping: pumpCount.count,
      reservoirs: reservoirsCount.count,
      wells: wellsCount.count,
      observation: obsCount.count,
      pipelines: pipelinesCount.count,
    },
    kpis: { ...kpis, utilizationPct },
    typeDistribution,
    regionDistribution,
    capacityByRegionSeries,
    ownerDistribution,
    desalTech,
    purifTech,
    waterSources,
    reservoirClass,
    wellClass,
    wellStatus,
    statusByLayer3,
    capacityByLayerBar,
    topStations,
    topReservoirs,
    topPipelines,
  };
}
