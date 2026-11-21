'use client';

import React from 'react';
import Link from 'next/link';
import { FOURTEEN_DAY_STEP_UP_SCHEDULE } from '@/lib/algorithms/feed-transition-engine';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export default function FeedTransitionPage() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            بروتوكول التدرج الغذائي الإلزامي (14-Day Step-Up Transition)
          </h1>
          <p className="text-sm text-slate-500">
            الجدول العلمي الإلزامي لتأقلم ميكروبات الكرش على الحبوب المركزة وتفادي حموضة الكرش والنفوق الفجائي
          </p>
        </div>
        <Link href="/nutrition">
          <Button variant="outline" size="sm" className="text-xs">
            ← العودة لخلطات التغذية
          </Button>
        </Link>
      </div>

      {/* Protocol Explanation Card */}
      <div className="p-4 bg-amber-50 border-2 border-amber-400 rounded-2xl text-amber-950 flex flex-col md:flex-row items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <span className="text-3xl">⚠️</span>
          <div className="text-xs leading-relaxed">
            <h3 className="text-base font-extrabold text-amber-900">
              القاعدة الذهبية للتغذية في مزارع التسمين:
            </h3>
            <p className="mt-1">
              الخراف القادمة من المراعي أو المفطومة حديثاً تعتمد في كرشها على بكتيريا هضم السليلوز.
              الانتقال الفجائي إلى الحبوب المركزة يؤدي لتكاثر بكتيريا <em>Streptococcus bovis</em> التي تفرز
              حمض اللاكتيك بكثافة، مما يُسقط الـ pH لما دون 5.2 ويؤدي لالتهاب جدار الكرش (Rumenitis) ثم نفوق سريع!
              التدرج على مدار 14 يوماً يسمح للحليمات الكرشية بالنمو ولبكتيريا <em>Megasphaera elsdenii</em> باستهلاك اللاكتيك.
            </p>
          </div>
        </div>
      </div>

      {/* Step-by-Step Schedule Cards */}
      <div className="space-y-4">
        <h2 className="text-base font-extrabold text-slate-800">
          المراحل الخمس للتحول التدريجي إلى عليقة التسمين الكاملة
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {FOURTEEN_DAY_STEP_UP_SCHEDULE.map((step, idx) => (
            <Card key={idx} className="border border-slate-200 shadow-sm text-right flex flex-col justify-between">
              <div>
                <CardHeader className="p-3 bg-slate-50 border-b">
                  <Badge variant="outline" className="w-fit text-[10px] mb-1">
                    المرحلة {idx + 1}
                  </Badge>
                  <CardTitle className="text-sm font-extrabold text-slate-900">
                    {step.day_range}
                  </CardTitle>
                </CardHeader>

                <CardContent className="p-3 space-y-3 text-xs">
                  {/* Visual roughage vs concentrate bar */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] font-mono">
                      <span className="text-emerald-700 font-bold">{step.roughage_pct}% دريس</span>
                      <span className="text-amber-700 font-bold">{step.concentrate_pct}% مركز</span>
                    </div>

                    <div className="w-full h-3 rounded-full overflow-hidden flex bg-slate-200">
                      <div
                        className="bg-emerald-500 h-full"
                        style={{ width: `${step.roughage_pct}%` }}
                      ></div>
                      <div
                        className="bg-amber-500 h-full"
                        style={{ width: `${step.concentrate_pct}%` }}
                      ></div>
                    </div>
                  </div>

                  <div className="p-2 bg-slate-50 rounded border text-[11px] font-mono">
                    <span className="text-slate-500 block text-[10px]">كمية العلف اليومية:</span>
                    <strong className="text-slate-900">{step.feed_per_head_kg} كغ / رأس</strong>
                  </div>

                  <div className="p-2 bg-slate-50 rounded border text-[11px] font-mono">
                    <span className="text-slate-500 block text-[10px]">جرعة بيكربونات الصوديوم:</span>
                    <strong className="text-indigo-700">
                      {step.recommended_buffer_g_head > 0
                        ? `${step.recommended_buffer_g_head} غرام / رأس`
                        : 'غير مطلوبة'}
                    </strong>
                  </div>

                  <p className="text-[11px] text-slate-600 leading-relaxed border-t pt-2">
                    {step.rumen_flora_status_ar}
                  </p>
                </CardContent>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
