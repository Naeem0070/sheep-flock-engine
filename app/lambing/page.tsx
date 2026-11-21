'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { mockAnimals } from '@/lib/mock-data';
import {
  UltrasoundScan,
  LambingEvent,
  ColostrumBottle,
  evaluateColostrumBrix,
} from '@/types/lambing';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export default function LambingAndColostrumPage() {
  const [activeTab, setActiveTab] = useState<'SCANS' | 'LAMBING' | 'COLOSTRUM'>('SCANS');

  const [scans, setScans] = useState<UltrasoundScan[]>([]);
  const [lambingEvents, setLambingEvents] = useState<LambingEvent[]>([]);
  const [colostrumInventory, setColostrumInventory] = useState<ColostrumBottle[]>([]);

  const totalBankedVolume = colostrumInventory
    .filter((c) => c.status === 'AVAILABLE')
    .reduce((acc, c) => acc + c.volume_ml, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            مركز الولادات، السونار، وبنك اللبأ المجمد (Lambing & Colostrum Hub)
          </h1>
          <p className="text-sm text-slate-500">
            فرز الأمهات بالسونار (توائم / مفرد / حائل)، تسجيل الولادات، وضمان المناعة السلبية للمواليد
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/breeding">
            <Button variant="outline" size="sm" className="text-xs">
              ← مواسم التلقيح
            </Button>
          </Link>
          <Button size="sm" className="text-xs bg-emerald-600 hover:bg-emerald-700 font-bold">
            + تسجيل واقعة ولادة حية 🍼
          </Button>
        </div>
      </div>

      {/* Summary Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-right">
            <div className="text-xs text-slate-500 font-medium">الأمهات المؤكدة حوامل</div>
            <div className="text-2xl font-extrabold text-emerald-700 mt-1 font-mono">
              {scans.filter((s) => s.scan_result !== 'BARREN_OPEN').length}
            </div>
            <div className="text-[11px] text-emerald-600 mt-0.5">جاهزة لعنابر ما قبل الولادة</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 text-right">
            <div className="text-xs text-slate-500 font-medium">معدل التوائم بالسونار</div>
            <div className="text-2xl font-extrabold text-sky-700 mt-1 font-mono">
              {Math.round(
                (scans.filter((s) => s.scan_result === 'PREGNANT_TWINS').length /
                  Math.max(1, scans.filter((s) => s.scan_result !== 'BARREN_OPEN').length)) *
                  100
              )}%
            </div>
            <div className="text-[11px] text-sky-600 mt-0.5">يتطلب تغذية أواخر حمل مكثفة</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 text-right">
            <div className="text-xs text-slate-500 font-medium">النعاج الحائل (غير ملقحة)</div>
            <div className="text-2xl font-extrabold text-amber-600 mt-1 font-mono">
              {scans.filter((s) => s.scan_result === 'BARREN_OPEN').length}
            </div>
            <div className="text-[11px] text-amber-500 mt-0.5">فرز فوري خارج عنبر التسمين</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 text-right">
            <div className="text-xs text-slate-500 font-medium">رصيد بنك اللبأ المجمد</div>
            <div className="text-2xl font-extrabold text-indigo-700 mt-1 font-mono">
              {totalBankedVolume} مل
            </div>
            <div className="text-[11px] text-indigo-600 mt-0.5">مخزون مناعي لطوارئ الولادات</div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 gap-2 text-sm font-semibold">
        <button
          onClick={() => setActiveTab('SCANS')}
          className={`pb-3 px-4 border-b-2 transition-colors ${
            activeTab === 'SCANS'
              ? 'border-emerald-600 text-emerald-700 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          فحوصات السونار وفرز النعاج
        </button>

        <button
          onClick={() => setActiveTab('LAMBING')}
          className={`pb-3 px-4 border-b-2 transition-colors ${
            activeTab === 'LAMBING'
              ? 'border-emerald-600 text-emerald-700 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          سجل الولادات الحديثة
        </button>

        <button
          onClick={() => setActiveTab('COLOSTRUM')}
          className={`pb-3 px-4 border-b-2 transition-colors ${
            activeTab === 'COLOSTRUM'
              ? 'border-emerald-600 text-emerald-700 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          بنك اللبأ المجمد وجودة الـ Brix
        </button>
      </div>

      {/* Tab 1: Ultrasound Scans */}
      {activeTab === 'SCANS' && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base font-bold text-slate-800">
              سجل تشخيص الحمل بالموجات فوق الصوتية (Ultrasound Pregnancy Diagnosis)
            </CardTitle>
            <span className="text-xs text-slate-500">
              دقة تشخيص الحمل بين اليوم 45 و 60 بعد التلقيح
            </span>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead className="bg-slate-100 text-slate-700 font-bold border-b">
                  <tr>
                    <th className="p-3">رقم القرط</th>
                    <th className="p-3">اسم النعجة</th>
                    <th className="p-3">نتيجة السونار</th>
                    <th className="p-3">عدد الأجنة</th>
                    <th className="p-3">العمر التقديري</th>
                    <th className="p-3">الولادة المتوقعة</th>
                    <th className="p-3">الطبيب الفاحص</th>
                    <th className="p-3">ملاحظات والتوجيه</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {scans.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="p-8 text-center text-slate-400">
                        لا توجد فحوصات سونار مسجلة حالياً
                      </td>
                    </tr>
                  ) : (
                    scans.map((scan) => (
                    <tr key={scan.id} className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-bold text-slate-900">
                        <Link href={`/flock/${scan.ewe_id}`} className="text-emerald-700 hover:underline">
                          🏷️ {scan.ewe_tag}
                        </Link>
                      </td>
                      <td className="p-3 font-medium text-slate-800">{scan.ewe_name}</td>
                      <td className="p-3">
                        <Badge
                          variant={
                            scan.scan_result === 'BARREN_OPEN'
                              ? 'destructive'
                              : scan.scan_result === 'PREGNANT_TWINS'
                              ? 'success'
                              : 'secondary'
                          }
                          className="text-[10px]"
                        >
                          {scan.scan_result === 'PREGNANT_TWINS'
                            ? 'توأم ثنائي 👯'
                            : scan.scan_result === 'PREGNANT_SINGLE'
                            ? 'حمل فردي 🐑'
                            : 'حائل غير ملقحة ⚠️'}
                        </Badge>
                      </td>
                      <td className="p-3 font-mono font-bold text-slate-900">{scan.fetus_count}</td>
                      <td className="p-3 font-mono text-slate-600">
                        {scan.gestation_days_estimated ? `${scan.gestation_days_estimated} يوم` : '—'}
                      </td>
                      <td className="p-3 font-mono font-bold text-emerald-800">
                        {scan.expected_lambing_date || '—'}
                      </td>
                      <td className="p-3 text-slate-700">{scan.scan_operator}</td>
                      <td className="p-3 text-slate-600 max-w-xs">{scan.notes}</td>
                    </tr>
                  )))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tab 2: Lambing Events */}
      {activeTab === 'LAMBING' && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base font-bold text-slate-800">
              سجل الولادات الحية وتفاصيل المواليد
            </CardTitle>
            <span className="text-xs text-slate-500">توثيق مباشر للأحياء وجودة اللبأ</span>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead className="bg-slate-100 text-slate-700 font-bold border-b">
                  <tr>
                    <th className="p-3">الأم الوالدة</th>
                    <th className="p-3">وقت الولادة</th>
                    <th className="p-3">نوع الولادة</th>
                    <th className="p-3">الأحياء / الأموات</th>
                    <th className="p-3">مقياس بريكس للّبأ (Brix)</th>
                    <th className="p-3">كمية اللبأ المجمّدة</th>
                    <th className="p-3">القائم بالولادة</th>
                    <th className="p-3">ملاحظات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {lambingEvents.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="p-8 text-center text-slate-400">
                        لا توجد ولادات مسجلة حالياً
                      </td>
                    </tr>
                  ) : (
                    lambingEvents.map((ev) => {
                    const colEval = ev.colostrum_brix_pct
                      ? evaluateColostrumBrix(ev.colostrum_brix_pct)
                      : null;

                    return (
                      <tr key={ev.id} className="hover:bg-slate-50">
                        <td className="p-3 font-mono font-bold text-slate-900">
                          🏷️ {ev.ewe_tag} ({ev.ewe_name})
                        </td>
                        <td className="p-3 font-mono text-slate-600">{ev.event_timestamp}</td>
                        <td className="p-3">
                          <Badge variant="outline" className="text-[10px]">
                            {ev.delivery_type === 'NATURAL' ? 'طبيعية بدون تدخل' : 'عسر ولادة متعسر'}
                          </Badge>
                        </td>
                        <td className="p-3 font-mono">
                          <strong className="text-emerald-700 text-sm">{ev.born_alive_count} حي</strong>
                          {ev.born_dead_count > 0 && (
                            <span className="text-rose-600 mr-1">/ {ev.born_dead_count} نافق</span>
                          )}
                        </td>
                        <td className="p-3">
                          {colEval ? (
                            <div className="flex items-center gap-1 font-mono">
                              <span className="font-extrabold text-sm text-emerald-800">
                                {ev.colostrum_brix_pct}%
                              </span>
                              <Badge variant="success" className="text-[9px]">
                                {colEval.label_ar}
                              </Badge>
                            </div>
                          ) : (
                            '—'
                          )}
                        </td>
                        <td className="p-3 font-mono text-slate-900 font-bold">
                          {ev.colostrum_banked_ml ? `${ev.colostrum_banked_ml} مل` : '0'}
                        </td>
                        <td className="p-3 text-slate-700">{ev.attending_herdsman}</td>
                        <td className="p-3 text-slate-600">{ev.notes}</td>
                      </tr>
                    );
                  }))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tab 3: Colostrum Bank */}
      {activeTab === 'COLOSTRUM' && (
        <div className="space-y-4">
          {/* Defrosting Safety Warning */}
          <div className="p-4 bg-amber-50 border-2 border-amber-400 rounded-xl text-amber-950 flex items-start gap-3">
            <span className="text-2xl">⚠️</span>
            <div className="text-xs leading-relaxed">
              <strong className="text-sm font-extrabold text-amber-900 block mb-1">
                بروتوكول السلامة الحيوية لإذابة اللبأ المجمد (Defrosting Safe Guidelines):
              </strong>
              يجب إذابة عبوات اللبأ في **حمام مائي دافئ بدرجة حرارة لا تتجاوز 45 - 50 درجة مئوية**.
              <strong className="text-rose-700 underline mr-1">
                يُحظر تماماً استخدام أفران الميكروويف أو الماء المغلي
              </strong>
              ، حيث تؤدي الحرارة العالية إلى تمسخ وتدمير الأجسام المضادة المناعية (Immunoglobulins IgG)
              وحرمان المولود من المناعة الفطرية المكتسبة!
            </div>
          </div>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-base font-bold text-slate-800">
                مخزون بنك اللبأ المتوفر بحسب درجات البريكس
              </CardTitle>
              <Badge variant="success" className="text-xs">
                إجمالي الرصيد: {totalBankedVolume} مل
              </Badge>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-right text-xs">
                  <thead className="bg-slate-100 text-slate-700 font-bold border-b">
                    <tr>
                      <th className="p-3">كود العبوة</th>
                      <th className="p-3">النعجة المتبرعة</th>
                      <th className="p-3">الحجم المتوفر</th>
                      <th className="p-3">مقياس بريكس (Brix)</th>
                      <th className="p-3">تركيز الـ IgG المقدر</th>
                      <th className="p-3">وحدة التجميد</th>
                      <th className="p-3">تاريخ الجمع</th>
                      <th className="p-3">صالح حتى</th>
                      <th className="p-3">الحالة</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {colostrumInventory.length === 0 ? (
                      <tr>
                        <td colSpan={9} className="p-8 text-center text-slate-400">
                          لا توجد عبوات لبأ مجمدة مسجلة حالياً بالبنك
                        </td>
                      </tr>
                    ) : (
                      colostrumInventory.map((item) => {
                      const evalBrix = evaluateColostrumBrix(item.brix_pct);

                      return (
                        <tr key={item.id} className="hover:bg-slate-50">
                          <td className="p-3 font-mono font-bold text-slate-900">{item.bottle_code}</td>
                          <td className="p-3 font-mono text-slate-700">🏷️ {item.donor_ewe_tag}</td>
                          <td className="p-3 font-mono font-bold text-indigo-700">{item.volume_ml} مل</td>
                          <td className="p-3 font-mono font-extrabold text-sm text-slate-900">
                            {item.brix_pct}%
                          </td>
                          <td className="p-3 font-mono text-slate-700">
                            ~ {evalBrix.approx_igg_mg_ml} ملغ/مل
                          </td>
                          <td className="p-3 text-slate-600">{item.freezer_unit}</td>
                          <td className="p-3 font-mono text-slate-500">{item.collection_date}</td>
                          <td className="p-3 font-mono text-slate-500">{item.expiry_date}</td>
                          <td className="p-3">
                            <Badge variant="success" className="text-[10px]">
                              جاهز للاستخدام ✓
                            </Badge>
                          </td>
                        </tr>
                      );
                    }))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
