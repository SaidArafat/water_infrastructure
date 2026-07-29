"use client";

import useSWR from "swr";
import { fetchWFSLayer, GeoJSONFeature, FetchWFSLayerOptions } from "@/lib/geoserver";

export interface UseWFSLayerResult<P> {
  features: GeoJSONFeature<P>[];
  total: number;
  isLoading: boolean;
  isValidating: boolean;
  error: Error | undefined;
  refresh: () => void;
}

/**
 * React hook that fetches one GeoServer WFS layer and keeps it fresh.
 *
 * Usage:
 *   const { features, isLoading } = useWFSLayer<DesalinationPlantProps>("desalination_plants");
 *
 *   // server-side filtered query (real WFS GetFeature + cql_filter, not a
 *   // client-side .filter() on an already-downloaded collection):
 *   const { features } = useWFSLayer<DesalinationPlantProps>("desalination_plants", {
 *     cqlFilter: "RegName_ar IN ('الرياض')",
 *   });
 *
 * - Dedupes/caches by [layerName, cqlFilter, maxFeatures] so multiple
 *   components requesting the same query share one network request, and a
 *   filtered query gets its own cache entry separate from the unfiltered one.
 * - Pass `enabled: false` to skip the request entirely (e.g. while a filter
 *   value isn't known yet) — this sets the SWR key to null, which SWR treats
 *   as "don't fetch," rather than firing a request and discarding it.
 * - Revalidates every 5 minutes and on manual `refresh()` — GeoServer
 *   layers here update on a publish cadence, not per-second, so we don't
 *   poll aggressively or revalidate on every window focus.
 */
export function useWFSLayer<P>(
  layerName: string,
  options: Pick<FetchWFSLayerOptions, "cqlFilter" | "maxFeatures"> & { enabled?: boolean } = {}
): UseWFSLayerResult<P> {
  const { enabled = true, ...fetchOptions } = options;
  const key = enabled
    ? ["wfs-layer", layerName, fetchOptions.cqlFilter ?? null, fetchOptions.maxFeatures ?? null]
    : null;

  const { data, error, isLoading, isValidating, mutate } = useSWR(
    key,
    () => fetchWFSLayer<P>(layerName, fetchOptions),
    {
      revalidateOnFocus: false,
      refreshInterval: 5 * 60 * 1000,
      shouldRetryOnError: true,
      errorRetryCount: 3,
    }
  );

  return {
    features: data?.features ?? [],
    total: data?.totalFeatures ?? 0,
    isLoading: enabled && isLoading,
    isValidating,
    error: error as Error | undefined,
    refresh: () => mutate(),
  };
}
