import type { ReactNode } from "react";

export function KpiCard({
  icon,
  color,
  value,
  label,
  sublines,
}: {
  icon: ReactNode;
  color: string;
  value: ReactNode;
  label: string;
  /** Optional extra compact lines, e.g. ["تصميمية: 401,656", "تشغيلية: 388,823"] */
  sublines?: string[];
}) {
  return (
    <div className="h-full min-h-0 bg-panel border border-border rounded-xl2 px-3 py-2.5 flex flex-col gap-1 overflow-hidden shadow-[0_1px_3px_rgba(16,24,40,0.06)] dark:shadow-none">
      <div className="flex items-center gap-2">
        <div
          className="w-6 h-6 rounded-[8px] flex items-center justify-center shrink-0"
          style={{ background: `${color}22`, color }}
        >
          <span className="w-3.5 h-3.5 block">{icon}</span>
        </div>
        <div className="font-display text-[17px] font-extrabold leading-none ltr-num truncate">{value}</div>
      </div>
      <div className="text-[10px] text-muted leading-tight truncate">{label}</div>
      {sublines && sublines.length > 0 && (
        <div className="flex flex-col gap-0.5 mt-auto">
          {sublines.map((s) => (
            <div key={s} className="text-[9px] text-muted2 ltr-num truncate leading-tight">
              {s}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
