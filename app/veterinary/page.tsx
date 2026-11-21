'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { mockAnimals } from '@/lib/mock-data';
import { HealthTicket, Medication, FamachaRecord } from '@/types/veterinary';
import {
  FAMACHA_GUIDELINES,
  evaluateFamachaAndFEC,
} from '@/lib/algorithms/famacha-engine';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export default function VeterinaryPage() {
  const [activeTab, setActiveTab] = useState<'TICKETS' | 'FAMACHA' | 'MEDS'>('TICKETS');

  const [tickets, setTickets] = useState<HealthTicket[]>([]);
  const [famachaRecords, setFamachaRecords] = useState<FamachaRecord[]>([]);

  const [medications] = useState<Medication[]>([
    {
      id: 'med-01',
      code: 'MED-OXY-20',
      name_ar: 'أوكسي تتراسيكلين طويل المفعول 20% (Oxytetracycline LA)',
      active_ingredient: 'Oxytetracycline 200mg/ml',
      category: 'ANTIBIOTIC',
      withdrawal_meat_days: 21,
      withdrawal_milk_days: 7,
      administration_route: 'IM',
      standard_dosage: '1 مل / 10 كغ من وزن الجسم في العضل العميق',
      notes: 'فترة تحريم صارمة للحوم (21 يوماً)',
    },
    {
      id: 'med-02',
      code: 'MED-ALB-10',
      name_ar: 'ألبندازول سائل تجريع 10% (Albendazole Oral)',
      active_ingredient: 'Albendazole 100mg/ml',
      category: 'ANTHELMINTIC_DEWORMER',
      withdrawal_meat_days: 10,
      withdrawal_milk_days: 4,
      administration_route: 'ORAL',
      standard_dosage: '1 مل / 20 كغ عبر الفم',
      notes: 'طارد ديدان كبدية ورئوية وأسطوانية',
    },
    {
      id: 'med-03',
      code: 'MED-CLOSTRID-10',
      name_ar: 'لقاح الكلوستريديا العشاري (Covexin 10)',
      active_ingredient: 'Clostridial Toxoids & Antigens',
      category: 'VACCINE',
      withdrawal_meat_days: 0,
      withdrawal_milk_days: 0,
      administration_route: 'SC',
      standard_dosage: '2 مل تحت الجلد في الرقبة',
      notes: 'تحصين سيادي دوري كل 6 أشهر',
    },
  ]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            العيادة البيطرية ومكافحة الطفيليات (Veterinary Clinic)
          </h1>
          <p className="text-sm text-slate-500">
            متابعة الحالات المرضية، فحص فقر الدم ببروتوكول فاماشا، وإدارة حارس فترة التحريم الدوائي
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/veterinary/withdrawal-guard">
            <Button className="text-xs bg-rose-600 hover:bg-rose-700 font-bold">
              🚫 حارس التحريم الدوائي المقفل (Withdrawal Guard)
            </Button>
          </Link>
          <Button variant="outline" size="sm" className="text-xs">
            + فتح تذكرة علاج جديدة
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 gap-2 text-sm font-semibold">
        <button
          onClick={() => setActiveTab('TICKETS')}
          className={`pb-3 px-4 border-b-2 transition-colors ${
            activeTab === 'TICKETS'
              ? 'border-emerald-600 text-emerald-700 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          الحالات المرضية النشطة والتذاكر
        </button>

        <button
          onClick={() => setActiveTab('FAMACHA')}
          className={`pb-3 px-4 border-b-2 transition-colors ${
            activeTab === 'FAMACHA'
              ? 'border-emerald-600 text-emerald-700 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          دليل فاماشا وفحص بيوض الديدان (FAMACHA / FEC)
        </button>

        <button
          onClick={() => setActiveTab('MEDS')}
          className={`pb-3 px-4 border-b-2 transition-colors ${
            activeTab === 'MEDS'
              ? 'border-emerald-600 text-emerald-700 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          دليل الأدوية وفترات التحريم المعتمدة
        </button>
      </div>

      {/* Tab 1: Health Tickets */}
      {activeTab === 'TICKETS' && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base font-bold text-slate-800">
              سجل تذاكر العلاج السريري بالمزرعة
            </CardTitle>
            <span className="text-xs text-slate-500">متابعة الحرارة والأعراض والعزل</span>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead className="bg-slate-100 text-slate-700 font-bold border-b">
                  <tr>
                    <th className="p-3">رقم القرط</th>
                    <th className="p-3">الحالة التشغيلية</th>
                    <th className="p-3">الأعراض المرصودة</th>
                    <th className="p-3">التشخيص الطبي</th>
                    <th className="p-3">الحرارة</th>
                    <th className="p-3">حظيرة العزل</th>
                    <th className="p-3">الطبيب المعالج</th>
                    <th className="p-3">تاريخ الفتح</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {tickets.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="p-8 text-center text-slate-400">
                        لا توجد تذاكر أو بلاغات بيطرية مسجلة حالياً
                      </td>
                    </tr>
                  ) : (
                    tickets.map((t) => (
                    <tr key={t.id} className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-bold text-slate-900">
                        <Link href={`/flock/${t.animal_id}`} className="text-emerald-700 hover:underline">
                          🏷️ {t.animal_tag}
                        </Link>
                      </td>
                      <td className="p-3">
                        <Badge
                          variant={
                            t.status === 'IN_TREATMENT'
                              ? 'warning'
                              : t.status === 'RESOLVED'
                              ? 'success'
                              : 'destructive'
                          }
                          className="text-[10px]"
                        >
                          {t.status === 'IN_TREATMENT' ? 'تحت العلاج والتحريم 💊' : 'شُفي ومغلق ✓'}
                        </Badge>
                      </td>
                      <td className="p-3 text-slate-700 max-w-xs">{t.symptoms_observed}</td>
                      <td className="p-3 font-semibold text-slate-900">{t.clinical_diagnosis || '—'}</td>
                      <td className="p-3 font-mono font-bold text-slate-800">
                        {t.temperature_celsius ? `${t.temperature_celsius} °C` : '—'}
                      </td>
                      <td className="p-3 font-mono text-slate-600">{t.isolation_pen_code || '—'}</td>
                      <td className="p-3 text-slate-700">{t.attending_vet_name}</td>
                      <td className="p-3 font-mono text-slate-500">{t.created_at}</td>
                    </tr>
                  )))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tab 2: FAMACHA & Parasite Control */}
      {activeTab === 'FAMACHA' && (
        <div className="space-y-6">
          {/* Visual FAMACHA Color Chart */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-bold text-slate-800">
                مقياس فاماشا المرجعي لألوان الغشاء المخاطي للعين (FAMACHA Eye Color Guide)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                {FAMACHA_GUIDELINES.map((guide) => (
                  <div
                    key={guide.score}
                    className="p-3 rounded-xl border border-slate-200 text-center space-y-2 shadow-sm"
                  >
                    <div
                      className="w-full h-12 rounded-lg border shadow-inner flex items-center justify-center font-bold text-white text-sm"
                      style={{
                        backgroundColor: guide.color_code,
                        color: guide.score >= 4 ? '#0f172a' : '#ffffff',
                      }}
                    >
                      درجة {guide.score}
                    </div>

                    <div className="font-bold text-xs text-slate-900">{guide.color_name_ar}</div>
                    <div className="text-[10px] text-slate-500 font-mono">
                      الهيماتوكريت: {guide.hematocrit_pct}
                    </div>
                    <div className="text-[10px] text-slate-600 leading-tight">
                      {guide.clinical_status_ar}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* FAMACHA Examination Table */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-bold text-slate-800">
                سجل الفحوصات الدورية لفقر الدم وعد بيوض الديدان (FEC McMaster)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-right text-xs">
                  <thead className="bg-slate-100 text-slate-700 font-bold border-b">
                    <tr>
                      <th className="p-3">رقم القرط</th>
                      <th className="p-3">درجة الفاماشا</th>
                      <th className="p-3">لون الملتحمة</th>
                      <th className="p-3">فحص بيوض الديدان (FEC)</th>
                      <th className="p-3">الإجراء العلاجي المتخذ</th>
                      <th className="p-3">مضاد الطفيليات المعطى</th>
                      <th className="p-3">الفاحص</th>
                      <th className="p-3">تاريخ الفحص</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {famachaRecords.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="p-8 text-center text-slate-400">
                          لا توجد سجلات فحص فاماشا (FAMACHA) مسجلة حالياً
                        </td>
                      </tr>
                    ) : (
                      famachaRecords.map((r) => (
                      <tr key={r.id} className="hover:bg-slate-50">
                        <td className="p-3 font-mono font-bold text-slate-900">
                          <Link href={`/flock/${r.animal_id}`} className="text-emerald-700 hover:underline">
                            🏷️ {r.animal_tag}
                          </Link>
                        </td>
                        <td className="p-3 font-mono font-black text-sm">
                          <span
                            className={`px-2 py-0.5 rounded ${
                              r.famacha_score <= 2
                                ? 'bg-emerald-100 text-emerald-800'
                                : r.famacha_score === 3
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-rose-100 text-rose-800'
                            }`}
                          >
                            درجة {r.famacha_score}
                          </span>
                        </td>
                        <td className="p-3 font-medium text-slate-800">{r.mucosa_color_label}</td>
                        <td className="p-3 font-mono font-bold text-slate-900">
                          {r.fec_epg_count ? `${r.fec_epg_count} EPG` : '—'}
                        </td>
                        <td className="p-3">
                          <Badge
                            variant={
                              r.treatment_action === 'NO_TREATMENT_HEALTHY'
                                ? 'success'
                                : 'warning'
                            }
                            className="text-[10px]"
                          >
                            {r.treatment_action === 'NO_TREATMENT_HEALTHY'
                              ? 'سليم دون تجريع ✓'
                              : 'تجريع انتقائي TST 💊'}
                          </Badge>
                        </td>
                        <td className="p-3 font-semibold text-slate-800">
                          {r.dewormer_administered || '—'}
                        </td>
                        <td className="p-3 text-slate-700">{r.examiner_name}</td>
                        <td className="p-3 font-mono text-slate-500">{r.examination_date}</td>
                      </tr>
                    )))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Tab 3: Medications Formulary */}
      {activeTab === 'MEDS' && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-bold text-slate-800">
              دليل الأدوية البيطرية وقواعد فترات التحريم القانونية
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead className="bg-slate-100 text-slate-700 font-bold border-b">
                  <tr>
                    <th className="p-3">كود الدواء</th>
                    <th className="p-3">اسم المستحضر البيطري</th>
                    <th className="p-3">المادة الفعالة</th>
                    <th className="p-3">التصنيف</th>
                    <th className="p-3">تحريم اللحوم</th>
                    <th className="p-3">تحريم الحليب</th>
                    <th className="p-3">طريقة الحقن</th>
                    <th className="p-3">الجرعة القياسية</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {medications.map((m) => (
                    <tr key={m.id} className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-bold text-slate-900">{m.code}</td>
                      <td className="p-3 font-extrabold text-slate-900">{m.name_ar}</td>
                      <td className="p-3 text-slate-600 font-mono text-[11px]">{m.active_ingredient}</td>
                      <td className="p-3">
                        <Badge variant="outline" className="text-[10px]">
                          {m.category}
                        </Badge>
                      </td>
                      <td className="p-3 font-mono font-extrabold text-rose-700 text-sm">
                        {m.withdrawal_meat_days > 0 ? `${m.withdrawal_meat_days} يوماً 🚫` : '0 يوم ✓'}
                      </td>
                      <td className="p-3 font-mono text-slate-700">
                        {m.withdrawal_milk_days > 0 ? `${m.withdrawal_milk_days} يوماً` : '0 يوم'}
                      </td>
                      <td className="p-3 font-mono text-slate-800">{m.administration_route}</td>
                      <td className="p-3 text-slate-600">{m.standard_dosage}</td>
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
