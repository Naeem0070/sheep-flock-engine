'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { mockAnimals } from '@/lib/mock-data';
import { WeighingSession, WeighingRecord } from '@/types/nutrition';
import { evaluateEconomicSalePoint } from '@/lib/algorithms/feed-transition-engine';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export default function WeighingPage() {
  const [activeSession] = useState<WeighingSession>({
    id: 'ws-01',
    farm_id: '11111111-1111-1111-1111-111111111111',
    batch_code: 'BATCH-FAT-26-01',
    pen_code: 'PEN-F1-01',
    session_name: 'جلسة توزين فوج التسمين الأولى - ربيع 2026',
    session_date: '2026-11-20',
    total_heads_weighed: 140,
    avg_weight_kg: 46.5,
    avg_adg_grams: 345,
    status: 'COMPLETED',
  });

  const [weighingRecords] = useState<WeighingRecord[]>([
    {
      id: 'wr-01',
      session_id: 'ws-01',
      farm_id: '11111111-1111-1111-1111-111111111111',
      animal_id: 'anim-lamb-003',
      animal_tag: 'SA-RYN-00340',
      animal_name: 'بارق',
      current_weight_kg: 46.0,
      previous_weight_kg: 35.5,
      days_elapsed: 30,
      adg_grams_per_day: 350.0,
      calculated_fcr: 5.2,
      is_economic_sale_point: false,
    },
    {
      id: 'wr-02',
      session_id: 'ws-01',
      farm_id: '11111111-1111-1111-1111-111111111111',
      animal_id: 'anim-ram-001',
      animal_tag: 'SA-RYN-00101',
      animal_name: 'رعد الريان',
      current_weight_kg: 88.5,
      previous_weight_kg: 87.0,
      days_elapsed: 30,
      adg_grams_per_day: 50.0,
      calculated_fcr: 14.5,
      is_economic_sale_point: false, // Mature breeding ram
    },
    {
      id: 'wr-03',
      session_id: 'ws-01',
      farm_id: '11111111-1111-1111-1111-111111111111',
      animal_id: 'anim-fat-099',
      animal_tag: 'SA-RYN-FAT-099',
      animal_name: 'خروف تسمين 99',
      current_weight_kg: 52.4, // Reached diminishing returns!
      previous_weight_kg: 48.0,
      days_elapsed: 25,
      adg_grams_per_day: 176.0,
      calculated_fcr: 8.8,
      is_economic_sale_point: true,
    },
  ]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            جلسات التوزين الذكية ونقطة البيع الاقتصادية (Smart Weighing & Growth)
          </h1>
          <p className="text-sm text-slate-500">
            ربط موازين البلوتوث الذكية، احتساب معدل النمو (ADG)، ومعامل التحويل الغذائي الحقيقي (FCR)
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button className="text-xs bg-emerald-600 hover:bg-emerald-700 font-bold">
            ⚖️ بدء جلسة توزين فورية مع ميزان البلوتوث
          </Button>
        </div>
      </div>

      {/* Active Session Overview */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <span className="font-mono text-xs bg-slate-200 px-2 py-0.5 rounded font-bold text-slate-800">
              {activeSession.batch_code}
            </span>
            <h2 className="text-base font-extrabold text-slate-900 mt-1">
              {activeSession.session_name}
            </h2>
            <span className="text-xs text-slate-500">
              الحظيرة: {activeSession.pen_code} | تاريخ الجلسة: {activeSession.session_date}
            </span>
          </div>
          <Badge variant="success" className="text-xs">
            جلسة مكتملة ومعتمدة ✓
          </Badge>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-right">
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
            <span className="text-[11px] text-slate-500 block">إجمالي الرؤوس الموزونة</span>
            <span className="text-2xl font-extrabold font-mono text-slate-900">
              {activeSession.total_heads_weighed}
            </span>
            <span className="text-[10px] text-slate-400 block mt-0.5">رأس بالفوج</span>
          </div>

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
            <span className="text-[11px] text-slate-500 block">متوسط الوزن الحالي</span>
            <span className="text-2xl font-extrabold font-mono text-emerald-700">
              {activeSession.avg_weight_kg} كغ
            </span>
            <span className="text-[10px] text-slate-400 block mt-0.5">الوزن الحي</span>
          </div>

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
            <span className="text-[11px] text-slate-500 block">معدل النمو اليومي (ADG)</span>
            <span className="text-2xl font-extrabold font-mono text-sky-700">
              {activeSession.avg_adg_grams} غ/يوم
            </span>
            <span className="text-[10px] text-emerald-600 block mt-0.5">أعلى من المعيار (+15%)</span>
          </div>

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
            <span className="text-[11px] text-slate-500 block">معامل التحويل المتوسط (FCR)</span>
            <span className="text-2xl font-extrabold font-mono text-amber-700">5.4 : 1</span>
            <span className="text-[10px] text-slate-400 block mt-0.5">كغ علف / كغ وزن حي</span>
          </div>
        </div>
      </div>

      {/* Weighing Records Table with Economic Sale Point Badges */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-base font-bold text-slate-800">
            سجل أوزان الرؤوس الفردية ومؤشرات الجدوى الاقتصادية
          </CardTitle>
          <span className="text-xs text-slate-500">
            كشف آلي لنقطة تناقص الغلة وتوصية البيع الفوري
          </span>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead className="bg-slate-100 text-slate-700 font-bold border-b">
                <tr>
                  <th className="p-3">رقم القرط</th>
                  <th className="p-3">الوزن السابق</th>
                  <th className="p-3">الوزن الحالي</th>
                  <th className="p-3">الزيادة اليومية (ADG)</th>
                  <th className="p-3">معامل التحويل (FCR)</th>
                  <th className="p-3">العائد اليومي الصافي</th>
                  <th className="p-3">القرار والجدوى الاقتصادية</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {weighingRecords.map((r) => {
                  const econ = evaluateEconomicSalePoint(
                    r.current_weight_kg,
                    r.adg_grams_per_day || 200,
                    r.calculated_fcr || 5.5
                  );

                  return (
                    <tr
                      key={r.id}
                      className={econ.is_past_optimal_point ? 'bg-amber-50/70 hover:bg-amber-100/60' : 'hover:bg-slate-50'}
                    >
                      <td className="p-3 font-mono font-bold text-slate-900">
                        <Link href={`/flock/${r.animal_id}`} className="text-emerald-700 hover:underline">
                          🏷️ {r.animal_tag} ({r.animal_name})
                        </Link>
                      </td>

                      <td className="p-3 font-mono text-slate-600">
                        {r.previous_weight_kg ? `${r.previous_weight_kg} كغ` : '—'}
                      </td>

                      <td className="p-3 font-mono font-extrabold text-sm text-slate-900">
                        {r.current_weight_kg} كغ
                      </td>

                      <td className="p-3 font-mono font-bold text-sky-800">
                        {r.adg_grams_per_day ? `+${r.adg_grams_per_day} غ/يوم` : '—'}
                      </td>

                      <td className="p-3 font-mono font-bold">
                        <span
                          className={`px-2 py-0.5 rounded text-[11px] ${
                            (r.calculated_fcr || 0) > 7.5
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {r.calculated_fcr ? `${r.calculated_fcr.toFixed(1)} : 1` : '—'}
                        </span>
                      </td>

                      <td className="p-3 font-mono font-bold text-slate-800">
                        {econ.daily_net_profit_sar > 0 ? (
                          <span className="text-emerald-700">+{econ.daily_net_profit_sar} ر.س/يوم</span>
                        ) : (
                          <span className="text-rose-700">{econ.daily_net_profit_sar} ر.س/يوم</span>
                        )}
                      </td>

                      <td className="p-3">
                        {econ.is_past_optimal_point ? (
                          <Badge variant="warning" className="text-[10px] font-bold">
                            ⚠️ نقطة البيع القصوى (بيع فوراً)
                          </Badge>
                        ) : (
                          <Badge variant="success" className="text-[10px]">
                            مستمر في التسمين الاقتصادي ✓
                          </Badge>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
