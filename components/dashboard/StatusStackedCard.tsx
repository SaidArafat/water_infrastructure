"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip, Legend } from "recharts";
import { SectionPanel } from "../ui/SectionPanel";
import { useChartColors } from "./chartTheme";
import type { StatusRow3 } from "@/lib/format";

const NAME_AR: Record<string, string> = {
  operating: "مشغّل",
  idle: "متوقف",
  planned: "مخطط",
};

export function StatusStackedCard({ data }: { data: StatusRow3[] }) {
  const c = useChartColors();
  return (
    <SectionPanel title="حالة التشغيل حسب الطبقة" tag="مشغل · متوقف · مخطط">
      <div className="flex-1 min-h-0" dir="ltr">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ top: 2, right: 12, bottom: 0, left: 2 }}>
            <CartesianGrid horizontal={false} stroke={c.grid} />
            <XAxis type="number" tick={{ fill: c.muted, fontSize: 10 }} axisLine={{ stroke: c.grid }} tickLine={false} />
            <YAxis
              type="category"
              dataKey="label"
              width={86}
              tick={{ fill: c.text, fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              cursor={{ fill: "rgba(128,128,128,.08)" }}
              contentStyle={{ background: c.tooltipBg, border: `1px solid ${c.tooltipBorder}`, borderRadius: 8, fontSize: 11 }}
              itemStyle={{ color: c.text }}
              labelStyle={{ color: c.text }}
              formatter={(value: number, name: string) => [value, NAME_AR[name] ?? name]}
            />
            <Legend
              wrapperStyle={{ fontSize: 11, color: c.text }}
              formatter={(value) => NAME_AR[value] ?? value}
            />
            <Bar dataKey="operating" stackId="s" fill="#22C55E" barSize={13} name="operating" />
            <Bar dataKey="idle" stackId="s" fill="#F04F5A" barSize={13} name="idle" />
            <Bar dataKey="planned" stackId="s" fill="#F59E0B" radius={[0, 3, 3, 0]} barSize={13} name="planned" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </SectionPanel>
  );
}
