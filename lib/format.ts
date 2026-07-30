import type { AggregateGroup } from "./aggregateClient";
import { normalizeRegionName } from "./constants";

export interface ChartDatum {
  label: string;
  value: number;
  color?: string;
}

export interface RankedRow {
  label: string;
  value: number;
  unit: string;
}

export interface StatusRow3 {
  label: string;
  operating: number;
  idle: number;
  planned: number;
}

export interface RegionCapacitySeries {
  label: string;
  design: number;
  operational: number;
}

/** Map an already-grouped server response straight to chart data — no client-side reduction of raw rows. */
export function groupsToChartData(
  groups: AggregateGroup[] | undefined,
  colorFor?: (key: string, i: number) => string | undefined
): ChartDatum[] {
  if (!groups) return [];
  return groups.map((g, i) => ({ label: g.key, value: g.count, color: colorFor?.(g.key, i) }));
}

/**
 * Distinct normalized region names actually present across layers —
 * derived from the same region-grouped aggregate results the region
 * distribution chart already queries (no extra request), not a static list.
 */
export function uniqueRegions(perLayerGroups: (AggregateGroup[] | undefined)[]): string[] {
  const set = new Set<string>();
  for (const groups of perLayerGroups) {
    for (const g of groups ?? []) {
      set.add(normalizeRegionName(g.key));
    }
  }
  return [...set].sort((a, b) => a.localeCompare(b, "ar"));
}

/**
 * Merges per-layer region-grouped counts (each already aggregated
 * server-side) into one normalized region → total-count chart, summed
 * across layers. Input arrays are tiny (≈13 rows each, one per region) —
 * this never touches raw features.
 */
export function mergeRegionCounts(perLayerGroups: (AggregateGroup[] | undefined)[]): ChartDatum[] {
  const totals = new Map<string, number>();
  for (const groups of perLayerGroups) {
    for (const g of groups ?? []) {
      const region = normalizeRegionName(g.key);
      totals.set(region, (totals.get(region) ?? 0) + g.count);
    }
  }
  return [...totals.entries()]
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value);
}

/** Same idea as mergeRegionCounts, but for owner_ar groups (no normalization needed). */
export function mergeOwnerCounts(perLayerGroups: (AggregateGroup[] | undefined)[]): ChartDatum[] {
  const totals = new Map<string, number>();
  for (const groups of perLayerGroups) {
    for (const g of groups ?? []) {
      const owner = g.key?.trim() || "غير محدد";
      totals.set(owner, (totals.get(owner) ?? 0) + g.count);
    }
  }
  return [...totals.entries()]
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value);
}

/** Merges desal + purification region-grouped capacity sums into one design/operational series per region. */
export function mergeCapacityByRegion(
  desalGroups: AggregateGroup[] | undefined,
  purifGroups: AggregateGroup[] | undefined
): RegionCapacitySeries[] {
  const design = new Map<string, number>();
  const operational = new Map<string, number>();
  const bump = (map: Map<string, number>, region: string, v: number) =>
    map.set(region, (map.get(region) ?? 0) + v);

  for (const g of desalGroups ?? []) {
    const r = normalizeRegionName(g.key);
    bump(design, r, g.sums.D_Des_Cap ?? 0);
    bump(operational, r, g.sums.D_Op_Cap ?? 0);
  }
  for (const g of purifGroups ?? []) {
    const r = normalizeRegionName(g.key);
    bump(design, r, g.sums.D_Des_Cap ?? 0);
    bump(operational, r, g.sums.D_Op_Cap ?? 0);
  }

  const regions = new Set([...design.keys(), ...operational.keys()]);
  return [...regions]
    .map((label) => ({ label, design: design.get(label) ?? 0, operational: operational.get(label) ?? 0 }))
    .sort((a, b) => b.design - a.design);
}
