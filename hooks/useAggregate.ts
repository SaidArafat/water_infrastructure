"use client";

import useSWR from "swr";
import { fetchAggregate, AggregateResult, FetchAggregateOptions } from "@/lib/aggregateClient";

export interface UseAggregateResult extends AggregateResult {
  isLoading: boolean;
  error: Error | undefined;
  refresh: () => void;
}

/**
 * Fetches a GROUP BY / SUM aggregate for one layer without ever pulling
 * raw features into the browser (see app/api/aggregate/[layer]/route.ts).
 *
 * Usage — count of desalination plants per region:
 *   useAggregate("desalination_plants", { groupBy: "RegName_ar" })
 *
 * Usage — total design + operational capacity, no grouping:
 *   useAggregate("desalination_plants", { sum: ["D_Des_Cap", "D_Op_Cap"] })
 */
export function useAggregate(
  layer: string,
  options: FetchAggregateOptions & { enabled?: boolean } = {}
): UseAggregateResult {
  const { enabled = true, ...opts } = options;
  const key = enabled
    ? ["wfs-aggregate", layer, opts.groupBy ?? null, opts.sum?.join(",") ?? null, opts.cqlFilter ?? null]
    : null;

  const { data, error, isLoading, mutate } = useSWR(
    key,
    () => fetchAggregate(layer, opts),
    { revalidateOnFocus: false, refreshInterval: 5 * 60 * 1000 }
  );

  return {
    count: data?.count ?? 0,
    sums: data?.sums ?? {},
    groups: data?.groups,
    isLoading: enabled && isLoading,
    error: error as Error | undefined,
    refresh: () => mutate(),
  };
}
