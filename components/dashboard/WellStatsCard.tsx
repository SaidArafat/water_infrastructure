"use client";

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { SectionPanel } from "../ui/SectionPanel";
import { useChartColors } from "./chartTheme";
import type { ChartDatum } from "@/lib/format";

const FALLBACK = ["#14B8A6", "#8B5CF6", "#3B82F6", "#F04F5A"];

function LegendGroup({ title, data, total }: { title: string; data: ChartDatum[]; total: number }) {
  return (
    <div>
      <div className="text-[9px] text-muted2 mb-0.5">{title}</div>
      <div className="flex flex-col gap-0.5">
        {data.map((d, i) => (
          <div key={d.label} className="flex items-center justify-between text-[10px] leading-tight">
            <div className="flex items-center gap-1.5 truncate">
              <span className="w-2 h-2 rounded-[2px] shrink-0" style={{ background: d.color ?? FALLBACK[i % FALLBACK.length] }} />
              <span className="truncate">{d.label}</span>
            </div>
            <span className="ltr-num text-muted shrink-0 pr-1">
              {d.value} · {total > 0 ? Math.round((d.value / total) * 100) : 0}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Two concentric donut rings in one chart — classification on the outer
 * ring, status on the inner ring — sharing a center total, instead of two
 * separate charts or plain text rows.
 */
export function WellStatsCard({
  classification,
  status,
}: {
  classification: ChartDatum[];
  status: ChartDatum[];
}) {
  const c = useChartColors();
  const classTotal = classification.reduce((s, d) => s + d.value, 0);
  const statusTotal = status.reduce((s, d) => s + d.value, 0);
  const total = Math.max(classTotal, statusTotal);

  return (
    <SectionPanel title="الآبار الحقلية — تصنيف وحالة">
      <div className="relative flex-1 min-h-0" dir="ltr">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            {/* outer ring: classification */}
            <Pie
              data={classification}
              dataKey="value"
              nameKey="label"
              innerRadius="72%"
              outerRadius="94%"
              paddingAngle={1}
              stroke="none"
            >
              {classification.map((d, i) => (
                <Cell key={d.label} fill={d.color ?? FALLBACK[i % FALLBACK.length]} />
              ))}
            </Pie>
            {/* inner ring: status */}
            <Pie
              data={status}
              dataKey="value"
              nameKey="label"
              innerRadius="40%"
              outerRadius="62%"
              paddingAngle={1}
              stroke="none"
            >
              {status.map((d, i) => (
                <Cell key={d.label} fill={d.color ?? FALLBACK[(i + 2) % FALLBACK.length]} />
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
          <span className="text-[9px] text-muted mt-0.5">بئر</span>
        </div>
      </div>
      <div className="shrink-0 grid grid-cols-2 gap-2 mt-1.5">
        <LegendGroup title="حسب التصنيف (خارجي)" data={classification} total={classTotal} />
        <LegendGroup title="حسب الحالة (داخلي)" data={status} total={statusTotal} />
      </div>
    </SectionPanel>
  );
}
