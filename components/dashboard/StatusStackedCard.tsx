"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip, Legend } from "recharts";
import { SectionPanel } from "../ui/SectionPanel";
import type { StatusRow3 } from "@/lib/format";

const NAME_AR: Record<string, string> = {
  operating: "مشغّل",
  idle: "متوقف",
  planned: "مخطط",
};

export function StatusStackedCard({ data }: { data: StatusRow3[] }) {
  return (
    <SectionPanel title="حالة التشغيل حسب الطبقة" tag="مشغل · متوقف · مخطط">
      <div className="flex-1 min-h-0" dir="ltr">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ top: 2, right: 12, bottom: 0, left: 2 }}>
            <CartesianGrid horizontal={false} stroke="#1E2A40" />
            <XAxis type="number" tick={{ fill: "#8A99B3", fontSize: 9 }} axisLine={{ stroke: "#1E2A40" }} tickLine={false} />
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
              formatter={(value: number, name: string) => [value, NAME_AR[name] ?? name]}
            />
            <Legend
              wrapperStyle={{ fontSize: 9.5, color: "#E7EDF6" }}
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
