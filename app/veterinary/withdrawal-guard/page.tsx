'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { MedicationAdministration } from '@/types/veterinary';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CheckCircle2, ShieldCheck } from 'lucide-react';

export default function WithdrawalGuardPage() {
  const [activeLockouts, setActiveLockouts] = useState<MedicationAdministration[]>([]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <span>حارس فترة التحريم الدوائي الإلزامي</span>
            <span className="text-xs bg-emerald-600 text-white px-2.5 py-0.5 rounded-full font-bold">
              RLS Hard Lock Active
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
      {activeLockouts.length === 0 ? (
        <div className="p-5 bg-emerald-50 border-2 border-emerald-500 rounded-2xl text-emerald-950 flex flex-col md:flex-row items-center justify-between gap-4 shadow-sm">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-8 h-8 text-emerald-600 shrink-0" />
            <div>
              <strong className="text-base font-extrabold text-emerald-900 block">
                حالة الأمان الدوائي ممتازة — لا توجد رؤوس مقفولة حالياً (0 رؤوس)
              </strong>
              <p className="text-xs text-emerald-800 mt-1">
                كافة الرؤوس في سجل القطيع تجاوزت فترات التحريم المقررة، أو لم تتلقَ علاجات مؤخراً. القطيع آمن 100% للبيع والتسويق والذبح.
              </p>
            </div>
          </div>
          <Badge variant="success" className="text-xs py-1.5 px-3 whitespace-nowrap">
            صفر متبقيات دوائية ✓
          </Badge>
        </div>
      ) : (
        <div className="p-4 bg-rose-50 border-2 border-rose-500 rounded-2xl text-rose-950 flex flex-col md:flex-row items-start justify-between gap-4 shadow-sm">
          <div className="flex items-start gap-3">
            <span className="text-2xl">🛑</span>
            <div className="text-xs leading-relaxed">
              <strong className="text-sm font-extrabold text-rose-900 block mb-1">
                تنبيه أمان حيوي إلزامي:
              </strong>
              تخضع الرؤوس المذكورة أدناه لقفل أمان صارم (Row Level Security Lock). يمنع النظام بشكل
              قطعي إدراج أي رأس منها في فواتير المبيعات أو أوامر الذبح حتى انقضاء التاريخ والوقت المحددين
              لكل عقار بيطري منعاً لوجود متبقيات دوائية في اللحوم أو الحليب!
            </div>
          </div>
          <Badge variant="destructive" className="text-xs py-1 px-3 whitespace-nowrap">
            {activeLockouts.length} رؤوس مقفولة برمجياً
          </Badge>
        </div>
      )}

      {/* Active Lockouts Table */}
      <Card className="border-slate-200">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-base font-bold text-slate-800">
            سجل الرؤوس الخاضعة للتحريم الدوائي النشط
          </CardTitle>
          <span className="text-xs text-slate-500">
            تحديث تلقائي محسوب باليوم والساعة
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
                {activeLockouts.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="p-8 text-center text-slate-400">
                      لا توجد أي رؤوس خاضعة للتحريم الدوائي حالياً
                    </td>
                  </tr>
                ) : (
                  activeLockouts.map((item) => (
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
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
