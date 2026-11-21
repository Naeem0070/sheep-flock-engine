"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Building2,
  Grid3X3,
  GitFork,
  HeartPulse,
  Scale,
  Wheat,
  Stethoscope,
  ShoppingBag,
  Sprout,
  Calculator,
  LineChart,
  ShieldCheck,
  Settings,
  ChevronLeft,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface NavItem {
  title: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
  badgeColor?: string;
}

const navSections: { title: string; items: NavItem[] }[] = [
  {
    title: "النواة والمرافق",
    items: [
      { title: "لوحة التحكم التنفيذية", href: "/", icon: LayoutDashboard },
      { title: "المزارع والمواقع", href: "/farms", icon: Building2 },
      { title: "الحظائر والبنّات", href: "/barns", icon: Grid3X3 },
      { title: "خريطة الحظائر والنقل", href: "/barns/map", icon: Grid3X3, badge: "تفاعلي" },
    ],
  },
  {
    title: "القطيع والعمليات البيولوجية",
    items: [
      { title: "سجل القطيع والأصول الحية", href: "/flock", icon: GitFork, badge: "1,009 رأس" },
      { title: "تقييم الحالة الجسمانية BCS", href: "/bcs", icon: Scale },
      { title: "التناسل ومواسم التلقيح", href: "/breeding", icon: HeartPulse },
      { title: "الولادات وبنك اللبأ", href: "/lambing", icon: HeartPulse },
      { title: "جلسات التوزين والنمو", href: "/weighing", icon: Scale },
      { title: "التغذية والخلطات اليومية", href: "/nutrition", icon: Wheat },
      { title: "العيادة البيطرية والتحريم", href: "/veterinary", icon: Stethoscope, badge: "محمي", badgeColor: "bg-red-500" },
    ],
  },
  {
    title: "التجارة والإنتاج الزراعي",
    items: [
      { title: "المبيعات وحجز الأضاحي", href: "/sales", icon: ShoppingBag },
      { title: "حقول الفصة وميزان الدريس", href: "/agronomy", icon: Sprout },
      { title: "شبكات ومصادر المياه", href: "/water", icon: Sprout },
      { title: "المحاسبة وزكاة الأنعام", href: "/accounting", icon: Calculator },
      { title: "محاكي التنبؤ لـ 3 سنوات", href: "/simulation", icon: LineChart },
    ],
  },
  {
    title: "الحوكمة والإعدادات",
    items: [
      { title: "الموظفون والأمن الحيوي", href: "/hr", icon: Users },
      { title: "سجل التدقيق المشفر", href: "/audit", icon: ShieldCheck },
      { title: "إعدادات المنظومة والمزامنة", href: "/settings", icon: Settings },
    ],
  },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-72 bg-slate-900 text-slate-300 flex flex-col h-screen border-l border-slate-800 shadow-2xl shrink-0 select-none">
      {/* Brand Header */}
      <div className="p-6 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-farm-500 to-farm-700 flex items-center justify-center text-white shadow-lg shadow-farm-700/30 font-bold text-xl">
            🐑
          </div>
          <div>
            <h1 className="font-extrabold text-base text-white leading-tight">منظومة مزارع الأغنام</h1>
            <p className="text-xs text-farm-400 font-medium">Farm ERP & AI Engine v2.0</p>
          </div>
        </div>
      </div>

      {/* Navigation Menu */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-6 scrollbar-thin scrollbar-thumb-slate-800">
        {navSections.map((section, idx) => (
          <div key={idx} className="space-y-1.5">
            <h2 className="px-3 text-[11px] font-bold text-slate-300 tracking-wider">
              {section.title}
            </h2>
            <div className="space-y-1">
              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all group",
                      isActive
                        ? "bg-farm-600 text-white shadow-md shadow-farm-700/20 font-semibold"
                        : "hover:bg-slate-800 hover:text-white text-slate-400"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className={cn("w-4 h-4 transition-transform group-hover:scale-110", isActive ? "text-white" : "text-slate-400 group-hover:text-farm-400")} />
                      <span>{item.title}</span>
                    </div>
                    {item.badge && (
                      <span className={cn("text-[10px] px-2 py-0.5 rounded-full font-bold", item.badgeColor || (isActive ? "bg-white/20 text-white" : "bg-slate-800 text-slate-300"))}>
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Current Farm Quick Switcher Footer */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/40">
        <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700/50 flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
            <div className="truncate">
              <p className="text-xs font-bold text-white truncate">مزرعة الريان النموذجية</p>
              <p className="text-[10px] text-slate-400">عنيزة | RYN-01</p>
            </div>
          </div>
          <ChevronLeft className="w-4 h-4 text-slate-500 shrink-0" />
        </div>
      </div>
    </aside>
  );
}
