import { REGION_FIELD, REGION_RAW_VARIANTS } from "./constants";
import type { LayerKey } from "./types";

/**
 * CQL's default identifier lexer only matches `[a-zA-Z_][a-zA-Z0-9_]*` —
 * a bare non-ASCII field name like `المنط` fails to parse at all ("Lexical
 * error at line 1, column 1"). Delimiting any identifier in double quotes
 * (`"المنط"`) is standard ECQL syntax for exactly this (same idea as SQL
 * delimited identifiers) and works for plain ASCII names too, so every
 * field name going into a CQL string should go through this.
 */
function cqlFieldName(field: string): string {
  return `"${field.replace(/"/g, '""')}"`;
}

export function buildRegionCql(fieldName: string, rawValues: string[]): string | null {
  const clean = [...new Set(rawValues)].filter(Boolean);
  if (clean.length === 0) return null;

  const escaped = clean.map((v) => v.replace(/'/g, "''"));
  const list = escaped.map((v) => `'${v}'`).join(",");
  return `${cqlFieldName(fieldName)} IN (${list})`;
}

export function buildRegionCqlForLayer(layerKey: LayerKey, normalizedRegion: string | null): string | null {
  if (!normalizedRegion) return null;
  const field = REGION_FIELD[layerKey];
  const rawValues = REGION_RAW_VARIANTS[normalizedRegion] ?? [normalizedRegion];
  return buildRegionCql(field, rawValues);
}

export function combineCql(...clauses: (string | null | undefined)[]): string | undefined {
  const parts = clauses.filter((c): c is string => Boolean(c));
  if (parts.length === 0) return undefined;
  return parts.map((c) => `(${c})`).join(" AND ");
}

export function strContainsCql(field: string, needle: string): string {
  const escaped = needle.replace(/'/g, "''");
  return `${cqlFieldName(field)} LIKE '%${escaped}%'`;
}