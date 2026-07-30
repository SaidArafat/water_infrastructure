"use client";

import { useTheme } from "../ThemeProvider";
import {
  IconMenu,
  IconCalendar,
  IconChevronDown,
  IconRefresh,
  IconHelp,
  IconDownload,
  IconGrid,
  IconSettings,
  IconBell,
  IconSun,
  IconMoon,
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
  const { theme, toggle } = useTheme();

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
    <div className="shrink-0 flex flex-col gap-2.5">
      {/* ===== row 1: brand + profile/utility icons ===== */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button className="w-9 h-9 rounded-[10px] bg-panel border border-border flex items-center justify-center text-muted">
            <IconMenu className="w-4 h-4" />
          </button>
          <span className="font-display font-extrabold text-[15px]">نظام إدارة البنية التحتية للمياه</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={toggle}
            title={theme === "light" ? "الوضع الداكن" : "الوضع الفاتح"}
            className="w-9 h-9 rounded-[10px] bg-panel border border-border flex items-center justify-center text-muted"
          >
            {theme === "light" ? <IconMoon className="w-4 h-4" /> : <IconSun className="w-4 h-4" />}
          </button>
          <button className="relative w-9 h-9 rounded-[10px] bg-panel border border-border flex items-center justify-center text-muted">
            <IconBell className="w-4 h-4" />
          </button>
          <button className="w-9 h-9 rounded-[10px] bg-panel border border-border flex items-center justify-center text-muted">
            <IconHelp className="w-4 h-4" />
          </button>
          <button className="w-9 h-9 rounded-[10px] bg-panel border border-border flex items-center justify-center text-muted">
            <IconSettings className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-2 pr-1">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-brand-purple to-brand-blue flex items-center justify-center text-white text-[11px] font-bold shrink-0">
              أع
            </div>
            <div className="leading-tight">
              <div className="text-[12px] font-semibold">أحمد العتيبي</div>
              <div className="text-[10px] text-muted">مدير النظام</div>
            </div>
          </div>
        </div>
      </div>

      {/* ===== row 2: page title + filters ===== */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-[9px] bg-brand-blue/10 text-brand-blue flex items-center justify-center">
            <IconGrid className="w-4 h-4" />
          </div>
          <div>
            <div className="font-display font-bold text-[15px] leading-tight">لوحة المعلومات</div>
            <div className="text-[11px] text-muted">نظرة عامة على أصول البنية التحتية للمياه</div>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={onRefresh}
            disabled={isLoading}
            className="flex items-center gap-1.5 bg-brand-blue text-white rounded-[9px] px-3.5 py-1.5 text-[11px] font-semibold disabled:opacity-50"
          >
            <IconRefresh className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`} />
            تحديث البيانات
          </button>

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

          <div className="flex items-center gap-1.5 bg-panel border border-border rounded-[9px] px-3 py-1.5 text-[11px]">
            <IconCalendar className="w-3.5 h-3.5 text-muted" />
            <span className="ltr-num">2026-07-01 → 2026-07-29</span>
          </div>

          {lastUpdated && (
            <span className="ltr-num text-[10px] text-muted2 px-1">
              آخر تحديث: {lastUpdated.toLocaleString("ar-SA", { hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit" })}
            </span>
          )}

          <button
            onClick={handleExport}
            title="تصدير لقطة CSV"
            className="w-9 h-9 rounded-[9px] bg-panel border border-border flex items-center justify-center text-muted"
          >
            <IconDownload className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
