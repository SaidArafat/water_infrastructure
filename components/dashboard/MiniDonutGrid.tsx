"use client";

import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip } from "recharts";
import { useChartColors } from "./chartTheme";
import type { ChartDatum } from "@/lib/format";

const FALLBACK_COLORS = ["#3B82F6", "#22C55E", "#8B5CF6", "#6366F1", "#F59E0B", "#14B8A6", "#38BDF8"];

/**
 * One cell of the 3x2 grid beside the map: a small donut with its legend
 * shown below (unlike the earlier tooltip-only version — labels are back).
 */
export function MiniDonutCell({ title, data }: { title: string; data: ChartDatum[] }) {
  const c = useChartColors();
  const total = data.reduce((s, d) => s + d.value, 0);

  return (
    <div className="min-h-0 h-full flex flex-col bg-panel border border-border rounded-[10px] p-1 shadow-[0_1px_3px_rgba(16,24,40,0.06)] dark:shadow-none">
      <div className="shrink-0 text-[11px] font-semibold text-muted text-center leading-tight mb-[1px] truncate" title={title}>
        {title}
      </div>
      <div className="flex-1 min-h-0 flex flex-row items-center gap-1">
        <div className="relative h-full aspect-square shrink-0" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={data} dataKey="value" nameKey="label" innerRadius="52%" outerRadius="98%" paddingAngle={1} stroke="none">
                {data.map((d, i) => (
                  <Cell key={d.label} fill={d.color ?? FALLBACK_COLORS[i % FALLBACK_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ background: c.tooltipBg, border: `1px solid ${c.tooltipBorder}`, borderRadius: 8, fontSize: 10 }}
                itemStyle={{ color: c.text }}
                formatter={(value: number, name: string) => [value.toLocaleString("en-US"), name]}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <b className="font-display text-[10px] leading-none">{total.toLocaleString("en-US")}</b>
          </div>
        </div>
        <div className="flex-1 min-w-0 flex flex-col gap-0 overflow-hidden">
          {data.map((d, i) => (
            <div key={d.label} className="flex items-center gap-1.5 text-[11.5px] leading-tight">
              <span
                className="w-2 h-2 rounded-[2px] shrink-0"
                style={{ background: d.color ?? FALLBACK_COLORS[i % FALLBACK_COLORS.length] }}
              />
              <span className="truncate flex-1">{d.label}</span>
              <span className="ltr-num text-muted shrink-0">{d.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Compact horizontal bar list for the same grid — used for region distribution. */
export function MiniBarCell({
  title,
  data,
  color = "#3B82F6",
}: {
  title: string;
  data: ChartDatum[];
  color?: string;
}) {
  const c = useChartColors();
  return (
    <div className="min-h-0 h-full flex flex-col bg-panel border border-border rounded-[10px] p-1.5 shadow-[0_1px_3px_rgba(16,24,40,0.06)] dark:shadow-none">
      <div className="shrink-0 text-[11px] font-semibold text-muted text-center leading-tight mb-0.5 truncate" title={title}>
        {title}
      </div>
      <div className="flex-1 min-h-0" dir="ltr">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ top: 0, right: 6, bottom: 0, left: 0 }} barCategoryGap="10%">
            <XAxis type="number" hide />
            <YAxis
              type="category"
              dataKey="label"
              width={74}
              tick={{ fill: c.text, fontSize: 10.5 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              cursor={{ fill: "rgba(128,128,128,.08)" }}
              contentStyle={{ background: c.tooltipBg, border: `1px solid ${c.tooltipBorder}`, borderRadius: 8, fontSize: 10 }}
              itemStyle={{ color: c.text }}
              formatter={(value: number) => [value.toLocaleString("en-US"), ""]}
            />
            <Bar dataKey="value" radius={[0, 2, 2, 0]} maxBarSize={6} fill={color} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

/**
 * 3 equal-height rows x 2 columns, filling the same total height as the
 * map beside it. Compose with <MiniDonutCell>/<MiniBarCell> children.
 */
export function MiniGrid({ children }: { children: React.ReactNode }) {
  return <div className="h-full min-h-0 grid grid-cols-2 grid-rows-[1fr_1fr_2fr] gap-1.5">{children}</div>;
}
