'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { mockAnimals } from '@/lib/mock-data';
import { PhysiologicalStage, BCSRecord } from '@/types/movements';
import {
  BCS_STANDARDS,
  evaluateBCSAndNutrition,
  FeedRecommendation,
} from '@/lib/algorithms/bcs-nutrition';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export default function BCSPage() {
  const [selectedAnimalId, setSelectedAnimalId] = useState<string>(mockAnimals[0]?.id || '');
  const [score, setScore] = useState<number>(3.0);
  const [stage, setStage] = useState<PhysiologicalStage>('FLUSHING');
  const [evaluatorNotes, setEvaluatorNotes] = useState<string>('');

  const [bcsHistory, setBcsHistory] = useState<BCSRecord[]>([
    {
      id: 'bcs-rec-01',
      farm_id: '11111111-1111-1111-1111-111111111111',
      animal_id: 'anim-ewe-002',
      animal_tag: 'SA-RYN-00205',
      score: 3.25,
      evaluation_date: '2026-11-12',
      evaluator_name: 'د. خالد البيطار',
      physiological_stage: 'FLUSHING',
      feed_adjustment_recommendation: 'حالة جسمانية ممتازة لدخول التلقيح مع زيادة 10% طاقة.',
    },
    {
      id: 'bcs-rec-02',
      farm_id: '11111111-1111-1111-1111-111111111111',
      animal_id: 'anim-ram-001',
      animal_tag: 'SA-RYN-00101',
      score: 3.5,
      evaluation_date: '2026-11-10',
      evaluator_name: 'أحمد الراعي',
      physiological_stage: 'RAM_PRE_MATING',
      feed_adjustment_recommendation: 'جاهزية تناسلية مثالية للفحل.',
    },
    {
      id: 'bcs-rec-03',
      farm_id: '11111111-1111-1111-1111-111111111111',
      animal_id: 'anim-quar-004',
      animal_tag: 'SA-RYN-Q-901',
      score: 2.75,
      evaluation_date: '2026-11-15',
      evaluator_name: 'د. خالد البيطار',
      physiological_stage: 'GROWING_FATTENING',
      feed_adjustment_recommendation: 'تحت المعدل المطلوب، يحتاج تعزيز طاقة بعد انتهاء التحريم.',
    },
  ]);

  const selectedAnimal = mockAnimals.find((a) => a.id === selectedAnimalId);
  const evaluation: FeedRecommendation = evaluateBCSAndNutrition(score, stage);
  const currentGuideline =
    BCS_STANDARDS.find((g) => Math.abs(g.score - Math.round(score)) < 0.5) || BCS_STANDARDS[2];

  const handleSaveEvaluation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAnimal) return;

    const newRecord: BCSRecord = {
      id: `bcs-${Date.now()}`,
      farm_id: selectedAnimal.farm_id,
      animal_id: selectedAnimal.id,
      animal_tag: selectedAnimal.tag_id,
      score,
      evaluation_date: new Date().toISOString().substring(0, 10),
      evaluator_name: 'أخصائي التغذية الميداني',
      physiological_stage: stage,
      feed_adjustment_recommendation: evaluation.recommendation_ar,
      notes: evaluatorNotes,
    };

    setBcsHistory([newRecord, ...bcsHistory]);
    setEvaluatorNotes('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            تقييم الحالة الجسمانية (BCS) ومحرك العليقة الديناميكي
          </h1>
          <p className="text-sm text-slate-500">
            فحص امتلاء الفقرات وعضلات الظهر وربطها التلقائي بمقررات الطاقة والبروتين والوقاية من تسمم الحمل
          </p>
        </div>
        <Link href="/flock">
          <Button variant="outline" size="sm" className="text-xs">
            ← العودة لسجل القطيع
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Evaluation Form */}
        <div className="lg:col-span-1 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-bold text-slate-800">
                تسجيل فحص حالة جسمانية جديد
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSaveEvaluation} className="space-y-4 text-xs">
                {/* Animal Selection */}
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    اختر الرأس المراد تقييمه:
                  </label>
                  <select
                    value={selectedAnimalId}
                    onChange={(e) => setSelectedAnimalId(e.target.value)}
                    className="w-full p-2.5 border rounded-lg bg-white text-slate-900 font-medium focus:ring-2 focus:ring-emerald-500"
                  >
                    {mockAnimals.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.tag_id} - {a.name || 'بدون اسم'} ({a.sex === 'MALE' ? 'فحل' : 'نعجة'})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Physiological Stage */}
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    المرحلة الفسيولوجية والإنتاجية:
                  </label>
                  <select
                    value={stage}
                    onChange={(e) => setStage(e.target.value as PhysiologicalStage)}
                    className="w-full p-2.5 border rounded-lg bg-white text-slate-900 font-medium focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="FLUSHING">الدفع الغذائي للتلقيح (Flushing)</option>
                    <option value="EARLY_GESTATION">بداية ووسط الحمل (Early/Mid Gestation)</option>
                    <option value="LATE_GESTATION">أواخر الحمل (آخر 6 أسابيع قبل الولادة)</option>
                    <option value="LACTATION">موسم إدرار الحليب والرضاعة (Lactation)</option>
                    <option value="RAM_PRE_MATING">تجهيز الفحول قبل التلقيح (Ram Pre-Mating)</option>
                    <option value="MAINTENANCE">فترة الصيانة والراحة (Maintenance)</option>
                    <option value="GROWING_FATTENING">النمو والتسمين السريع (Growing/Fattening)</option>
                  </select>
                </div>

                {/* Score Slider / Number Input */}
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-bold text-slate-800">درجة الـ BCS المحسوسة:</span>
                    <span className="text-2xl font-black font-mono text-emerald-700">
                      {score.toFixed(2)}
                    </span>
                  </div>

                  <input
                    type="range"
                    min="1.0"
                    max="5.0"
                    step="0.25"
                    value={score}
                    onChange={(e) => setScore(parseFloat(e.target.value))}
                    className="w-full accent-emerald-600 cursor-pointer h-2 bg-slate-200 rounded-lg"
                  />

                  <div className="flex justify-between text-[10px] text-slate-400 font-mono mt-1">
                    <span>1.0 (هزال)</span>
                    <span>2.0 (نحيف)</span>
                    <span>3.0 (مثالي)</span>
                    <span>4.0 (سمين)</span>
                    <span>5.0 (مفرط)</span>
                  </div>
                </div>

                {/* Notes */}
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    ملاحظات الفحص العيني والجس الموضعي:
                  </label>
                  <input
                    type="text"
                    value={evaluatorNotes}
                    onChange={(e) => setEvaluatorNotes(e.target.value)}
                    placeholder="ملاحظات حول مرونة الصوف، حيوية العين..."
                    className="w-full p-2 border rounded-lg text-xs"
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-xs font-bold"
                >
                  ✓ حفظ التقييم وتحديث جواز الرأس آلياً
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Nutritional Recommendation & Anatomical Guide */}
        <div className="lg:col-span-2 space-y-4">
          {/* Recommendation Card */}
          <Card
            className={`border-2 ${
              evaluation.clinical_risk_warning
                ? 'border-rose-400 bg-rose-50/50'
                : 'border-emerald-400 bg-emerald-50/40'
            }`}
          >
            <CardHeader className="pb-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="text-base font-extrabold text-slate-900">
                  توصية تعديل العليقة والتغذية التلقائية
                </CardTitle>
                <Badge
                  variant={
                    evaluation.clinical_risk_warning
                      ? 'destructive'
                      : evaluation.ration_action === 'INCREASE_CONCENTRATE'
                      ? 'warning'
                      : 'success'
                  }
                  className="text-xs"
                >
                  {evaluation.clinical_risk_warning ? 'تحذير بيطري نشط' : 'توصية معتمدة'}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4 text-xs">
              {evaluation.clinical_risk_warning && (
                <div className="p-3 bg-rose-100/90 border border-rose-300 rounded-lg text-rose-950 font-bold leading-relaxed">
                  ⚠️ {evaluation.clinical_risk_warning}
                </div>
              )}

              <p className="text-sm font-semibold text-slate-800 leading-relaxed">
                {evaluation.recommendation_ar}
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                <div className="p-3 bg-white rounded-lg border border-slate-200">
                  <span className="text-[11px] text-slate-500 block">تعديل الطاقة (ME)</span>
                  <span
                    className={`text-lg font-bold font-mono ${
                      evaluation.energy_adjustment_pct > 0
                        ? 'text-emerald-700'
                        : evaluation.energy_adjustment_pct < 0
                        ? 'text-rose-700'
                        : 'text-slate-800'
                    }`}
                  >
                    {evaluation.energy_adjustment_pct > 0
                      ? `+${evaluation.energy_adjustment_pct}%`
                      : `${evaluation.energy_adjustment_pct}%`}
                  </span>
                </div>

                <div className="p-3 bg-white rounded-lg border border-slate-200">
                  <span className="text-[11px] text-slate-500 block">تعديل البروتين (CP)</span>
                  <span
                    className={`text-lg font-bold font-mono ${
                      evaluation.protein_adjustment_pct > 0
                        ? 'text-emerald-700'
                        : 'text-slate-800'
                    }`}
                  >
                    {evaluation.protein_adjustment_pct > 0
                      ? `+${evaluation.protein_adjustment_pct}%`
                      : '0%'}
                  </span>
                </div>

                <div className="p-3 bg-white rounded-lg border border-slate-200">
                  <span className="text-[11px] text-slate-500 block">الـ BCS المستهدف</span>
                  <span className="text-lg font-bold font-mono text-slate-900">
                    {evaluation.target_bcs} / 5.0
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Anatomical Palpation Guide */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-bold text-slate-800">
                دليل الفحص التشريحي للدرجة المختارة ({currentGuideline.score} - {currentGuideline.label_ar})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              <p className="text-slate-700 leading-relaxed bg-slate-50 p-3 rounded-lg border">
                {currentGuideline.description_ar}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3 bg-slate-50 rounded-lg border">
                  <span className="font-bold text-slate-800 block mb-1">
                    1. جس العمود الفقري:
                  </span>
                  <span className="text-slate-600">{currentGuideline.spine_feel}</span>
                </div>

                <div className="p-3 bg-slate-50 rounded-lg border">
                  <span className="font-bold text-slate-800 block mb-1">
                    2. امتلاء عضلة الظهر:
                  </span>
                  <span className="text-slate-600">{currentGuideline.loin_muscle}</span>
                </div>

                <div className="p-3 bg-slate-50 rounded-lg border">
                  <span className="font-bold text-slate-800 block mb-1">
                    3. طبقة الدهن المحيطة:
                  </span>
                  <span className="text-slate-600">{currentGuideline.fat_cover}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Historical BCS Log */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base font-bold text-slate-800">
            سجل تقييمات الـ BCS السابقة للقطيع
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead className="bg-slate-100 text-slate-700 font-bold border-b">
                <tr>
                  <th className="p-3">رقم القرط</th>
                  <th className="p-3">درجة الـ BCS</th>
                  <th className="p-3">المرحلة الإنتاجية</th>
                  <th className="p-3">توصية العليقة المطبقة</th>
                  <th className="p-3">المقيم</th>
                  <th className="p-3">تاريخ الفحص</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bcsHistory.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="p-3 font-mono font-bold text-slate-900">
                      <Link
                        href={`/flock/${item.animal_id}`}
                        className="text-emerald-700 hover:underline"
                      >
                        🏷️ {item.animal_tag}
                      </Link>
                    </td>
                    <td className="p-3 font-mono font-extrabold text-sm">
                      <span
                        className={`px-2 py-0.5 rounded ${
                          item.score < 2.5
                            ? 'bg-rose-100 text-rose-800'
                            : item.score > 3.75
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {item.score.toFixed(2)}
                      </span>
                    </td>
                    <td className="p-3 text-slate-700 font-medium">
                      {item.physiological_stage}
                    </td>
                    <td className="p-3 text-slate-600 max-w-md truncate">
                      {item.feed_adjustment_recommendation}
                    </td>
                    <td className="p-3 text-slate-700">{item.evaluator_name}</td>
                    <td className="p-3 font-mono text-slate-500">{item.evaluation_date}</td>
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
