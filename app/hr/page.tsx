'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Employee, MachineryAsset, BiosecurityVisitorLog } from '@/types/operations';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export default function HRAndOperationsPage() {
  const [activeTab, setActiveTab] = useState<'EMPLOYEES' | 'MACHINERY' | 'BIOSECURITY'>('EMPLOYEES');

  const [employees] = useState<Employee[]>([
    {
      id: 'emp-01',
      farm_id: '11111111-1111-1111-1111-111111111111',
      code: 'EMP-01',
      full_name: 'د. خالد البيطار',
      job_title: 'VETERINARIAN',
      nationality: 'SY',
      iqama_national_id: '2456789123',
      iqama_expiry_date: '2027-08-15',
      health_card_expiry_date: '2027-05-10',
      phone: '0551122334',
      monthly_salary_sar: 8500,
      is_active: true,
      days_until_iqama_expiry: 265,
      days_until_health_card_expiry: 170,
    },
    {
      id: 'emp-02',
      farm_id: '11111111-1111-1111-1111-111111111111',
      code: 'EMP-02',
      full_name: 'أحمد الراعي',
      job_title: 'FEEDLOT_SUPERVISOR',
      nationality: 'SD',
      iqama_national_id: '2412345678',
      iqama_expiry_date: '2026-12-10', // Expiring soon warning!
      health_card_expiry_date: '2027-01-20',
      phone: '0559988776',
      monthly_salary_sar: 3500,
      is_active: true,
      days_until_iqama_expiry: 19,
      days_until_health_card_expiry: 60,
    },
  ]);

  const [machinery] = useState<MachineryAsset[]>([
    {
      id: 'mac-01',
      farm_id: '11111111-1111-1111-1111-111111111111',
      code: 'EQ-TRACTOR-01',
      name_ar: 'جرار جون دير 6120M الزراعي',
      machine_type: 'TRACTOR',
      brand_model: 'John Deere 6120M (120 HP)',
      operating_hours: 1420.5,
      maintenance_interval_hours: 250,
      last_maintenance_hours: 1250.0,
      status: 'OPERATIONAL',
      hours_until_next_service: 79.5,
    },
    {
      id: 'mac-02',
      farm_id: '11111111-1111-1111-1111-111111111111',
      code: 'EQ-MIXER-01',
      name_ar: 'مقطورة خلط الأعلاف الرأسية TMR (12 م³)',
      machine_type: 'FEED_MIXER_WAGON',
      brand_model: 'Faresin Twinner 1200',
      operating_hours: 980.0,
      maintenance_interval_hours: 200,
      last_maintenance_hours: 800.0,
      status: 'OPERATIONAL',
      hours_until_next_service: 20.0, // Service soon!
    },
  ]);

  const [biosecurityLogs] = useState<BiosecurityVisitorLog[]>([
    {
      id: 'bio-01',
      farm_id: '11111111-1111-1111-1111-111111111111',
      visit_timestamp: '2026-11-21 08:30',
      visitor_name: 'شاحنة توريد شعير (السائق محمد حسن)',
      visitor_company: 'شركة الصوامع الوطنية',
      vehicle_plate: 'أ ب ج 1234',
      visit_purpose: 'تفريغ 25 طن شعير في صومعة الأعلاف المركزية',
      tire_bath_disinfection: true,
      protective_boot_covers: true,
    },
    {
      id: 'bio-02',
      farm_id: '11111111-1111-1111-1111-111111111111',
      visit_timestamp: '2026-11-20 10:15',
      visitor_name: 'د. عبدالله الشمري',
      visitor_company: 'وزارة البيئة والمياه والزراعة (MEWA)',
      vehicle_plate: 'ح ك ل 9876',
      visit_purpose: 'جولة تفتيشية دورية على الأمن الحيوي والتحصينات',
      tire_bath_disinfection: true,
      protective_boot_covers: true,
    },
  ]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            الموارد البشرية، صيانة الآلات، والأمان الحيوي (Operations & HR)
          </h1>
          <p className="text-sm text-slate-500">
            متابعة إقامات وكروت الصحة للرعاة، ساعات تشغيل وصيانة المعدات، وسجل تعقيم الزوار عند البوابة
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" className="text-xs bg-emerald-600 hover:bg-emerald-700 font-bold">
            + تسجيل حركة دخول عند بوابة التعقيم 🛡️
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 gap-2 text-sm font-semibold">
        <button
          onClick={() => setActiveTab('EMPLOYEES')}
          className={`pb-3 px-4 border-b-2 transition-colors ${
            activeTab === 'EMPLOYEES'
              ? 'border-emerald-600 text-emerald-700 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          الموظفون والكوادر الميدانية ({employees.length})
        </button>

        <button
          onClick={() => setActiveTab('MACHINERY')}
          className={`pb-3 px-4 border-b-2 transition-colors ${
            activeTab === 'MACHINERY'
              ? 'border-emerald-600 text-emerald-700 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          أسطول الآلات والمعدات الزراعية ({machinery.length})
        </button>

        <button
          onClick={() => setActiveTab('BIOSECURITY')}
          className={`pb-3 px-4 border-b-2 transition-colors ${
            activeTab === 'BIOSECURITY'
              ? 'border-emerald-600 text-emerald-700 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          سجل الأمان الحيوي وتطهير البوابات
        </button>
      </div>

      {/* Tab 1: Employees */}
      {activeTab === 'EMPLOYEES' && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base font-bold text-slate-800">
              سجل الكوادر، الإقامات، والشهادات الصحية
            </CardTitle>
            <span className="text-xs text-slate-500">تنبيهات تلقائية قبل انتهاء الوثائق بـ 30 يوماً</span>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead className="bg-slate-100 text-slate-700 font-bold border-b">
                  <tr>
                    <th className="p-3">الاسم الكامل</th>
                    <th className="p-3">المسمى الوظيفي</th>
                    <th className="p-3">الجنسية</th>
                    <th className="p-3">رقم الإقامة</th>
                    <th className="p-3">تاريخ انتهاء الإقامة</th>
                    <th className="p-3">الكرت الصحي</th>
                    <th className="p-3">الراتب الشهري</th>
                    <th className="p-3">الحالة</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {employees.map((emp) => (
                    <tr key={emp.id} className="hover:bg-slate-50">
                      <td className="p-3 font-bold text-slate-900">{emp.full_name}</td>
                      <td className="p-3 font-semibold text-slate-800">{emp.job_title}</td>
                      <td className="p-3 text-slate-600">{emp.nationality}</td>
                      <td className="p-3 font-mono text-slate-700">{emp.iqama_national_id}</td>
                      <td className="p-3 font-mono">
                        <span
                          className={`px-2 py-0.5 rounded font-bold ${
                            emp.days_until_iqama_expiry < 30
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {emp.iqama_expiry_date} ({emp.days_until_iqama_expiry} يوماً)
                        </span>
                      </td>
                      <td className="p-3 font-mono text-slate-700">
                        {emp.health_card_expiry_date || '—'}
                      </td>
                      <td className="p-3 font-mono font-bold text-slate-900">
                        {emp.monthly_salary_sar.toLocaleString()} ر.س
                      </td>
                      <td className="p-3">
                        <Badge variant="success" className="text-[10px]">على رأس العمل ✓</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tab 2: Machinery */}
      {activeTab === 'MACHINERY' && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-bold text-slate-800">
              أسطول الجرارات ومقطورات الخلط وساعات الخدمة
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead className="bg-slate-100 text-slate-700 font-bold border-b">
                  <tr>
                    <th className="p-3">كود الآلة</th>
                    <th className="p-3">اسم الآلة والموديل</th>
                    <th className="p-3">النوع</th>
                    <th className="p-3">ساعات التشغيل</th>
                    <th className="p-3">دورة التزييت والصيانة</th>
                    <th className="p-3">المتبقي للصيانة القادمة</th>
                    <th className="p-3">الحالة التشغيلية</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {machinery.map((m) => (
                    <tr key={m.id} className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-bold text-slate-900">{m.code}</td>
                      <td className="p-3 font-extrabold text-slate-800">
                        {m.name_ar}
                        <span className="block text-[10px] text-slate-400 font-mono">{m.brand_model}</span>
                      </td>
                      <td className="p-3 text-slate-700">{m.machine_type}</td>
                      <td className="p-3 font-mono font-bold text-slate-900">{m.operating_hours} ساعة</td>
                      <td className="p-3 font-mono text-slate-600">كل {m.maintenance_interval_hours} ساعة</td>
                      <td className="p-3 font-mono font-bold">
                        <span
                          className={`px-2 py-0.5 rounded ${
                            m.hours_until_next_service <= 25
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {m.hours_until_next_service} ساعة
                        </span>
                      </td>
                      <td className="p-3">
                        <Badge variant="success" className="text-[10px]">جاهز للتشغيل ✓</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tab 3: Biosecurity */}
      {activeTab === 'BIOSECURITY' && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-bold text-slate-800">
              سجل الأمن الحيوي وتعقيم المركبات والشاحنات عند البوابة
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead className="bg-slate-100 text-slate-700 font-bold border-b">
                  <tr>
                    <th className="p-3">وقت الدخول</th>
                    <th className="p-3">اسم الزائر / السائق</th>
                    <th className="p-3">الجهة والشركة</th>
                    <th className="p-3">رقم اللوحة</th>
                    <th className="p-3">الغرض من الزيارة</th>
                    <th className="p-3">مغطس تعقيم الإطارات</th>
                    <th className="p-3">واقي الأحذية</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {biosecurityLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50">
                      <td className="p-3 font-mono text-slate-600">{log.visit_timestamp}</td>
                      <td className="p-3 font-bold text-slate-900">{log.visitor_name}</td>
                      <td className="p-3 text-slate-700">{log.visitor_company || '—'}</td>
                      <td className="p-3 font-mono font-bold text-slate-800">{log.vehicle_plate || '—'}</td>
                      <td className="p-3 text-slate-700">{log.visit_purpose}</td>
                      <td className="p-3 font-bold text-emerald-700">
                        {log.tire_bath_disinfection ? 'تم التطهير بالمغطس ✓' : 'لم يطبق ⚠️'}
                      </td>
                      <td className="p-3 font-bold text-emerald-700">
                        {log.protective_boot_covers ? 'تم التزويد ✓' : '—'}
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
