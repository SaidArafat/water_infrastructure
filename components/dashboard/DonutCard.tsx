"use client";

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { SectionPanel } from "../ui/SectionPanel";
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
  const total = data.reduce((s, d) => s + d.value, 0);

  return (
    <SectionPanel title={title} tag={tag}>
      <div className="relative flex-1 min-h-0" dir="ltr">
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
              contentStyle={{ background: "#162136", border: "1px solid #1E2A40", borderRadius: 8, fontSize: 11 }}
              itemStyle={{ color: "#E7EDF6" }}
              formatter={(value: number, name: string) => [value.toLocaleString("en-US"), name]}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <b className="font-display text-lg leading-none">{total.toLocaleString("en-US")}</b>
          <span className="text-[9px] text-muted mt-0.5">{centerLabel}</span>
        </div>
      </div>
      <div className="shrink-0 flex flex-col gap-0.5 mt-1.5 overflow-hidden">
        {data.map((d, i) => (
          <div key={d.label} className="flex items-center justify-between text-[10.5px] leading-tight">
            <div className="flex items-center gap-1.5 truncate">
              <span
                className="w-2 h-2 rounded-[2px] shrink-0"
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
    </SectionPanel>
  );
}
