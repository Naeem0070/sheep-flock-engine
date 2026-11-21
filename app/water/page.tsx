'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { WaterMeter, WaterLog } from '@/types/agronomy';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export default function WaterPage() {
  const [meters] = useState<WaterMeter[]>([
    {
      id: 'wm-01',
      farm_id: '11111111-1111-1111-1111-111111111111',
      meter_code: 'WELL-MAIN-01',
      location_name: 'بئر الارتوازي الرئيسي (عمق 250م)',
      meter_type: 'WELL_EXTRACTION',
      last_reading_m3: 45280.5,
      flow_rate_lpm: 450.0,
      tds_salinity_ppm: 1450.0,
      is_active: true,
    },
    {
      id: 'wm-02',
      farm_id: '11111111-1111-1111-1111-111111111111',
      meter_code: 'METER-BARN-A1',
      location_name: 'شبكة شرب عنبر الأمهات A1',
      meter_type: 'BARN_CONSUMPTION',
      last_reading_m3: 8420.0,
      flow_rate_lpm: 28.5,
      tds_salinity_ppm: 850.0, // Desalinated / Blended
      is_active: true,
    },
    {
      id: 'wm-03',
      farm_id: '11111111-1111-1111-1111-111111111111',
      meter_code: 'METER-BARN-F1',
      location_name: 'شبكة شرب عنبر التسمين F1',
      meter_type: 'BARN_CONSUMPTION',
      last_reading_m3: 11200.0,
      flow_rate_lpm: 32.0,
      tds_salinity_ppm: 900.0,
      is_active: true,
    },
    {
      id: 'wm-04',
      farm_id: '11111111-1111-1111-1111-111111111111',
      meter_code: 'METER-IRRIG-01',
      location_name: 'خط تغذية الرشاش المحوري للبرسيم',
      meter_type: 'IRRIGATION_FIELD',
      last_reading_m3: 78500.0,
      flow_rate_lpm: 1200.0,
      tds_salinity_ppm: 1450.0,
      is_active: true,
    },
  ]);

  const [waterLogs] = useState<WaterLog[]>([
    {
      id: 'wl-01',
      meter_id: 'wm-02',
      meter_code: 'METER-BARN-A1',
      farm_id: '11111111-1111-1111-1111-111111111111',
      log_date: '2026-11-20',
      reading_m3: 8420.0,
      daily_consumption_m3: 2.8,
      daily_liters_per_head: 9.0, // High because of late gestation / lactation
      tds_reading_ppm: 850.0,
      leak_detected: false,
    },
    {
      id: 'wl-02',
      meter_id: 'wm-03',
      meter_code: 'METER-BARN-F1',
      farm_id: '11111111-1111-1111-1111-111111111111',
      log_date: '2026-11-20',
      reading_m3: 11200.0,
      daily_consumption_m3: 1.12,
      daily_liters_per_head: 8.0,
      tds_reading_ppm: 900.0,
      leak_detected: false,
    },
  ]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            شبكات ومصادر المياه والمراقبة الهيدروليكية (Water Engineering)
          </h1>
          <p className="text-sm text-slate-500">
            متابعة معدلات الاستهلاك اليومي باللتر لكل رأس، فحص ملوحة المياه (TDS)، وكشف التسريبات
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/agronomy">
            <Button variant="outline" size="sm" className="text-xs">
              🌾 حقول الفصة وميزان الدريس
            </Button>
          </Link>
          <Button size="sm" className="text-xs bg-emerald-600 hover:bg-emerald-700 font-bold">
            + تسجيل قراءة عداد جديدة
          </Button>
        </div>
      </div>

      {/* Water Meters Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {meters.map((meter) => (
          <Card key={meter.id} className="border border-slate-200 shadow-sm text-right">
            <CardHeader className="p-4 pb-2 bg-slate-50 border-b flex flex-row items-center justify-between">
              <div>
                <span className="font-mono text-xs bg-slate-200 px-2 py-0.5 rounded font-bold text-slate-800">
                  {meter.meter_code}
                </span>
                <CardTitle className="text-xs font-bold text-slate-900 mt-1">
                  {meter.location_name}
                </CardTitle>
              </div>
              <Badge variant="success" className="text-[10px]">
                نشط ✓
              </Badge>
            </CardHeader>

            <CardContent className="p-4 space-y-2 text-xs">
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">القراءة التراكمية:</span>
                <strong className="font-mono text-slate-900 text-sm">
                  {meter.last_reading_m3.toLocaleString()} م³
                </strong>
              </div>

              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">معدل التدفق اللحظي:</span>
                <strong className="font-mono text-emerald-700">{meter.flow_rate_lpm} لتر/دقيقة</strong>
              </div>

              <div className="flex justify-between py-1">
                <span className="text-slate-500">ملوحة المياه (TDS):</span>
                <span
                  className={`font-mono font-bold px-1.5 py-0.5 rounded ${
                    meter.tds_salinity_ppm <= 1000
                      ? 'bg-emerald-100 text-emerald-800'
                      : meter.tds_salinity_ppm <= 2500
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-rose-100 text-rose-800'
                  }`}
                >
                  {meter.tds_salinity_ppm} PPM
                </span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Water Consumption Logs Table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-base font-bold text-slate-800">
            سجل الاستهلاك اليومي ومعدل الحصة لكل رأس (Liters / Head / Day)
          </CardTitle>
          <span className="text-xs text-slate-500">المعيار الفني الصيفي: 8 إلى 11 لتر/رأس</span>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead className="bg-slate-100 text-slate-700 font-bold border-b">
                <tr>
                  <th className="p-3">رمز العداد</th>
                  <th className="p-3">التاريخ</th>
                  <th className="p-3">القراءة الحالية (م³)</th>
                  <th className="p-3">الاستهلاك اليومي الكلي</th>
                  <th className="p-3">معدل استهلاك الرأس الواحد</th>
                  <th className="p-3">الملوحة المقاسة (TDS)</th>
                  <th className="p-3">كشف التسريب</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {waterLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50">
                    <td className="p-3 font-mono font-bold text-slate-900">{log.meter_code}</td>
                    <td className="p-3 font-mono text-slate-600">{log.log_date}</td>
                    <td className="p-3 font-mono text-slate-900">{log.reading_m3} م³</td>
                    <td className="p-3 font-mono font-extrabold text-indigo-700 text-sm">
                      {log.daily_consumption_m3} م³ ({Math.round(log.daily_consumption_m3 * 1000)} لتر)
                    </td>
                    <td className="p-3 font-mono font-bold text-emerald-800">
                      {log.daily_liters_per_head} لتر / رأس
                    </td>
                    <td className="p-3 font-mono text-slate-700">{log.tds_reading_ppm} PPM</td>
                    <td className="p-3">
                      <Badge variant="success" className="text-[10px]">
                        لا توجد تسريبات ✓
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
