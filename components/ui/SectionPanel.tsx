import type { ReactNode } from "react";

export function SectionPanel({
  title,
  tag,
  children,
  className = "",
}: {
  title: string;
  tag?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`h-full min-h-0 flex flex-col bg-panel border border-border rounded-xl2 p-3 shadow-[0_1px_3px_rgba(16,24,40,0.06)] dark:shadow-none ${className}`}
    >
      <div className="shrink-0 flex items-center justify-between mb-1.5">
        <span className="font-display font-bold text-[12.5px] leading-tight">{title}</span>
        {tag && <span className="ltr-num text-[9.5px] text-muted2 leading-tight">{tag}</span>}
      </div>
      <div className="flex-1 min-h-0 flex flex-col">{children}</div>
    </div>
  );
}
