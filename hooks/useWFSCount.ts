"use client";

import useSWR from "swr";
import { fetchWFSHits } from "@/lib/geoserver";

/**
 * A pure count via WFS `resultType=hits` — GeoServer evaluates the filter
 * and returns `totalFeatures`, no feature payload. Use this for any "N
 * items" / "N matching X" number instead of fetching the layer and doing
 * `.length` or `.filter().length` in the browser.
 */
export function useWFSCount(layer: string, cqlFilter?: string, enabled = true) {
  const key = enabled ? ["wfs-hits", layer, cqlFilter ?? null] : null;
  const { data, error, isLoading, mutate } = useSWR(key, () => fetchWFSHits(layer, { cqlFilter }), {
    revalidateOnFocus: false,
    refreshInterval: 5 * 60 * 1000,
  });
  return {
    count: data ?? 0,
    isLoading: enabled && isLoading,
    error: error as Error | undefined,
    refresh: () => mutate(),
  };
}
