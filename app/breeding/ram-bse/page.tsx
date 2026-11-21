'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { mockAnimals } from '@/lib/mock-data';
import { RamBSETest } from '@/types/breeding';
import { evaluateRamBSE, BSEVerdict } from '@/lib/algorithms/breeding-planner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export default function RamBSEPage() {
  const ramCandidates = mockAnimals.filter((a) => a.sex === 'MALE');

  const [selectedRamId, setSelectedRamId] = useState<string>(ramCandidates[0]?.id || '');
  const [ageMonths, setAgeMonths] = useState<number>(36);
  const [scrotalCircumference, setScrotalCircumference] = useState<number>(36.0);
  const [motilityPct, setMotilityPct] = useState<number>(85);
  const [morphologyPct, setMorphologyPct] = useState<number>(90);
  const [testicularTone, setTesticularTone] = useState<'FIRM_ELASTIC' | 'SOFT_FLACCID' | 'HARD_INDURATED'>('FIRM_ELASTIC');
  const [hasEpididymitis, setHasEpididymitis] = useState<boolean>(false);
  const [hasPenisLesions, setHasPenisLesions] = useState<boolean>(false);
  const [feetSoundness, setFeetSoundness] = useState<'EXCELLENT' | 'ACCEPTABLE' | 'LAME_POOR'>('EXCELLENT');
  const [libidoScore, setLibidoScore] = useState<'EXCELLENT' | 'SATISFACTORY' | 'POOR'>('EXCELLENT');

  const [bseHistory, setBseHistory] = useState<RamBSETest[]>([
    {
      id: 'bse-001',
      farm_id: '11111111-1111-1111-1111-111111111111',
      ram_id: 'anim-ram-001',
      ram_tag: 'SA-RYN-00101',
      ram_name: 'رعد الريان',
      test_date: '2026-11-05',
      evaluator_name: 'د. خالد البيطار',
      scrotal_circumference_cm: 36.5,
      testicular_tone: 'FIRM_ELASTIC',
      epididymis_abnormality: false,
      penis_prepuce_lesions: false,
      feet_legs_soundness: 'EXCELLENT',
      motility_progressive_pct: 88,
      morphology_normal_pct: 92,
      concentration_grade: 'VERY_HIGH',
      libido_score: 'EXCELLENT',
      mounting_dexterity: true,
      bse_classification: 'SATISFACTORY',
      notes: 'فحل ممتاز معتمد لمجموعات التلقيح الرئيسية.',
    },
    {
      id: 'bse-002',
      farm_id: '11111111-1111-1111-1111-111111111111',
      ram_id: 'anim-quar-004',
      ram_tag: 'SA-RYN-Q-901',
      ram_name: 'فحل مشترى خارجي 901',
      test_date: '2026-11-16',
      evaluator_name: 'د. خالد البيطار',
      scrotal_circumference_cm: 31.0,
      testicular_tone: 'SOFT_FLACCID',
      epididymis_abnormality: false,
      penis_prepuce_lesions: false,
      feet_legs_soundness: 'ACCEPTABLE',
      motility_progressive_pct: 62,
      morphology_normal_pct: 74,
      concentration_grade: 'MEDIUM',
      libido_score: 'SATISFACTORY',
      mounting_dexterity: true,
      bse_classification: 'QUESTIONABLE_RETEST',
      notes: 'تحت الحجر؛ محيط الصفن والحركة أقل من المعيار. يُعاد الفحص بعد انتهاء فترة التحريم والتغذية المدعمة.',
    },
  ]);

  const verdict: BSEVerdict = evaluateRamBSE({
    age_months: ageMonths,
    scrotal_circumference_cm: scrotalCircumference,
    motility_pct: motilityPct,
    morphology_pct: morphologyPct,
    testicular_tone: testicularTone,
    has_epididymitis: hasEpididymitis,
    has_penis_lesions: hasPenisLesions,
    feet_legs_soundness: feetSoundness,
    libido_score: libidoScore,
  });

  const handleSaveBSE = (e: React.FormEvent) => {
    e.preventDefault();
    const ram = ramCandidates.find((r) => r.id === selectedRamId);
    if (!ram) return;

    const newRecord: RamBSETest = {
      id: `bse-${Date.now()}`,
      farm_id: ram.farm_id,
      ram_id: ram.id,
      ram_tag: ram.tag_id,
      ram_name: ram.name,
      test_date: new Date().toISOString().substring(0, 10),
      evaluator_name: 'طبيب التناسل والولادة الميداني',
      age_months: ageMonths,
      body_weight_kg: ram.current_weight_kg,
      bcs_score: ram.passport_data?.bcs_score,
      scrotal_circumference_cm: scrotalCircumference,
      testicular_tone: testicularTone,
      epididymis_abnormality: hasEpididymitis,
      penis_prepuce_lesions: hasPenisLesions,
      feet_legs_soundness: feetSoundness,
      motility_progressive_pct: motilityPct,
      morphology_normal_pct: morphologyPct,
      concentration_grade: motilityPct > 80 ? 'VERY_HIGH' : 'HIGH',
      libido_score: libidoScore,
      mounting_dexterity: true,
      bse_classification: verdict.classification,
      notes: verdict.recommendation_ar,
    };

    setBseHistory([newRecord, ...bseHistory]);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            محطة فحص كفاءة وخصوبة الفحول (Ram Breeding Soundness Exam - BSE)
          </h1>
          <p className="text-sm text-slate-500">
            فحص محيط الصفن، الحيوية، جودة السائل المنوي، والوثب لتجنب إدخال فحول غير مخصبة
          </p>
        </div>
        <Link href="/breeding">
          <Button variant="outline" size="sm" className="text-xs">
            ← العودة لمواسم التلقيح
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Examination Form */}
        <div className="lg:col-span-1 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-bold text-slate-800">
                إجراء فحص سريري ومخبري جديد
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSaveBSE} className="space-y-4 text-xs text-right">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    الفحل المراد اختباره:
                  </label>
                  <select
                    value={selectedRamId}
                    onChange={(e) => setSelectedRamId(e.target.value)}
                    className="w-full p-2.5 border rounded-lg bg-white text-slate-900 font-medium focus:ring-2 focus:ring-emerald-500"
                  >
                    {ramCandidates.map((r) => (
                      <option key={r.id} value={r.id}>
                        🏷️ {r.tag_id} - {r.name || 'فحل'} ({r.breed?.name_ar || 'نعيمي'})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">العمر (شهر):</label>
                    <input
                      type="number"
                      value={ageMonths}
                      onChange={(e) => setAgeMonths(parseInt(e.target.value) || 24)}
                      className="w-full p-2 border rounded-lg font-mono"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">محيط الصفن (سم):</label>
                    <input
                      type="number"
                      step="0.5"
                      value={scrotalCircumference}
                      onChange={(e) => setScrotalCircumference(parseFloat(e.target.value) || 30)}
                      className="w-full p-2 border rounded-lg font-mono font-bold text-emerald-800"
                    />
                  </div>
                </div>

                {/* Scrotal Circumference Meter */}
                <div className="p-3 bg-slate-50 rounded-lg border text-slate-600 text-[11px]">
                  <span>المعيار الأدنى المعتمد لسلالات المنطقة: </span>
                  <strong className="text-slate-900 font-mono">
                    {ageMonths < 14 ? '≥ 30.0 سم' : '≥ 33.0 سم'}
                  </strong>
                </div>

                {/* Semen Sliders */}
                <div className="space-y-3 p-3 bg-slate-50 rounded-lg border">
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="font-semibold text-slate-700">الحركة التقدمية (Motility):</span>
                      <span className="font-mono font-bold text-slate-900">{motilityPct}%</span>
                    </div>
                    <input
                      type="range"
                      min="20"
                      max="100"
                      value={motilityPct}
                      onChange={(e) => setMotilityPct(parseInt(e.target.value))}
                      className="w-full accent-emerald-600 cursor-pointer"
                    />
                    <span className="text-[10px] text-slate-400">الحد الأدنى للقبول: 70%</span>
                  </div>

                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="font-semibold text-slate-700">الأشكال الطبيعية (Morphology):</span>
                      <span className="font-mono font-bold text-slate-900">{morphologyPct}%</span>
                    </div>
                    <input
                      type="range"
                      min="30"
                      max="100"
                      value={morphologyPct}
                      onChange={(e) => setMorphologyPct(parseInt(e.target.value))}
                      className="w-full accent-emerald-600 cursor-pointer"
                    />
                    <span className="text-[10px] text-slate-400">الحد الأدنى للقبول: 80%</span>
                  </div>
                </div>

                {/* Health & Palpation Toggles */}
                <div className="space-y-2">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">قوام الخصية (Tone):</label>
                    <select
                      value={testicularTone}
                      onChange={(e) => setTesticularTone(e.target.value as any)}
                      className="w-full p-2 border rounded-lg text-xs"
                    >
                      <option value="FIRM_ELASTIC">مرن متماسك (طبيعي Firm-Elastic)</option>
                      <option value="SOFT_FLACCID">رخو ومرتخي (Soft-Flaccid)</option>
                      <option value="HARD_INDURATED">متليف ومتصلب (Hard-Indurated)</option>
                    </select>
                  </div>

                  <label className="flex items-center gap-2 p-2 bg-slate-50 rounded border cursor-pointer">
                    <input
                      type="checkbox"
                      checked={hasEpididymitis}
                      onChange={(e) => setHasEpididymitis(e.target.checked)}
                      className="accent-rose-600"
                    />
                    <span className="text-slate-800 font-medium">
                      رصد التهاب أو تضخم في ذيل البربخ (اشتباه B. ovis)
                    </span>
                  </label>
                </div>

                <Button
                  type="submit"
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-xs font-bold"
                >
                  ✓ تسجيل الفحص واعتماد الشهادة البيطرية
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Verdict & Standards */}
        <div className="lg:col-span-2 space-y-4">
          {/* Automated Classification Card */}
          <Card
            className={`border-2 ${
              verdict.classification === 'SATISFACTORY'
                ? 'border-emerald-500 bg-emerald-50/50'
                : verdict.classification === 'QUESTIONABLE_RETEST'
                ? 'border-amber-500 bg-amber-50/50'
                : 'border-rose-500 bg-rose-50/50'
            }`}
          >
            <CardHeader className="pb-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="text-base font-extrabold text-slate-900">
                  نتيجة الفحص البيطري الفوري (Automated BSE Classification)
                </CardTitle>
                <Badge
                  variant={
                    verdict.classification === 'SATISFACTORY'
                      ? 'success'
                      : verdict.classification === 'QUESTIONABLE_RETEST'
                      ? 'warning'
                      : 'destructive'
                  }
                  className="text-xs px-3 py-1 font-bold"
                >
                  {verdict.classification === 'SATISFACTORY'
                    ? 'فحل معتمد للتلقيح (Satisfactory)'
                    : verdict.classification === 'QUESTIONABLE_RETEST'
                    ? 'مشكوك فيه (إعادة فحص 30 يوم)'
                    : 'غير مؤهل ويُستبعد (Unsatisfactory / Culled)'}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              <p className="text-sm font-bold text-slate-900 leading-relaxed">
                {verdict.recommendation_ar}
              </p>

              {verdict.reasons_ar.length > 0 && (
                <div className="p-3 bg-white/80 rounded-lg border border-black/5 space-y-1">
                  <span className="font-bold text-slate-800 block">تفاصيل المعايير والملاحظات:</span>
                  <ul className="list-disc list-inside space-y-0.5 text-slate-700">
                    {verdict.reasons_ar.map((reason, idx) => (
                      <li key={idx}>{reason}</li>
                    ))}
                  </ul>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Historical BSE Table */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-bold text-slate-800">
                سجل شهادات الفحص السابقة لفحول المزرعة
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-right text-xs">
                  <thead className="bg-slate-100 text-slate-700 font-bold border-b">
                    <tr>
                      <th className="p-3">رقم القرط</th>
                      <th className="p-3">اسم الفحل</th>
                      <th className="p-3">محيط الصفن</th>
                      <th className="p-3">الحركة / الأشكال</th>
                      <th className="p-3">القرار النهائي</th>
                      <th className="p-3">تاريخ الفحص</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {bseHistory.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50">
                        <td className="p-3 font-mono font-bold text-slate-900">
                          🏷️ {item.ram_tag}
                        </td>
                        <td className="p-3 font-medium text-slate-800">{item.ram_name}</td>
                        <td className="p-3 font-mono font-bold text-slate-900">
                          {item.scrotal_circumference_cm} سم
                        </td>
                        <td className="p-3 font-mono text-slate-600">
                          {item.motility_progressive_pct}% / {item.morphology_normal_pct}%
                        </td>
                        <td className="p-3">
                          <Badge
                            variant={
                              item.bse_classification === 'SATISFACTORY'
                                ? 'success'
                                : item.bse_classification === 'QUESTIONABLE_RETEST'
                                ? 'warning'
                                : 'destructive'
                            }
                            className="text-[10px]"
                          >
                            {item.bse_classification === 'SATISFACTORY'
                              ? 'معتمد ✓'
                              : item.bse_classification === 'QUESTIONABLE_RETEST'
                              ? 'إعادة تقييم ⚠️'
                              : 'مستبعد 🚫'}
                          </Badge>
                        </td>
                        <td className="p-3 font-mono text-slate-500">{item.test_date}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
