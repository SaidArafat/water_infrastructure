export interface AggregateGroup {
  key: string;
  count: number;
  sums: Record<string, number>;
}

export interface AggregateResult {
  count: number;
  sums: Record<string, number>;
  groups?: AggregateGroup[];
}

export interface FetchAggregateOptions {
  groupBy?: string;
  sum?: string[];
  cqlFilter?: string;
  signal?: AbortSignal;
}

/** Calls our own `/api/aggregate/<layer>` proxy — see that route for why. */
export async function fetchAggregate(
  layer: string,
  opts: FetchAggregateOptions = {}
): Promise<AggregateResult> {
  const params = new URLSearchParams();
  if (opts.groupBy) params.set("groupBy", opts.groupBy);
  if (opts.sum?.length) params.set("sum", opts.sum.join(","));
  if (opts.cqlFilter) params.set("cql_filter", opts.cqlFilter);

  const res = await fetch(`/api/aggregate/${layer}?${params.toString()}`, { signal: opts.signal });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Aggregate request failed for "${layer}" (${res.status})`);
  }
  return res.json();
}
