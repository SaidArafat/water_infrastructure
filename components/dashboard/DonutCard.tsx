"use client";

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { SectionPanel } from "../ui/SectionPanel";
import { useChartColors } from "./chartTheme";
import type { ChartDatum } from "@/lib/format";

const FALLBACK_COLORS = ["#3B82F6", "#22C55E", "#8B5CF6", "#6366F1", "#F59E0B", "#14B8A6", "#38BDF8"];

export function DonutCard({
  title,
  tag,
  data,
  centerLabel,
}: {
  title: string;
  tag?: string;
  data: ChartDatum[];
  centerLabel: string;
}) {
  const c = useChartColors();
  const total = data.reduce((s, d) => s + d.value, 0);

  return (
    <SectionPanel title={title} tag={tag}>
      <div className="flex-1 min-h-0 flex flex-row items-center gap-2.5">
        <div className="relative h-[70%] aspect-square shrink-0 self-center" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                nameKey="label"
                innerRadius="60%"
                outerRadius="94%"
                paddingAngle={1}
                stroke="none"
              >
                {data.map((d, i) => (
                  <Cell key={d.label} fill={d.color ?? FALLBACK_COLORS[i % FALLBACK_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ background: c.tooltipBg, border: `1px solid ${c.tooltipBorder}`, borderRadius: 8, fontSize: 11 }}
                itemStyle={{ color: c.text }}
                formatter={(value: number, name: string) => [value.toLocaleString("en-US"), name]}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <b className="font-display text-lg leading-none">{total.toLocaleString("en-US")}</b>
            <span className="text-[9px] text-muted mt-0.5">{centerLabel}</span>
          </div>
        </div>
        <div className="flex-1 min-w-0 flex flex-col gap-1.5 overflow-hidden">
          {data.map((d, i) => (
            <div key={d.label} className="flex items-center justify-between text-[12.5px] leading-tight">
              <div className="flex items-center gap-2 truncate">
                <span
                  className="w-2.5 h-2.5 rounded-[2px] shrink-0"
                  style={{ background: d.color ?? FALLBACK_COLORS[i % FALLBACK_COLORS.length] }}
                />
                <span className="truncate">{d.label}</span>
              </div>
              <span className="ltr-num text-muted shrink-0 pr-1">
                {d.value.toLocaleString("en-US")} ({total > 0 ? Math.round((d.value / total) * 100) : 0}%)
              </span>
            </div>
          ))}
        </div>
      </div>
    </SectionPanel>
  );
}
