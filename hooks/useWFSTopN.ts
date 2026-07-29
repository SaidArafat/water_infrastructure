"use client";

import useSWR from "swr";
import { fetchWFSTopN, GeoJSONFeature } from "@/lib/geoserver";

/**
 * Top-N sorted directly by GeoServer (`sortBy` + `count`) — never fetches
 * a full layer to sort/slice in the browser. `sortBy` uses WFS 2.0 syntax,
 * e.g. `"D_Op_Cap D"` for descending.
 */
export function useWFSTopN<P>(
  layer: string,
  opts: { sortBy: string; count: number; cqlFilter?: string; propertyNames?: string[]; enabled?: boolean }
) {
  const { enabled = true, ...rest } = opts;
  const key = enabled
    ? ["wfs-topn", layer, rest.sortBy, rest.count, rest.cqlFilter ?? null, rest.propertyNames?.join(",") ?? null]
    : null;

  const { data, error, isLoading, mutate } = useSWR(
    key,
    () => fetchWFSTopN<P>(layer, rest),
    { revalidateOnFocus: false, refreshInterval: 5 * 60 * 1000 }
  );

  return {
    features: (data ?? []) as GeoJSONFeature<P>[],
    isLoading: enabled && isLoading,
    error: error as Error | undefined,
    refresh: () => mutate(),
  };
}
