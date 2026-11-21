'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { mockAnimals } from '@/lib/mock-data';
import { MatingGroup, BreedingCycleSystem, SyncProtocol } from '@/types/breeding';
import {
  calculateBreedingTimeline,
  validateRamEweRatio,
} from '@/lib/algorithms/breeding-planner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export default function BreedingPage() {
  const [selectedCycle, setSelectedCycle] = useState<BreedingCycleSystem>('ACCELERATED_8_MONTH');

  const [matingGroups, setMatingGroups] = useState<MatingGroup[]>([
    {
      id: 'mg-01',
      farm_id: '11111111-1111-1111-1111-111111111111',
      code: 'SEASON-2026-A1',
      name: 'موسم ربيع 2026 - مجموعة رعد الريان',
      ram_id: 'anim-ram-001',
      ram_tag: 'SA-RYN-00101',
      ram_name: 'رعد الريان (فحل نعيمي منتخب)',
      pen_id: 'p1111111-1111-1111-1111-111111111101',
      pen_code: 'PEN-A1-01',
      mating_type: 'NATURAL_CONTROLLED',
      cycle_system: 'ACCELERATED_8_MONTH',
      sync_protocol: 'CIDR_SPONGE_HORMONAL',
      start_date: '2026-02-01',
      expected_end_date: '2026-03-08',
      target_lambing_start: '2026-06-28',
      target_lambing_end: '2026-08-08',
      status: 'ACTIVE',
      ewe_count: 22, // Tested for overload under CIDR sync!
      conceived_count: 19,
      notes: 'بروتوكول إسفنجات مهبلية مع حقن هرمون PMSG 400 وحدة دولية عند السحب',
    },
    {
      id: 'mg-02',
      farm_id: '11111111-1111-1111-1111-111111111111',
      code: 'SEASON-2026-B1',
      name: 'مجموعة النعيمي البلدي 2 - دورة طبيعية',
      ram_id: 'anim-ram-sire-001',
      ram_tag: 'SA-RYN-ROOT-RAM',
      ram_name: 'سلطان الأول',
      pen_id: 'p1111111-1111-1111-1111-111111111102',
      pen_code: 'PEN-A1-02',
      mating_type: 'NATURAL_CONTROLLED',
      cycle_system: 'ANNUAL_365_DAY',
      sync_protocol: 'NATURAL_CYCLING',
      start_date: '2026-02-10',
      expected_end_date: '2026-03-22',
      target_lambing_start: '2026-07-07',
      target_lambing_end: '2026-08-22',
      status: 'ACTIVE',
      ewe_count: 32,
      conceived_count: 28,
      notes: 'تلقيح طبيعي بدورة شبق 17 يوماً (دورتان متتاليتان)',
    },
  ]);

  const timeline = calculateBreedingTimeline('2026-02-01', 35, selectedCycle);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            إدارة التناسل، مواسم التلقيح، والدورات الإنتاجية
          </h1>
          <p className="text-sm text-slate-500">
            متابعة مجموعات التلقيح، نسبة الفحول للأمهات، وبروتوكولات التزامن الهرموني ودورة الـ 8 أشهر
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/breeding/ram-bse">
            <Button className="text-xs bg-emerald-600 hover:bg-emerald-700 font-bold">
              🔬 فحص خصوبة وكفاءة الفحول (Ram BSE)
            </Button>
          </Link>
          <Button variant="outline" size="sm" className="text-xs">
            + إنشاء مجموعة تلقيح جديدة
          </Button>
        </div>
      </div>

      {/* Breeding System Selector & Timeline Engine */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-base font-extrabold text-slate-900">
              مقارنة ومخطط النظام التناسلي المعتمد (Breeding Production System)
            </h2>
            <span className="text-xs text-slate-500">
              اختر الدورة الإنتاجية لمحاكاة مواعيد الحمل والفطام وعدد الولادات في العامين
            </span>
          </div>

          <div className="flex gap-2 text-xs font-bold">
            <button
              onClick={() => setSelectedCycle('ACCELERATED_8_MONTH')}
              className={`px-3 py-1.5 rounded-lg border transition-all ${
                selectedCycle === 'ACCELERATED_8_MONTH'
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              نظام الـ 8 أشهر المكثف (3 ولادات / سنتين)
            </button>

            <button
              onClick={() => setSelectedCycle('ANNUAL_365_DAY')}
              className={`px-3 py-1.5 rounded-lg border transition-all ${
                selectedCycle === 'ANNUAL_365_DAY'
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              النظام السنوي التقليدي (ولادة واحدة / سنة)
            </button>
          </div>
        </div>

        {/* Dynamic Timeline Breakdown Grid */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 text-right">
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
            <span className="text-[11px] text-slate-500 block">فترة التلقيح الميداني</span>
            <span className="text-lg font-bold font-mono text-slate-900">
              {timeline.mating_duration_days} يوماً
            </span>
            <span className="text-[10px] text-slate-400 block mt-0.5">دورتي شبق (35 يوم)</span>
          </div>

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
            <span className="text-[11px] text-slate-500 block">فترة الحمل الطبيعية</span>
            <span className="text-lg font-bold font-mono text-emerald-700">
              {timeline.gestation_days} يوماً
            </span>
            <span className="text-[10px] text-slate-400 block mt-0.5">~ 5 أشهر شمسية</span>
          </div>

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
            <span className="text-[11px] text-slate-500 block">مدة الرضاعة حتى الفطام</span>
            <span className="text-lg font-bold font-mono text-sky-700">
              {timeline.nursing_weaning_days} يوماً
            </span>
            <span className="text-[10px] text-slate-400 block mt-0.5">
              {selectedCycle === 'ACCELERATED_8_MONTH' ? 'فطام مبكر مركز' : 'فطام تقليدي'}
            </span>
          </div>

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
            <span className="text-[11px] text-slate-500 block">فترة الراحة والدفع الغذائي</span>
            <span className="text-lg font-bold font-mono text-amber-700">
              {timeline.rest_flushing_days} يوماً
            </span>
            <span className="text-[10px] text-slate-400 block mt-0.5">استعادة الـ BCS إلى 3.25</span>
          </div>

          <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-300">
            <span className="text-[11px] text-emerald-800 font-bold block">الناتج التراكمي (سنتين)</span>
            <span className="text-xl font-black font-mono text-emerald-900">
              {timeline.expected_lambings_per_two_years} ولادات
            </span>
            <span className="text-[10px] text-emerald-700 block mt-0.5">
              طول الدورة: {timeline.total_cycle_days} يوماً
            </span>
          </div>
        </div>
      </div>

      {/* Active Mating Groups Cards */}
      <div className="space-y-4">
        <h2 className="text-base font-extrabold text-slate-800">
          مواسم ومجموعات التلقيح النشطة حالياً في المزرعة ({matingGroups.length})
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {matingGroups.map((group) => {
            const ratioCheck = validateRamEweRatio(
              36,
              group.ewe_count || 0,
              group.sync_protocol,
              group.ram_tag || ''
            );

            return (
              <Card key={group.id} className="border border-slate-200 shadow-sm text-right">
                <CardHeader className="p-4 pb-2 bg-slate-50 border-b flex flex-row items-center justify-between">
                  <div>
                    <span className="font-mono text-xs bg-slate-200 px-2 py-0.5 rounded font-bold text-slate-800">
                      {group.code}
                    </span>
                    <CardTitle className="text-sm font-extrabold text-slate-900 mt-1">
                      {group.name}
                    </CardTitle>
                  </div>
                  <Badge variant={group.status === 'ACTIVE' ? 'success' : 'outline'}>
                    {group.status === 'ACTIVE' ? 'نشط في الحظيرة' : 'مكتمل'}
                  </Badge>
                </CardHeader>

                <CardContent className="p-4 space-y-3 text-xs">
                  {/* Ram & Pen Info */}
                  <div className="flex justify-between items-center py-1 border-b border-slate-100">
                    <span className="text-slate-500">الفحل المخصص:</span>
                    <span className="font-bold text-slate-900 font-mono">
                      🏷️ {group.ram_tag} ({group.ram_name})
                    </span>
                  </div>

                  <div className="flex justify-between items-center py-1 border-b border-slate-100">
                    <span className="text-slate-500">الحظيرة المقيمين بها:</span>
                    <span className="font-bold text-slate-900 font-mono">{group.pen_code}</span>
                  </div>

                  <div className="flex justify-between items-center py-1 border-b border-slate-100">
                    <span className="text-slate-500">البروتوكول الهرموني:</span>
                    <span className="font-semibold text-emerald-800">
                      {group.sync_protocol === 'CIDR_SPONGE_HORMONAL'
                        ? 'إسفنجات هرمونية CIDR + PMSG'
                        : 'تلقيح طبيعي دوري'}
                    </span>
                  </div>

                  {/* Workload / Ratio Warning */}
                  {ratioCheck.warning_ar && (
                    <div className="p-2.5 bg-amber-50 border border-amber-300 rounded-lg text-amber-900 text-[11px] font-medium leading-relaxed">
                      ⚠️ {ratioCheck.warning_ar}
                    </div>
                  )}

                  {/* Dates & Metrics Grid */}
                  <div className="grid grid-cols-2 gap-2 pt-1 font-mono">
                    <div className="p-2 bg-slate-50 rounded border text-slate-700">
                      <span className="text-[10px] text-slate-400 block font-sans">
                        عدد النعاج بالمجموعة
                      </span>
                      <strong className="text-sm text-slate-900">{group.ewe_count} نعجة</strong>
                    </div>

                    <div className="p-2 bg-slate-50 rounded border text-slate-700">
                      <span className="text-[10px] text-slate-400 block font-sans">
                        الحمل المؤكد بالسونار
                      </span>
                      <strong className="text-sm text-emerald-700 font-bold">
                        {group.conceived_count} / {group.ewe_count} (
                        {Math.round(((group.conceived_count || 0) / (group.ewe_count || 1)) * 100)}%)
                      </strong>
                    </div>
                  </div>

                  <div className="p-2.5 bg-emerald-50 rounded-lg border border-emerald-200 text-[11px] text-emerald-900 flex justify-between">
                    <span>نافذة الولادات المتوقعة:</span>
                    <span className="font-mono font-bold">
                      {group.target_lambing_start} إلى {group.target_lambing_end}
                    </span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
