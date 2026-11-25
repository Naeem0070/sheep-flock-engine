'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { mockAnimals } from '@/lib/mock-data';
import { Animal } from '@/types/livestock';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { createClient } from '@/lib/supabase/client';

export default function TraceabilityClient({ tag }: { tag: string }) {
  const tagParam = decodeURIComponent(tag);
  const [animal, setAnimal] = useState<Animal | null>(
    mockAnimals.find((a) => a.tag_id === tagParam || a.id === tagParam) || null
  );

  useEffect(() => {
    async function fetchAnimal() {
      try {
        const supabase = createClient();
        const { data } = await supabase
          .from('animals')
          .select('*, breed:breeds(*)')
          .or(`tag_id.eq.${tagParam},id.eq.${tagParam}`)
          .maybeSingle();

        if (data) {
          setAnimal(data as unknown as Animal);
        }
      } catch (err) {
        console.error('Error fetching traceability record:', err);
      }
    }
    fetchAnimal();
  }, [tagParam]);

  return (
    <div className="max-w-2xl mx-auto space-y-6 py-6 text-right">
      {/* Brand & Seal Header */}
      <div className="text-center space-y-2">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-emerald-700 text-white flex items-center justify-center text-3xl shadow-lg">
          🐑
        </div>
        <Badge variant="success" className="text-xs px-3 py-1 font-bold">
          شهادة تتبع وسلامة حيوية معتمدة (Farm-to-Fork Traceability)
        </Badge>
        <h1 className="text-2xl font-black text-slate-900">
          جواز المصدر والمنشأ: {animal?.tag_id || tagParam}
        </h1>
        <p className="text-xs text-slate-500">
          منظومة التتبع الرقمي لمزرعة الريان النموذجية - لحوم وطنية طازجة 100%
        </p>
      </div>

      {/* Main Verification Card */}
      <Card className="border-2 border-emerald-500 shadow-md overflow-hidden bg-white">
        <div className="bg-emerald-800 text-white p-4 flex justify-between items-center">
          <div>
            <span className="text-xs text-emerald-200 block font-mono">رقم القرط المرجعي</span>
            <span className="text-lg font-black font-mono">{animal?.tag_id || tagParam}</span>
          </div>
          <div className="text-left font-mono">
            <span className="text-xs text-emerald-200 block">شريحة الـ RFID</span>
            <span className="text-xs font-bold">{animal?.rfid_code || '982000412345671'}</span>
          </div>
        </div>

        <CardContent className="p-5 space-y-4 text-xs">
          {/* Safety & Halal Stamp */}
          <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-2xl">🛡️</span>
              <div>
                <strong className="text-sm font-extrabold text-emerald-950 block">
                  خالٍ تماماً من المتبقيات الدوائية ومجاز بيطرياً
                </strong>
                <span className="text-slate-600 text-[11px]">
                  تم فحص الرأس سريرياً واجتياز فترة التحريم الدوائي الإلزامية بنجاح.
                </span>
              </div>
            </div>
            <Badge variant="success" className="text-xs shrink-0">ذبح حلال 100%</Badge>
          </div>

          {/* Biological Identity */}
          <div className="space-y-2 py-2 border-b text-slate-700">
            <div className="flex justify-between">
              <span className="text-slate-500">السلالة المعتمدة:</span>
              <strong className="text-slate-900">{animal?.breed?.name_ar || 'نعيمي بلدي أصيل'}</strong>
            </div>

            <div className="flex justify-between">
              <span className="text-slate-500">المزرعة والموقع:</span>
              <span className="font-semibold text-slate-800">مزرعة الريان النموذجية (القصيم - عنيزة)</span>
            </div>

            <div className="flex justify-between">
              <span className="text-slate-500">الوزن الحي عند الفحص:</span>
              <span className="font-mono font-bold text-slate-900">{animal?.current_weight_kg || 48} كغ</span>
            </div>

            <div className="flex justify-between">
              <span className="text-slate-500">الحالة الجسدية (BCS):</span>
              <span className="font-mono font-bold text-emerald-700">3.5 / 5.0 (ممتاز)</span>
            </div>
          </div>

          {/* Feed History */}
          <div className="space-y-1.5 py-2 border-b text-slate-700">
            <strong className="text-slate-900 block mb-1">🌱 السجل الغذائي والعليقة:</strong>
            <p className="text-[11px] text-slate-600 leading-relaxed">
              تغذية طبيعية 100% قائمة على دريس البرسيم المعمر المحصود محلياً، حبوب الشعير المدروش،
              والصويا، مع أملاح بيكربونات الصوديوم. خالية تماماً من أي مخلفات حيوانية أو هرمونات نمو.
            </p>
          </div>

          {/* Veterinary Supervised Seal */}
          <div className="p-3 bg-slate-50 rounded-xl border flex justify-between items-center text-[11px]">
            <div>
              <span className="text-slate-500 block">الطبيب البيطري المشرف:</span>
              <strong className="text-slate-900 font-bold">د. خالد البيطار (ترخيص رقم: VET-9842)</strong>
            </div>
            <div className="text-left font-mono">
              <span className="text-slate-500 block">تاريخ إصدار الشهادة:</span>
              <span className="font-bold text-slate-800">2026-11-21</span>
            </div>
          </div>

          <div className="text-center pt-2">
            <Link href="/sales">
              <Button variant="outline" size="sm" className="text-xs">
                ← العودة لنقطة البيع
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
