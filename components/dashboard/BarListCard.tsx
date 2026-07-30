"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip, Cell } from "recharts";
import { SectionPanel } from "../ui/SectionPanel";
import { useChartColors } from "./chartTheme";
import type { ChartDatum } from "@/lib/format";

export function BarListCard({
  title,
  tag,
  data,
  color = "#3B82F6",
  valueFormatter,
}: {
  title: string;
  tag?: string;
  data: ChartDatum[];
  color?: string;
  valueFormatter?: (v: number) => string;
}) {
  const c = useChartColors();
  return (
    <SectionPanel title={title} tag={tag}>
      <div className="flex-1 min-h-0" dir="ltr">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ top: 2, right: 14, bottom: 0, left: 2 }} barCategoryGap="18%">
            <CartesianGrid horizontal={false} stroke={c.grid} />
            <XAxis
              type="number"
              tick={{ fill: c.muted, fontSize: 10 }}
              axisLine={{ stroke: c.grid }}
              tickLine={false}
              tickFormatter={valueFormatter}
            />
            <YAxis
              type="category"
              dataKey="label"
              width={98}
              tick={{ fill: c.text, fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              cursor={{ fill: "rgba(128,128,128,.08)" }}
              contentStyle={{ background: c.tooltipBg, border: `1px solid ${c.tooltipBorder}`, borderRadius: 8, fontSize: 11 }}
              itemStyle={{ color: c.text }}
              labelStyle={{ color: c.text }}
              formatter={(value: number) => [valueFormatter ? valueFormatter(value) : value.toLocaleString("en-US"), ""]}
            />
            <Bar dataKey="value" radius={[0, 4, 4, 0]} maxBarSize={16}>
              {data.map((d, i) => (
                <Cell key={d.label} fill={d.color ?? color} fillOpacity={i === 0 ? 1 : 0.85} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </SectionPanel>
  );
}
