'use client';

import React from 'react';
import Link from 'next/link';
import { Animal } from '@/types/livestock';

interface PedigreeTreeProps {
  animal: Animal;
  allAnimals: Animal[];
}

export function PedigreeTree({ animal, allAnimals }: PedigreeTreeProps) {
  // Helper to resolve an animal by id
  const findAnimal = (id?: string) => (id ? allAnimals.find((a) => a.id === id) : undefined);

  const sire = findAnimal(animal.sire_id);
  const dam = findAnimal(animal.dam_id);

  const paternalGrandSire = findAnimal(sire?.sire_id);
  const paternalGrandDam = findAnimal(sire?.dam_id);

  const maternalGrandSire = findAnimal(dam?.sire_id);
  const maternalGrandDam = findAnimal(dam?.dam_id);

  const renderNode = (
    nodeAnimal?: Animal,
    roleTitle: string = '',
    sex: 'MALE' | 'FEMALE' = 'MALE'
  ) => {
    const isMale = sex === 'MALE';
    const bgClass = isMale ? 'bg-sky-50 border-sky-200' : 'bg-rose-50 border-rose-200';
    const accentText = isMale ? 'text-sky-700' : 'text-rose-700';

    if (!nodeAnimal) {
      return (
        <div className="p-3 border border-dashed border-slate-200 rounded-lg bg-slate-50 text-center text-xs text-slate-400">
          <span className="block font-medium mb-1 text-slate-500">{roleTitle}</span>
          <span>غير مسجل (سجل أصيل مجهول)</span>
        </div>
      );
    }

    return (
      <div
        className={`p-3 border rounded-lg transition-all hover:shadow-md ${bgClass} text-right`}
      >
        <div className="flex items-center justify-between gap-1 mb-1">
          <span className={`text-[11px] font-bold ${accentText}`}>{roleTitle}</span>
          <span className="text-[10px] font-mono bg-white px-1.5 py-0.5 rounded border border-slate-200">
            {nodeAnimal.tag_id}
          </span>
        </div>
        <Link
          href={`/flock/${nodeAnimal.id}`}
          className="font-bold text-sm text-slate-900 hover:text-emerald-700 block truncate"
        >
          {nodeAnimal.name || nodeAnimal.tag_id}
        </Link>
        <div className="text-[11px] text-slate-600 flex justify-between items-center mt-1">
          <span>{nodeAnimal.breed?.name_ar || 'نعيمي'}</span>
          {nodeAnimal.inbreeding_coefficient_f !== undefined && (
            <span
              className={`font-mono text-[10px] px-1 rounded ${
                nodeAnimal.inbreeding_coefficient_f >= 0.0625
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-emerald-100 text-emerald-800'
              }`}
            >
              F: {(nodeAnimal.inbreeding_coefficient_f * 100).toFixed(1)}%
            </span>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="w-full overflow-x-auto p-4 bg-white rounded-xl border border-slate-200 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base font-bold text-slate-800">
            شجرة النسب الوراثي ثلاثية الأجيال (Pedigree Tree)
          </h3>
          <p className="text-xs text-slate-500">
            تتبع خطوط الدم المباشرة للأب والأم والأجداد لحساب معامل رايت لتجنب زواج الأقارب
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span className="flex items-center gap-1 text-sky-700">
            <span className="w-3 h-3 rounded-full bg-sky-200 inline-block border border-sky-400"></span>
            ذكور (فحول)
          </span>
          <span className="flex items-center gap-1 text-rose-700">
            <span className="w-3 h-3 rounded-full bg-rose-200 inline-block border border-rose-400"></span>
            إناث (أمهات)
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center min-w-[750px]">
        {/* Column 1: Subject Animal */}
        <div className="space-y-2">
          <div className="text-xs font-bold text-slate-500 pb-1 border-b">الرأس الحالي (الجيل 0)</div>
          <div className="p-4 rounded-xl border-2 border-emerald-500 bg-emerald-50/50 shadow-sm text-right">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                {animal.sex === 'MALE' ? 'فحل' : 'نعجة'}
              </span>
              <span className="text-xs font-mono font-bold text-slate-800">
                {animal.tag_id}
              </span>
            </div>
            <div className="text-base font-extrabold text-slate-900 mb-1">
              {animal.name || animal.tag_id}
            </div>
            <div className="text-xs text-slate-600 mb-2">
              السلالة: {animal.breed?.name_ar || 'نعيمي بلدي'}
            </div>
            <div className="p-2 bg-white rounded border border-emerald-200 text-xs flex justify-between items-center">
              <span>معامل القرابة التراكمي (F):</span>
              <span
                className={`font-bold font-mono px-1.5 py-0.5 rounded ${
                  animal.inbreeding_coefficient_f >= 0.0625
                    ? 'bg-rose-100 text-rose-800'
                    : 'bg-emerald-100 text-emerald-800'
                }`}
              >
                {(animal.inbreeding_coefficient_f * 100).toFixed(2)}%
              </span>
            </div>
          </div>
        </div>

        {/* Column 2: Parents (Sire & Dam) */}
        <div className="space-y-4">
          <div className="text-xs font-bold text-slate-500 pb-1 border-b">الآباء (الجيل 1)</div>
          <div className="space-y-4">
            {renderNode(sire, 'الأب (Sire)', 'MALE')}
            {renderNode(dam, 'الأم (Dam)', 'FEMALE')}
          </div>
        </div>

        {/* Column 3: Grandparents */}
        <div className="space-y-3">
          <div className="text-xs font-bold text-slate-500 pb-1 border-b">الأجداد (الجيل 2)</div>
          <div className="space-y-2">
            {renderNode(paternalGrandSire, 'جد الأب (Paternal Grand-Sire)', 'MALE')}
            {renderNode(paternalGrandDam, 'جدة الأب (Paternal Grand-Dam)', 'FEMALE')}
            <div className="border-t border-slate-200 my-1 pt-1"></div>
            {renderNode(maternalGrandSire, 'جد الأم (Maternal Grand-Sire)', 'MALE')}
            {renderNode(maternalGrandDam, 'جدة الأم (Maternal Grand-Dam)', 'FEMALE')}
          </div>
        </div>
      </div>
    </div>
  );
}
