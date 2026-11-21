'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { FieldPlot, CuttingEvent, WeatherTHILog, calculateSheepTHI } from '@/types/agronomy';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export default function AgronomyPage() {
  const [activeTab, setActiveTab] = useState<'PLOTS' | 'CUTTINGS' | 'WEATHER'>('PLOTS');

  const [plots] = useState<FieldPlot[]>([
    {
      id: 'plt-01',
      farm_id: '11111111-1111-1111-1111-111111111111',
      plot_code: 'PIVOT-ALF-01',
      name: 'محور البرسيم المعمر الشمالي',
      crop_type: 'ALFALFA_PERENNIAL',
      area_hectares: 25.0,
      irrigation_system: 'رشاش محوري (Center Pivot)',
      planting_date: '2024-10-15',
      expected_cuttings_per_year: 9,
      status: 'ACTIVE',
    },
    {
      id: 'plt-02',
      farm_id: '11111111-1111-1111-1111-111111111111',
      plot_code: 'PIVOT-RHOD-02',
      name: 'محور حشيشة الرودس الجنوبي',
      crop_type: 'RHODES_GRASS',
      area_hectares: 15.0,
      irrigation_system: 'رشاش محوري (Center Pivot)',
      planting_date: '2025-03-01',
      expected_cuttings_per_year: 7,
      status: 'ACTIVE',
    },
  ]);

  const [cuttings] = useState<CuttingEvent[]>([
    {
      id: 'cut-01',
      farm_id: '11111111-1111-1111-1111-111111111111',
      plot_id: 'plt-01',
      plot_code: 'PIVOT-ALF-01',
      cutting_number: 7,
      cutting_date: '2026-11-05',
      baling_date: '2026-11-10',
      bales_count: 2200,
      avg_bale_weight_kg: 22.5,
      total_yield_tons: 49.5,
      moisture_pct: 13.5, // Benchmark < 16% safe!
      crude_protein_pct: 19.2,
      destination_warehouse: 'مستودع دريس الريان الرئيسي',
      status: 'STORED_IN_SHED',
    },
    {
      id: 'cut-02',
      farm_id: '11111111-1111-1111-1111-111111111111',
      plot_id: 'plt-02',
      plot_code: 'PIVOT-RHOD-02',
      cutting_number: 5,
      cutting_date: '2026-10-20',
      baling_date: '2026-10-24',
      bales_count: 1400,
      avg_bale_weight_kg: 20.0,
      total_yield_tons: 28.0,
      moisture_pct: 12.0,
      crude_protein_pct: 10.5,
      destination_warehouse: 'مستودع الأعلاف الخشنة 2',
      status: 'STORED_IN_SHED',
    },
  ]);

  const [weather] = useState<WeatherTHILog>({
    id: 'w-01',
    farm_id: '11111111-1111-1111-1111-111111111111',
    recorded_at: '2026-11-21 14:00',
    ambient_temp_celsius: 29.5,
    relative_humidity_pct: 35.0,
    calculated_thi: 73.2,
    heat_stress_category: 'ALERT',
    cooling_activated: true,
  });

  const thiEval = calculateSheepTHI(weather.ambient_temp_celsius, weather.relative_humidity_pct);

  const totalHayProducedTons = cuttings.reduce((acc, c) => acc + c.total_yield_tons, 0);
  const totalBalesProduced = cuttings.reduce((acc, c) => acc + c.bales_count, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            حقول الفصة المعمرة وميزان الدريس ومحطة الأرصاد
          </h1>
          <p className="text-sm text-slate-500">
            إدارة الحشات، فحص رطوبة البالات، مطابقة ميزان الدريس، ومراقبة مؤشر الإجهاد الحراري (THI)
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/water">
            <Button variant="outline" size="sm" className="text-xs">
              💧 شبكات وعدادات المياه
            </Button>
          </Link>
          <Button size="sm" className="text-xs bg-emerald-600 hover:bg-emerald-700 font-bold">
            + تسجيل حشة وبالات جديدة
          </Button>
        </div>
      </div>

      {/* Weather Station & Heat Stress Live Banner */}
      <div
        className={`p-4 rounded-2xl border-2 flex flex-col md:flex-row items-center justify-between gap-4 ${
          thiEval.category === 'EMERGENCY'
            ? 'bg-rose-50 border-rose-500 text-rose-950'
            : thiEval.category === 'DANGER'
            ? 'bg-amber-50 border-amber-500 text-amber-950'
            : 'bg-emerald-50 border-emerald-400 text-emerald-950'
        }`}
      >
        <div className="flex items-center gap-4">
          <span className="text-3xl">⛅</span>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-extrabold text-sm text-slate-900">
                محطة الأرصاد الحقلية: {thiEval.label_ar}
              </h3>
              <Badge variant={thiEval.category === 'NORMAL_COMFORT' ? 'success' : 'warning'}>
                THI: {thiEval.thi}
              </Badge>
            </div>
            <p className="text-xs mt-1 text-slate-700">{thiEval.action_ar}</p>
          </div>
        </div>

        <div className="flex items-center gap-4 font-mono text-xs font-bold shrink-0">
          <div className="p-2 bg-white rounded-lg border shadow-sm">
            الحرارة: {weather.ambient_temp_celsius} °C
          </div>
          <div className="p-2 bg-white rounded-lg border shadow-sm">
            الرطوبة: {weather.relative_humidity_pct}%
          </div>
          <div className="p-2 bg-white rounded-lg border shadow-sm text-emerald-700">
            مراوح التهوئة: تعمل ✓
          </div>
        </div>
      </div>

      {/* Summary Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-right">
            <div className="text-xs text-slate-500 font-medium">مساحة الحقول المزروعة</div>
            <div className="text-2xl font-extrabold text-emerald-700 mt-1 font-mono">
              {plots.reduce((acc, p) => acc + p.area_hectares, 0)} هكتار
            </div>
            <div className="text-[11px] text-emerald-600 mt-0.5">ري محوري موفر للمياه</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 text-right">
            <div className="text-xs text-slate-500 font-medium">إنتاج الدريس التراكمي</div>
            <div className="text-2xl font-extrabold text-slate-900 mt-1 font-mono">
              {totalHayProducedTons} طن
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              مجموع {totalBalesProduced.toLocaleString()} بالة
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 text-right">
            <div className="text-xs text-slate-500 font-medium">نسبة الاكتفاء الذاتي من الدريس</div>
            <div className="text-2xl font-extrabold text-sky-700 mt-1 font-mono">82.5%</div>
            <div className="text-[11px] text-sky-600 mt-0.5">يوفر 17.5% مشترى خارجي فقط</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 text-right">
            <div className="text-xs text-slate-500 font-medium">سلامة التخزين (الرطوبة)</div>
            <div className="text-2xl font-extrabold text-emerald-700 mt-1 font-mono">13.5%</div>
            <div className="text-[11px] text-emerald-600 mt-0.5">آمن تماماً (&lt; 16%) ضد الاشتعال</div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 gap-2 text-sm font-semibold">
        <button
          onClick={() => setActiveTab('PLOTS')}
          className={`pb-3 px-4 border-b-2 transition-colors ${
            activeTab === 'PLOTS'
              ? 'border-emerald-600 text-emerald-700 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          الحقول والمحاور الزراعية
        </button>

        <button
          onClick={() => setActiveTab('CUTTINGS')}
          className={`pb-3 px-4 border-b-2 transition-colors ${
            activeTab === 'CUTTINGS'
              ? 'border-emerald-600 text-emerald-700 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          سجل الحشات وميزان الدريس (Hay Mass Balance)
        </button>
      </div>

      {/* Tab 1: Field Plots */}
      {activeTab === 'PLOTS' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {plots.map((plot) => (
            <Card key={plot.id} className="border border-slate-200 shadow-sm text-right">
              <CardHeader className="p-4 pb-2 bg-slate-50 border-b flex flex-row items-center justify-between">
                <div>
                  <span className="font-mono text-xs bg-slate-200 px-2 py-0.5 rounded font-bold text-slate-800">
                    {plot.plot_code}
                  </span>
                  <CardTitle className="text-base font-extrabold text-slate-900 mt-1">
                    {plot.name}
                  </CardTitle>
                </div>
                <Badge variant="success" className="text-xs">
                  {plot.status === 'ACTIVE' ? 'إنتاج نشط' : 'راحة'}
                </Badge>
              </CardHeader>

              <CardContent className="p-4 space-y-3 text-xs">
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500">المحصول المزروع:</span>
                  <strong className="text-slate-900">
                    {plot.crop_type === 'ALFALFA_PERENNIAL'
                      ? 'برسيم معمر (أمريكي صنف كوفري)'
                      : 'حشيشة الرودس المعمرة'}
                  </strong>
                </div>

                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500">المساحة الإجمالية:</span>
                  <strong className="text-slate-900 font-mono">{plot.area_hectares} هكتار</strong>
                </div>

                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500">نظام الري:</span>
                  <span className="text-emerald-800 font-semibold">{plot.irrigation_system}</span>
                </div>

                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500">معدل الحشات السنوي:</span>
                  <strong className="text-slate-900 font-mono">
                    {plot.expected_cuttings_per_year} حشات / سنة
                  </strong>
                </div>

                <div className="flex justify-between py-1">
                  <span className="text-slate-500">تاريخ الزراعة التأسيسية:</span>
                  <span className="font-mono text-slate-600">{plot.planting_date}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Tab 2: Cutting Events */}
      {activeTab === 'CUTTINGS' && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base font-bold text-slate-800">
              سجل إنتاج حشات البرسيم وتوريد البالات للمستودع
            </CardTitle>
            <span className="text-xs text-slate-500">
              فحص الرطوبة الإلزامي لمنع الاحتراق الذاتي والعفن
            </span>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead className="bg-slate-100 text-slate-700 font-bold border-b">
                  <tr>
                    <th className="p-3">رقم الحشة</th>
                    <th className="p-3">الحقل والمحور</th>
                    <th className="p-3">تاريخ الحش والكبس</th>
                    <th className="p-3">عدد البالات</th>
                    <th className="p-3">الإنتاج الكلي</th>
                    <th className="p-3">نسبة الرطوبة (Moisture)</th>
                    <th className="p-3">البروتين الخام (CP)</th>
                    <th className="p-3">مستودع التخزين</th>
                    <th className="p-3">الحالة</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {cuttings.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-bold text-slate-900">حشة #{c.cutting_number}</td>
                      <td className="p-3 font-semibold text-slate-800">{c.plot_code}</td>
                      <td className="p-3 font-mono text-slate-600">
                        {c.cutting_date} ➔ {c.baling_date}
                      </td>
                      <td className="p-3 font-mono font-bold text-slate-900">
                        {c.bales_count.toLocaleString()} بالة
                      </td>
                      <td className="p-3 font-mono font-extrabold text-emerald-800 text-sm">
                        {c.total_yield_tons} طن
                      </td>
                      <td className="p-3 font-mono">
                        <span
                          className={`px-2 py-0.5 rounded font-bold ${
                            c.moisture_pct <= 16
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {c.moisture_pct}% {c.moisture_pct <= 16 ? '✓ آمن' : '⚠️ رطب'}
                        </span>
                      </td>
                      <td className="p-3 font-mono font-bold text-sky-800">{c.crude_protein_pct}%</td>
                      <td className="p-3 text-slate-600">{c.destination_warehouse}</td>
                      <td className="p-3">
                        <Badge variant="success" className="text-[10px]">
                          مخزّن بالمستودع ✓
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
