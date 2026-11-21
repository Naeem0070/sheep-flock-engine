'use client';

import React, { useState } from 'react';
import { Animal } from '@/types/livestock';
import { calculateInbreedingCoefficient, AncestorLookupMap } from '@/lib/algorithms/inbreeding';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface InbreedingEvaluatorProps {
  currentAnimal: Animal;
  allAnimals: Animal[];
}

export function InbreedingEvaluator({ currentAnimal, allAnimals }: InbreedingEvaluatorProps) {
  // Build lookup map for ancestor algorithm
  const ancestorMap: AncestorLookupMap = {};
  allAnimals.forEach((a) => {
    ancestorMap[a.id] = {
      id: a.id,
      tag_id: a.tag_id,
      name: a.name,
      sire_id: a.sire_id,
      dam_id: a.dam_id,
      inbreeding_coefficient_f: a.inbreeding_coefficient_f,
    };
  });

  const isMale = currentAnimal.sex === 'MALE';
  const candidatePartners = allAnimals.filter((a) => a.sex !== currentAnimal.sex);

  const [selectedPartnerId, setSelectedPartnerId] = useState<string>(
    candidatePartners[0]?.id || ''
  );

  const sireId = isMale ? currentAnimal.id : selectedPartnerId;
  const damId = isMale ? selectedPartnerId : currentAnimal.id;

  const evaluation =
    sireId && damId ? calculateInbreedingCoefficient(sireId, damId, ancestorMap, 4) : null;

  return (
    <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm text-right space-y-4">
      <div>
        <h3 className="text-base font-bold text-slate-800">
          محاكي اختبار توافق التلقيح ومعامل رايت (Inbreeding Mating Check)
        </h3>
        <p className="text-xs text-slate-500">
          فحص فوري لاحتمال خلط الأنساب وحساب نسبة انحدار اللياقة الحيوية قبل إدخال الفحل على القطيع
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end bg-slate-50 p-4 rounded-lg border border-slate-100">
        <div>
          <label className="block text-xs font-bold text-slate-600 mb-1">
            {isMale ? 'الفحل الأساسي' : 'النعجة الأساسية'}:
          </label>
          <div className="p-2.5 bg-white border rounded text-sm font-semibold text-slate-800 flex justify-between">
            <span>{currentAnimal.name || currentAnimal.tag_id}</span>
            <span className="font-mono text-xs text-slate-500">{currentAnimal.tag_id}</span>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-600 mb-1">
            اختر الشريك المقترح للتلقيح ({isMale ? 'النعجة' : 'الفحل'}):
          </label>
          <select
            value={selectedPartnerId}
            onChange={(e) => setSelectedPartnerId(e.target.value)}
            className="w-full p-2.5 bg-white border border-slate-300 rounded text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            {candidatePartners.map((partner) => (
              <option key={partner.id} value={partner.id}>
                {partner.name || partner.tag_id} ({partner.tag_id}) - {partner.breed?.name_ar || 'نعيمي'}
              </option>
            ))}
          </select>
        </div>
      </div>

      {evaluation && (
        <div
          className={`p-4 rounded-xl border ${
            evaluation.risk_level === 'CRITICAL'
              ? 'bg-rose-50 border-rose-200 text-rose-900'
              : evaluation.risk_level === 'HIGH'
              ? 'bg-amber-50 border-amber-200 text-amber-900'
              : evaluation.risk_level === 'MODERATE'
              ? 'bg-yellow-50 border-yellow-200 text-yellow-900'
              : 'bg-emerald-50 border-emerald-200 text-emerald-900'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2 pb-2 border-b border-black/10">
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold">معامل القرابة المتوقع للولادات:</span>
              <span className="text-xl font-mono font-extrabold">
                {(evaluation.inbreeding_coefficient * 100).toFixed(2)}%
              </span>
            </div>

            <Badge
              variant={
                evaluation.risk_level === 'CRITICAL'
                  ? 'destructive'
                  : evaluation.risk_level === 'HIGH'
                  ? 'warning'
                  : 'success'
              }
              className="text-xs px-2.5 py-1"
            >
              {evaluation.risk_level === 'CRITICAL'
                ? 'محظور بيولوجياً (خطر حرج)'
                : evaluation.risk_level === 'HIGH'
                ? 'تحذير قرابة مرتفعة'
                : evaluation.risk_level === 'MODERATE'
                ? 'قرابة متوسطة'
                : 'آمن وموصى به'}
            </Badge>
          </div>

          <p className="text-xs font-medium leading-relaxed mb-3">
            {evaluation.recommendation_ar}
          </p>

          {evaluation.common_ancestors.length > 0 ? (
            <div className="mt-3 bg-white/70 p-3 rounded-lg border border-black/5 text-xs">
              <div className="font-bold text-slate-800 mb-1">
                سجل الأسلاف المشتركة المكتشفة ({evaluation.common_ancestors.length}):
              </div>
              <ul className="space-y-1">
                {evaluation.common_ancestors.map((anc, idx) => (
                  <li key={idx} className="flex justify-between text-slate-700">
                    <span>
                      الجد المشترك: <strong>{anc.ancestor_tag}</strong> ({anc.generation_path})
                    </span>
                    <span className="font-mono font-bold text-slate-900">
                      +{(anc.individual_contribution * 100).toFixed(2)}%
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="text-[11px] text-slate-600 bg-white/60 p-2 rounded">
              ✓ لم يتم رصد أي أسلاف مشتركة حتى 4 أجيال سابقة بين هذين الرأسين.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
