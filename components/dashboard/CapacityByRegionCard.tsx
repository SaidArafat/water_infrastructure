"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip, Legend } from "recharts";
import { SectionPanel } from "../ui/SectionPanel";
import type { RegionCapacitySeries } from "@/lib/format";

const NAME_AR: Record<string, string> = {
  design: "تصميمية",
  operational: "تشغيلية",
};

export function CapacityByRegionCard({ data }: { data: RegionCapacitySeries[] }) {
  return (
    <SectionPanel title="السعة الإجمالية (تحلية + تنقية) حسب المنطقة" tag="م³/يوم">
      <div className="flex-1 min-h-0" dir="ltr">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ top: 2, right: 12, bottom: 0, left: 2 }}>
            <CartesianGrid horizontal={false} stroke="#1E2A40" />
            <XAxis
              type="number"
              tick={{ fill: "#8A99B3", fontSize: 9 }}
              axisLine={{ stroke: "#1E2A40" }}
              tickLine={false}
              tickFormatter={(v: number) => (v >= 1000 ? `${Math.round(v / 1000)}K` : String(v))}
            />
            <YAxis
              type="category"
              dataKey="label"
              width={78}
              tick={{ fill: "#E7EDF6", fontSize: 10 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              cursor={{ fill: "rgba(255,255,255,.03)" }}
              contentStyle={{ background: "#162136", border: "1px solid #1E2A40", borderRadius: 8, fontSize: 11 }}
              itemStyle={{ color: "#E7EDF6" }}
              formatter={(value: number, name: string) => [value.toLocaleString("en-US"), NAME_AR[name] ?? name]}
            />
            <Legend wrapperStyle={{ fontSize: 9.5, color: "#E7EDF6" }} formatter={(value) => NAME_AR[value] ?? value} />
            <Bar dataKey="design" fill="#6366F1" fillOpacity={0.35} radius={[0, 3, 3, 0]} barSize={9} name="design" />
            <Bar dataKey="operational" fill="#6366F1" radius={[0, 3, 3, 0]} barSize={9} name="operational" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </SectionPanel>
  );
}
