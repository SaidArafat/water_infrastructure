"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip, Cell } from "recharts";
import { SectionPanel } from "../ui/SectionPanel";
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
  return (
    <SectionPanel title={title} tag={tag}>
      <div className="flex-1 min-h-0" dir="ltr">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ top: 2, right: 14, bottom: 0, left: 2 }} barCategoryGap="18%">
            <CartesianGrid horizontal={false} stroke="#1E2A40" />
            <XAxis
              type="number"
              tick={{ fill: "#8A99B3", fontSize: 9 }}
              axisLine={{ stroke: "#1E2A40" }}
              tickLine={false}
              tickFormatter={valueFormatter}
            />
            <YAxis
              type="category"
              dataKey="label"
              width={92}
              tick={{ fill: "#E7EDF6", fontSize: 10 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              cursor={{ fill: "rgba(255,255,255,.03)" }}
              contentStyle={{ background: "#162136", border: "1px solid #1E2A40", borderRadius: 8, fontSize: 11 }}
              itemStyle={{ color: "#E7EDF6" }}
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
