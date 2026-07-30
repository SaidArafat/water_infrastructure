"use client";

import {
  IconGrid,
  IconMapPin,
  IconList,
  IconUsers,
  IconActivity,
  IconShare,
  IconTool,
  IconShield,
  IconFileText,
  IconDatabase,
  IconSettings,
} from "../ui/icons";

const NAV_ITEMS = [
  { icon: IconGrid, label: "لوحة المعلومات", active: true },
  { icon: IconMapPin, label: "الخريطة" },
  { icon: IconList, label: "الأصول" },
  { icon: IconUsers, label: "الجهات المالكة" },
  { icon: IconActivity, label: "التقارير" },
  { icon: IconShare, label: "الشبكة" },
  { icon: IconTool, label: "الصيانة" },
  { icon: IconShield, label: "الجودة" },
  { icon: IconFileText, label: "المستندات" },
  { icon: IconDatabase, label: "البيانات" },
];

export function Sidebar() {
  return (
    <aside className="w-16 shrink-0 h-full bg-sidebar flex flex-col items-center py-4 gap-1">
      <div className="w-9 h-9 rounded-[10px] bg-gradient-to-br from-brand-blue to-brand-cyan flex items-center justify-center mb-4 shrink-0">
        <span className="text-white text-sm">💧</span>
      </div>

      <nav className="flex-1 flex flex-col items-center gap-1 overflow-y-auto">
        {NAV_ITEMS.map(({ icon: Icon, label, active }) => (
          <button
            key={label}
            title={label}
            className={`w-10 h-10 rounded-[10px] flex items-center justify-center shrink-0 transition-colors ${
              active ? "bg-brand-blue text-white" : "text-white/50 hover:bg-white/10 hover:text-white"
            }`}
          >
            <Icon className="w-[18px] h-[18px]" />
          </button>
        ))}
      </nav>

      <button
        title="الإعدادات"
        className="w-10 h-10 rounded-[10px] flex items-center justify-center text-white/50 hover:bg-white/10 hover:text-white shrink-0"
      >
        <IconSettings className="w-[18px] h-[18px]" />
      </button>
    </aside>
  );
}
