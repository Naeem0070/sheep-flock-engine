'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { MedicationAdministration } from '@/types/veterinary';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export default function WithdrawalGuardPage() {
  const [activeLockouts, setActiveLockouts] = useState<MedicationAdministration[]>([
    {
      id: 'adm-01',
      farm_id: '11111111-1111-1111-1111-111111111111',
      animal_id: 'anim-quar-004',
      animal_tag: 'SA-RYN-Q-901',
      ticket_id: 'tick-01',
      medication_id: 'med-01',
      medication_name: 'أوكسي تتراسيكلين 20% طويل المفعول (Oxytetracycline LA)',
      dose_administered: '8 مل في العضل',
      administration_date: '2026-11-15 09:00',
      calculated_meat_withdrawal_end: '2026-12-06',
      calculated_milk_withdrawal_end: '2026-11-22',
      administered_by_name: 'د. خالد البيطار',
      is_active_lockout: true,
      days_remaining: 15,
      notes: 'علاج التهاب رئوي - حظر بيع وذبح قطعي حتى انتهاء التحريم.',
    },
    {
      id: 'adm-02',
      farm_id: '11111111-1111-1111-1111-111111111111',
      animal_id: 'anim-ewe-002',
      animal_tag: 'SA-RYN-00205',
      medication_id: 'med-02',
      medication_name: 'ألبندازول سائل 10% (Albendazole Oral)',
      dose_administered: '3 مل تجريع فموي',
      administration_date: '2026-11-18 11:30',
      calculated_meat_withdrawal_end: '2026-11-28',
      administered_by_name: 'د. خالد البيطار',
      is_active_lockout: true,
      days_remaining: 7,
      notes: 'مكافحة ديدان أسطوانية - حظر ذبح لمدة 10 أيام.',
    },
  ]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <span>حارس فترة التحريم الدوائي الإلزامي</span>
            <span className="text-xs bg-rose-600 text-white px-2.5 py-0.5 rounded-full font-bold">
              RLS Hard Lock
            </span>
          </h1>
          <p className="text-sm text-slate-500">
            القفل البرمجي المشفر لمنع بيع أو ذبح أي رأس يحمل متبقيات دوائية لحماية صحة المستهلك وسلامة الغذاء
          </p>
        </div>
        <Link href="/veterinary">
          <Button variant="outline" size="sm" className="text-xs">
            ← العودة للعيادة البيطرية
          </Button>
        </Link>
      </div>

      {/* Safety Compliance Alert */}
      <div className="p-4 bg-rose-50 border-2 border-rose-500 rounded-2xl text-rose-950 flex flex-col md:flex-row items-start justify-between gap-4 shadow-sm">
        <div className="flex items-start gap-3">
          <span className="text-3xl">🚫</span>
          <div className="text-xs leading-relaxed">
            <h3 className="text-base font-extrabold text-rose-900">
              قفل الأمان الحيوي والامتثال الصارم لمعايير هيئة الغذاء والدواء:
            </h3>
            <p className="mt-1 text-rose-800">
              جميع الرؤوس المدرجة في هذه القائمة مقفلة آلياً عبر سياسات <strong>Row Level Security (RLS)</strong>{' '}
              وقيود قاعدة البيانات في Supabase. لا يمكن لأي مستخدم (بما في ذلك موظف المبيعات أو المسلخ)
              إصدار أمر بيع أو تصريح ذبح أو إذن خروج شاحنة طالما أن تاريخ التحريم لم ينتهِ بعد.
            </p>
          </div>
        </div>

        <Badge variant="destructive" className="text-xs font-mono px-3 py-1 shrink-0">
          {activeLockouts.length} رؤوس مقفلة حالياً
        </Badge>
      </div>

      {/* Active Lockouts Table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-base font-bold text-slate-800">
            سجل الرؤوس الخاضعة للتحريم الدوائي والعد التنازلي
          </CardTitle>
          <span className="text-xs text-slate-500">
            تحديث تلقائي لموعد فك القفل البرمجي
          </span>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead className="bg-slate-100 text-slate-700 font-bold border-b">
                <tr>
                  <th className="p-3">رقم القرط</th>
                  <th className="p-3">الدواء والمادة الفعالة</th>
                  <th className="p-3">الجرعة</th>
                  <th className="p-3">تاريخ الإعطاء</th>
                  <th className="p-3">تاريخ نهاية التحريم</th>
                  <th className="p-3">المدة المتبقية</th>
                  <th className="p-3">حالة القفل</th>
                  <th className="p-3">المشرف البيطري</th>
                  <th className="p-3 text-center">الإجراء</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {activeLockouts.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/80 bg-rose-50/20">
                    <td className="p-3 font-mono font-bold text-slate-900">
                      <Link
                        href={`/flock/${item.animal_id}`}
                        className="text-emerald-700 hover:underline flex items-center gap-1"
                      >
                        🏷️ {item.animal_tag}
                      </Link>
                    </td>

                    <td className="p-3 font-extrabold text-slate-900 max-w-xs">
                      {item.medication_name}
                    </td>

                    <td className="p-3 font-mono text-slate-700">{item.dose_administered}</td>
                    <td className="p-3 font-mono text-slate-500">{item.administration_date}</td>

                    <td className="p-3 font-mono font-extrabold text-rose-800 text-sm">
                      {item.calculated_meat_withdrawal_end}
                    </td>

                    <td className="p-3 font-mono">
                      <span className="bg-rose-100 text-rose-900 px-2.5 py-1 rounded-md font-extrabold text-xs">
                        ⏳ {item.days_remaining} يوماً متبقية
                      </span>
                    </td>

                    <td className="p-3">
                      <Badge variant="destructive" className="text-[10px]">
                        ممنوع البيع والذبح 🔒
                      </Badge>
                    </td>

                    <td className="p-3 text-slate-700">{item.administered_by_name}</td>

                    <td className="p-3 text-center">
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={item.days_remaining > 0}
                        className="text-[10px] h-7 disabled:opacity-40"
                      >
                        {item.days_remaining > 0 ? 'مقفل آلياً' : 'فك القفل واعتماد السلامة'}
                      </Button>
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
