export function GaugeCard({
  percent,
  label,
  sublabel,
}: {
  percent: number;
  label: string;
  sublabel?: string;
}) {
  const clamped = Math.max(0, Math.min(100, percent));
  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - clamped / 100);
  const color = clamped >= 75 ? "#22C55E" : clamped >= 40 ? "#F59E0B" : "#F04F5A";

  return (
    <div className="h-full min-h-0 bg-panel border border-border rounded-xl2 px-3 py-2 flex items-center gap-2.5 overflow-hidden shadow-[0_1px_3px_rgba(16,24,40,0.06)] dark:shadow-none">
      <div className="relative w-[58px] h-[58px] shrink-0">
        <svg width="58" height="58" viewBox="0 0 58 58" className="-rotate-90">
          <circle cx="29" cy="29" r={radius} stroke="#1E2A40" strokeWidth="6" fill="none" />
          <circle
            cx="29"
            cy="29"
            r={radius}
            stroke={color}
            strokeWidth="6"
            fill="none"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <b className="font-display text-[12px] ltr-num" style={{ color }}>
            {clamped.toFixed(1)}%
          </b>
        </div>
      </div>
      <div className="min-w-0">
        <div className="text-[10.5px] font-semibold leading-tight truncate">{label}</div>
        {sublabel && <div className="text-[9px] text-muted leading-tight truncate">{sublabel}</div>}
      </div>
    </div>
  );
}
