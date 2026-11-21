"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Bell,
  Search,
  Wifi,
  WifiOff,
  PlusCircle,
  ShieldCheck,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { QuickActionModal } from "@/components/field/quick-action-modal";

export function Header() {
  const [isOnline] = useState(true);
  const [isQuickActionOpen, setIsQuickActionOpen] = useState(false);
  const [showNotificationToast, setShowNotificationToast] = useState(false);

  return (
    <header className="h-16 bg-white border-b border-slate-200/80 px-6 flex items-center justify-between sticky top-0 z-30 shadow-sm">
      {/* Search & Quick RFID Scanner */}
      <div className="flex items-center gap-4 flex-1 max-w-md">
        <div className="relative w-full">
          <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="بحث برقم الشريحة RFID أو رقم القرط البصري أو كود الحظيرة..."
            className="w-full pr-10 pl-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-farm-600 focus:bg-white transition-all text-slate-800 placeholder:text-slate-400 font-medium"
          />
        </div>
      </div>

      {/* Center/Right Status Indicators & Quick Actions */}
      <div className="flex items-center gap-3">
        {/* Offline / Online PWA status */}
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 border border-slate-200/60 text-xs font-semibold text-slate-700">
          {isOnline ? (
            <>
              <Wifi className="w-3.5 h-3.5 text-emerald-600 animate-pulse" />
              <span className="text-[11px] text-emerald-700">سحابي متصل</span>
            </>
          ) : (
            <>
              <WifiOff className="w-3.5 h-3.5 text-amber-600" />
              <span className="text-[11px] text-amber-700">ميداني محلي (PWA)</span>
            </>
          )}
        </div>

        {/* Withdrawal Lock Alert */}
        <Link href="/veterinary/withdrawal-guard">
          <Badge variant="success" className="hidden sm:inline-flex gap-1 py-1 px-3 cursor-pointer hover:bg-emerald-100 transition-colors">
            <ShieldCheck className="w-3 h-3 text-emerald-700" />
            <span>حارس التحريم: 0 نشط (سليم)</span>
          </Badge>
        </Link>

        {/* Quick Action Button */}
        <Button 
          size="sm" 
          onClick={() => setIsQuickActionOpen(true)}
          className="gap-2 rounded-xl bg-farm-700 hover:bg-farm-800 text-white shadow-sm hover:shadow active:scale-95 transition-all cursor-pointer"
        >
          <PlusCircle className="w-4 h-4" />
          <span>إجراء ميداني سريع</span>
        </Button>

        {/* Notifications Bell */}
        <button 
          onClick={() => setShowNotificationToast(!showNotificationToast)}
          className="relative p-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 transition-colors cursor-pointer"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-500 animate-pulse" />
        </button>

        {showNotificationToast && (
          <div className="absolute left-6 top-16 bg-white border border-slate-200 shadow-xl rounded-2xl p-4 w-80 z-50 text-right animate-in fade-in slide-in-from-top-2">
            <div className="flex items-center justify-between pb-2 border-b">
              <span className="text-xs font-bold text-gray-900">التنبيهات التشغيلية الحية</span>
              <button onClick={() => setShowNotificationToast(false)} className="text-[10px] text-gray-400 hover:text-gray-600">إغلاق</button>
            </div>
            <div className="space-y-2 mt-2 text-xs">
              <div className="p-2 bg-amber-50 border border-amber-200 rounded-xl text-amber-900">
                ⚠️ اقتراب موعد انتهاء تحريم دوائي لـ 4 رؤوس بعد 48 ساعة.
              </div>
              <div className="p-2 bg-purple-50 border border-purple-200 rounded-xl text-purple-900">
                📊 جلسة توزين دورية مجدولة لعنبر التسمين A1 غداً.
              </div>
            </div>
          </div>
        )}

        <QuickActionModal 
          isOpen={isQuickActionOpen} 
          onClose={() => setIsQuickActionOpen(false)} 
        />

        {/* User Profile */}
        <div className="flex items-center gap-3 pr-2 border-r border-slate-200">
          <div className="w-9 h-9 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700 font-bold">
            <User className="w-4 h-4 text-slate-600" />
          </div>
          <div className="hidden md:block text-right">
            <p className="text-xs font-bold text-slate-800 leading-tight">م. عبد العزيز الشمري</p>
            <p className="text-[10px] text-farm-700 font-medium">مدير المزرعة / المشرف العام</p>
          </div>
        </div>
      </div>
    </header>
  );
}
