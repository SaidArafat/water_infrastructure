"use client";

import {
  IconMenu,
  IconCalendar,
  IconChevronDown,
  IconRefresh,
  IconHelp,
  IconDownload,
} from "../ui/icons";
import type { ChartDatum } from "@/lib/format";

export function Topbar({
  regions,
  selectedRegion,
  onRegionChange,
  onRefresh,
  isLoading,
  lastUpdated,
  kpis,
  capacityByLayerBar,
}: {
  regions: string[];
  selectedRegion: string | null;
  onRegionChange: (region: string | null) => void;
  onRefresh: () => void;
  isLoading: boolean;
  lastUpdated: Date | null;
  kpis: {
    totalAssets: number;
    designCapacity: number;
    operationalCapacity: number;
    utilizationPct: number;
  };
  capacityByLayerBar: ChartDatum[];
}) {
  const handleExport = () => {
    const lines = [
      ["الطبقة", "السعة (م³/يوم)"].join(","),
      ...capacityByLayerBar.map((r) => [r.label, r.value].join(",")),
      "",
      "مؤشر,قيمة",
      `إجمالي الأصول,${kpis.totalAssets}`,
      `السعة التصميمية (م³/يوم),${kpis.designCapacity}`,
      `السعة التشغيلية (م³/يوم),${kpis.operationalCapacity}`,
      `نسبة الاستغلال (%),${kpis.utilizationPct.toFixed(1)}`,
    ];
    const blob = new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `water-infrastructure-snapshot-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="shrink-0 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-2">
        <button className="w-8 h-8 rounded-[9px] bg-panel border border-border flex items-center justify-center text-muted">
          <IconMenu className="w-3.5 h-3.5" />
        </button>
        <div className="w-8 h-8 rounded-[9px] bg-gradient-to-br from-brand-blue to-brand-cyan flex items-center justify-center">
          <span className="text-white text-xs">💧</span>
        </div>
        <span className="font-display font-extrabold text-[13.5px]">نظام إدارة البنية التحتية للمياه</span>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <div className="flex items-center gap-1.5 bg-panel border border-border rounded-[9px] px-3 py-1.5 text-[11px]">
          <IconCalendar className="w-3.5 h-3.5 text-muted" />
          <span className="ltr-num">2026-07-01 → 2026-07-29</span>
        </div>

        <div className="relative">
          <select
            value={selectedRegion ?? ""}
            onChange={(e) => onRegionChange(e.target.value || null)}
            className="appearance-none bg-panel border border-border rounded-[9px] pl-8 pr-3 py-1.5 text-[11px] text-text cursor-pointer"
          >
            <option value="">جميع المناطق</option>
            {regions.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
          <IconChevronDown className="w-3 h-3 text-muted absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>

        <button
          onClick={onRefresh}
          disabled={isLoading}
          className="flex items-center gap-1.5 bg-panel border border-border rounded-[9px] px-3 py-1.5 text-[11px] disabled:opacity-50"
        >
          <IconRefresh className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`} />
          تحديث البيانات
        </button>
      </div>

      <div className="flex items-center gap-2.5 text-[10px] text-muted2">
        {lastUpdated && (
          <span className="ltr-num">
            آخر تحديث: {lastUpdated.toLocaleString("ar-SA", { hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit" })}
          </span>
        )}
        <button className="w-8 h-8 rounded-[9px] bg-panel border border-border flex items-center justify-center text-muted">
          <IconHelp className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={handleExport}
          title="تصدير لقطة CSV"
          className="w-8 h-8 rounded-[9px] bg-panel border border-border flex items-center justify-center text-muted"
        >
          <IconDownload className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
