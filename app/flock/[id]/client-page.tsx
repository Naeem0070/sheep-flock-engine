'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { mockAnimals, mockBreeds } from '@/lib/mock-data';
import { Animal } from '@/types/livestock';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { QRCodeBadge } from '@/components/livestock/qr-code';
import { PedigreeTree } from '@/components/livestock/pedigree-tree';
import { InbreedingEvaluator } from '@/components/livestock/inbreeding-evaluator';
import { createClient } from '@/lib/supabase/client';

export default function AnimalPassportClient({
  animalId,
}: {
  animalId: string;
}) {
  const [activeTab, setActiveTab] = useState<'VITAL' | 'PEDIGREE' | 'INBREEDING' | 'HEALTH'>('VITAL');
  const [animal, setAnimal] = useState<Animal | null>(
    mockAnimals.find((a) => a.id === animalId || a.tag_id === animalId) || null
  );
  const [isLoading, setIsLoading] = useState<boolean>(!animal);

  useEffect(() => {
    async function fetchAnimal() {
      try {
        const supabase = createClient();
        const { data } = await supabase
          .from('animals')
          .select('*, breed:breeds(*)')
          .or(`id.eq.${animalId},tag_id.eq.${animalId}`)
          .maybeSingle();

        if (data) {
          setAnimal(data as unknown as Animal);
        }
      } catch (err) {
        console.error('Error fetching animal from DB:', err);
      } finally {
        setIsLoading(false);
      }
    }
    fetchAnimal();
  }, [animalId]);

  if (isLoading) {
    return (
      <div className="space-y-6 max-w-xl mx-auto p-12 text-center">
        <p className="text-sm text-slate-500 font-bold">جاري تحميل بيانات الرأس من قاعدة البيانات...</p>
      </div>
    );
  }

  if (!animal) {
    return (
      <div className="space-y-6 max-w-xl mx-auto p-12 text-center">
        <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mx-auto text-slate-400">
          <span className="text-2xl">🐑</span>
        </div>
        <h2 className="text-lg font-bold text-slate-800">لم يتم العثور على الرأس المطلوب</h2>
        <p className="text-xs text-slate-500">
          الرأس المطلوب غير مسجل في سجل القطيع الحالي بعد تفريغ البيانات التجريبية. يمكنك تسجيل رؤوسك الفعلية أو استيرادها.
        </p>
        <Link href="/flock">
          <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs">
            ← العودة لدليل القطيع
          </Button>
        </Link>
      </div>
    );
  }

  // Calculate age
  const birthDate = animal.birth_date ? new Date(animal.birth_date) : null;
  const now = new Date('2026-11-21');
  const ageMonths = birthDate
    ? Math.floor((now.getTime() - birthDate.getTime()) / (1000 * 60 * 60 * 24 * 30.4375))
    : null;

  return (
    <div className="space-y-6">
      {/* Breadcrumb & Navigation */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Link href="/flock" className="hover:text-emerald-700">
            سجل القطيع
          </Link>
          <span>/</span>
          <span className="text-slate-800 font-bold">جواز الرأس ({animal.tag_id})</span>
        </div>
        <Link href="/flock">
          <Button variant="outline" size="sm" className="text-xs">
            ← العودة لسجل القطيع
          </Button>
        </Link>
      </div>

      {/* Drug Withdrawal Warning Alert */}
      {animal.health_status === 'WITHDRAWAL_RESTRICTED' && (
        <div className="p-4 bg-rose-50 border-2 border-rose-500 rounded-xl text-rose-900 flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="text-2xl">🚫</span>
            <div>
              <h3 className="text-base font-extrabold text-rose-800">
                تنبيه أمان بيطري إلزامي: الرأس خاضع لفترة تحريم دوائي (Withdrawal Lockout)
              </h3>
              <p className="text-xs text-rose-700 mt-1 leading-relaxed">
                وفقاً للاشتراطات الفنية للأمان الحيوي (BRD v3.0)، يُحظر تماماً بيع هذا الحيوان أو ذبحه للاستهلاك الآدمي.
                ينتهي الحظر الدوائي بتاريخ:{' '}
                <strong className="font-mono text-sm underline">
                  {animal.passport_data?.withdrawal_end_date || '2026-12-05'}
                </strong>.
              </p>
            </div>
          </div>
          <Badge variant="destructive" className="text-xs py-1 px-3">
            مقفل آلياً RLS
          </Badge>
        </div>
      )}

      {/* Main Passport Header Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
        <div className="flex flex-col md:flex-row gap-6 items-start justify-between">
          {/* Right info */}
          <div className="space-y-3 flex-1 text-right">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold ${
                  animal.sex === 'MALE'
                    ? 'bg-sky-100 text-sky-800 border border-sky-300'
                    : 'bg-rose-100 text-rose-800 border border-rose-300'
                }`}
              >
                {animal.sex === 'MALE' ? 'فحل (ذكر)' : 'نعجة (أنثى)'}
              </span>

              <Badge variant={animal.status === 'ACTIVE' ? 'success' : 'warning'}>
                {animal.status === 'ACTIVE' ? 'نشط بالإنتاج' : 'تحت العزل والملاحظة'}
              </Badge>

              <span className="text-xs bg-slate-100 text-slate-700 px-2.5 py-1 rounded-md font-medium">
                السلالة: {animal.breed?.name_ar || 'نعيمي بلدي'}
              </span>
            </div>

            <div>
              <h1 className="text-2xl font-black text-slate-900">
                {animal.name || `رأس رقم ${animal.tag_id}`}
              </h1>
              <div className="flex flex-wrap items-center gap-4 mt-2 text-xs font-mono text-slate-600">
                <span className="bg-slate-100 px-2 py-1 rounded border border-slate-200">
                  القرط البصري: <strong className="text-slate-900">{animal.tag_id}</strong>
                </span>
                <span className="bg-slate-100 px-2 py-1 rounded border border-slate-200">
                  شريحة الـ RFID: <strong className="text-slate-900">{animal.rfid_code || 'غير مقترنة'}</strong>
                </span>
                <span className="bg-slate-100 px-2 py-1 rounded border border-slate-200">
                  الحظيرة: <strong className="text-slate-900">{animal.pen_name || 'PEN-01'}</strong>
                </span>
              </div>
            </div>

            {/* Quick stats grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                <span className="text-[11px] text-slate-500 block">الوزن الحالي</span>
                <span className="text-lg font-bold font-mono text-slate-800">
                  {animal.current_weight_kg} كغ
                </span>
              </div>

              <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                <span className="text-[11px] text-slate-500 block">العمر التقريبي</span>
                <span className="text-lg font-bold font-mono text-slate-800">
                  {ageMonths !== null ? `${ageMonths} شهراً` : '—'}
                </span>
              </div>

              <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                <span className="text-[11px] text-slate-500 block">حالة الجسم (BCS)</span>
                <span className="text-lg font-bold font-mono text-emerald-700">
                  {animal.passport_data?.bcs_score ? `${animal.passport_data.bcs_score} / 5.0` : '3.0'}
                </span>
              </div>

              <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                <span className="text-[11px] text-slate-500 block">معامل القرابة (F)</span>
                <span
                  className={`text-lg font-bold font-mono ${
                    animal.inbreeding_coefficient_f >= 0.0625
                      ? 'text-rose-600'
                      : 'text-emerald-700'
                  }`}
                >
                  {(animal.inbreeding_coefficient_f * 100).toFixed(2)}%
                </span>
              </div>
            </div>
          </div>

          {/* Left QR badge */}
          <div className="w-full md:w-auto flex justify-center">
            <QRCodeBadge value={`SHEEP-ERP:${animal.tag_id}:${animal.rfid_code || ''}`} tagId={animal.tag_id} size={130} />
          </div>
        </div>
      </div>

      {/* Passport Tab Navigation */}
      <div className="flex border-b border-slate-200 gap-2 text-sm font-semibold">
        <button
          onClick={() => setActiveTab('VITAL')}
          className={`pb-3 px-4 border-b-2 transition-colors ${
            activeTab === 'VITAL'
              ? 'border-emerald-600 text-emerald-700 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          البطاقة الحيوية والمظهر
        </button>

        <button
          onClick={() => setActiveTab('PEDIGREE')}
          className={`pb-3 px-4 border-b-2 transition-colors ${
            activeTab === 'PEDIGREE'
              ? 'border-emerald-600 text-emerald-700 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          شجرة الأنساب الممتدة (Pedigree)
        </button>

        <button
          onClick={() => setActiveTab('INBREEDING')}
          className={`pb-3 px-4 border-b-2 transition-colors ${
            activeTab === 'INBREEDING'
              ? 'border-emerald-600 text-emerald-700 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          محاكي التلقيح وتوافق رايت (F)
        </button>

        <button
          onClick={() => setActiveTab('HEALTH')}
          className={`pb-3 px-4 border-b-2 transition-colors ${
            activeTab === 'HEALTH'
              ? 'border-emerald-600 text-emerald-700 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          السجل الصحي والتحصين
        </button>
      </div>

      {/* Tab 1: Vital info */}
      {activeTab === 'VITAL' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-bold text-slate-800">
                المواصفات الجسدية والولادة
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">تاريخ الميلاد:</span>
                <span className="font-mono font-bold text-slate-800">
                  {animal.birth_date || 'غير محدد'}
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">نوع الولادة:</span>
                <span className="font-bold text-slate-800">
                  {animal.birth_type === 'SINGLE'
                    ? 'فردي (Single)'
                    : animal.birth_type === 'TWIN'
                    ? 'توأم ثنائي (Twin)'
                    : 'توأم ثلاثي'}
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">الوزن عند الميلاد:</span>
                <span className="font-mono font-bold text-slate-800">
                  {animal.birth_weight_kg ? `${animal.birth_weight_kg} كغ` : '—'}
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">اللون والكسوة:</span>
                <span className="text-slate-800">{animal.passport_data?.color || 'نعيمي كستنائي'}</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-slate-500">علامات مميزة:</span>
                <span className="text-slate-800">
                  {animal.passport_data?.distinguishing_marks || 'لا توجد علامات فارقة'}
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base font-bold text-slate-800">
                الموقع والتشغيل الحالي
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">الحظيرة الحالية:</span>
                <span className="font-bold text-slate-800">{animal.pen_name || 'عنبر التناسل'}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">الفوج المرتبط (Batch):</span>
                <span className="font-mono font-bold text-slate-800">
                  {animal.batch_code || 'غير مخصص لفوج تسمين'}
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">تاريخ آخر توزين:</span>
                <span className="font-mono text-slate-800">
                  {animal.passport_data?.last_weighing_date || '2026-11-10'}
                </span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-slate-500">حالة الحجر:</span>
                <span className="font-bold text-slate-800">
                  {animal.is_quarantine ? 'خاضع للحجر الوقائي' : 'ضمن القطيع العام'}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Tab 2: Pedigree Tree */}
      {activeTab === 'PEDIGREE' && (
        <PedigreeTree animal={animal} allAnimals={mockAnimals} />
      )}

      {/* Tab 3: Inbreeding Evaluator */}
      {activeTab === 'INBREEDING' && (
        <InbreedingEvaluator currentAnimal={animal} allAnimals={mockAnimals} />
      )}

      {/* Tab 4: Health and vaccinations */}
      {activeTab === 'HEALTH' && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-bold text-slate-800">
              السجل البيطري والتحصينات
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
              <div className="text-xs text-slate-500 mb-1">البروتوكول الوقائي الحالي:</div>
              <div className="text-sm font-bold text-slate-800">
                {animal.passport_data?.vaccination_status || 'التحصينات السيادية مكتملة'}
              </div>
            </div>

            <div className="text-xs text-slate-600 leading-relaxed">
              سجل التحصينات الدورية يشمل: جدري الأغنام (سنوي)، التسمم المعوي / الكلوستريديا (كل 6 أشهر)،
              طاعون المجترات الصغيرة PPR، وفحص البروسيلا السلبي.
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
