'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { mockAnimals, mockBreeds } from '@/lib/mock-data';

interface ImportRow {
  tag_id: string;
  rfid_code: string;
  sex: 'MALE' | 'FEMALE';
  breed_code: string;
  birth_date: string;
  weight_kg: number;
  pen_code: string;
  errors: string[];
}

export default function BulkImportPage() {
  const [csvText, setCsvText] = useState<string>(
    `SA-RYN-NEW-01,982000555000001,MALE,NAEEMI,2025-01-10,48.5,PEN-A1-01\n` +
    `SA-RYN-NEW-02,982000555000002,FEMALE,NAEEMI,2025-01-15,42.0,PEN-A1-01\n` +
    `SA-RYN-00101,982000412345671,MALE,NAEEMI,2024-05-10,75.0,PEN-A1-01\n` + // Duplicate tag and RFID error on purpose!
    `SA-RYN-NEW-03,982000555000003,FEMALE,HARRI,2025-02-01,36.5,PEN-A1-02`
  );

  const [parsedRows, setParsedRows] = useState<ImportRow[]>([]);
  const [hasValidated, setHasValidated] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleValidate = () => {
    const lines = csvText.trim().split('\n');
    const existingTags = new Set(mockAnimals.map((a) => a.tag_id.toUpperCase()));
    const existingRfids = new Set(mockAnimals.map((a) => a.rfid_code?.toUpperCase()).filter(Boolean));
    const validBreeds = new Set(mockBreeds.map((b) => b.code.toUpperCase()));

    const seenInFileTags = new Set<string>();

    const rows: ImportRow[] = lines.map((line) => {
      const parts = line.split(',').map((p) => p.trim());
      const tag_id = parts[0] || '';
      const rfid_code = parts[1] || '';
      const sex = (parts[2]?.toUpperCase() === 'FEMALE' ? 'FEMALE' : 'MALE') as 'MALE' | 'FEMALE';
      const breed_code = parts[3]?.toUpperCase() || '';
      const birth_date = parts[4] || '';
      const weight_kg = parseFloat(parts[5]) || 0;
      const pen_code = parts[6] || '';

      const errors: string[] = [];

      if (!tag_id) {
        errors.push('رقم القرط مفقود');
      } else if (existingTags.has(tag_id.toUpperCase())) {
        errors.push(`رقم القرط (${tag_id}) مكرر ومسجل مسبقاً في القطيع`);
      } else if (seenInFileTags.has(tag_id.toUpperCase())) {
        errors.push(`رقم القرط (${tag_id}) مكرر داخل نفس الملف`);
      } else {
        seenInFileTags.add(tag_id.toUpperCase());
      }

      if (rfid_code && existingRfids.has(rfid_code.toUpperCase())) {
        errors.push(`شريحة الـ RFID (${rfid_code}) مستخدمة لرأس آخر`);
      }

      if (breed_code && !validBreeds.has(breed_code)) {
        errors.push(`رمز السلالة (${breed_code}) غير معرف بالنظام`);
      }

      return {
        tag_id,
        rfid_code,
        sex,
        breed_code,
        birth_date,
        weight_kg,
        pen_code,
        errors,
      };
    });

    setParsedRows(rows);
    setHasValidated(true);
    setIsSuccess(false);
  };

  const handleCommit = () => {
    setIsSuccess(true);
  };

  const errorCount = parsedRows.reduce((acc, r) => acc + r.errors.length, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            أداة استيراد القطيع المجمّع (Bulk Excel / CSV Import)
          </h1>
          <p className="text-sm text-slate-500">
            رفع وتدقيق أرقام الأقراط والشرائح الإلكترونية آلياً مع التحقق من عدم تكرار المعرفات
          </p>
        </div>
        <Link href="/flock">
          <Button variant="outline" size="sm">
            ← العودة لسجل القطيع
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Input panel */}
        <div className="md:col-span-1 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-bold text-slate-800">
                1. لصق أو تحميل بيانات الـ CSV
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="text-[11px] text-slate-500 leading-relaxed">
                ترتيب الأعمدة الإلزامي:
                <br />
                <code className="text-emerald-800 font-mono text-[10px] bg-slate-100 p-1 rounded block mt-1">
                  Tag_ID, RFID, Sex, BreedCode, BirthDate, Weight, PenCode
                </code>
              </div>

              <textarea
                rows={10}
                value={csvText}
                onChange={(e) => setCsvText(e.target.value)}
                className="w-full font-mono text-xs p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                placeholder="ألصق أسطر الـ CSV هنا..."
              />

              <Button
                onClick={handleValidate}
                className="w-full text-xs bg-emerald-600 hover:bg-emerald-700"
              >
                🔍 فحص وتحقق من صحة المعرفات
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Validation and Preview panel */}
        <div className="md:col-span-2 space-y-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-bold text-slate-800">
                2. نتائج التدقيق والمعاينة قبل الإدراج
              </CardTitle>
              {hasValidated && (
                <div className="flex gap-2">
                  <Badge variant={errorCount === 0 ? 'success' : 'destructive'} className="text-xs">
                    {errorCount === 0 ? 'جميع السجلات سليمة 100%' : `يوجد ${errorCount} أخطاء تمنع الحفظ`}
                  </Badge>
                </div>
              )}
            </CardHeader>

            <CardContent className="space-y-4">
              {!hasValidated ? (
                <div className="p-12 text-center text-slate-400 border border-dashed rounded-lg text-xs">
                  اضغط على زر &quot;فحص وتحقق من صحة المعرفات&quot; لبدء التدقيق البيولوجي والتقني
                </div>
              ) : (
                <>
                  <div className="overflow-x-auto max-h-[380px] border rounded-lg">
                    <table className="w-full text-right text-xs">
                      <thead className="bg-slate-100 sticky top-0 text-slate-700 font-bold">
                        <tr className="border-b">
                          <th className="p-2">رقم القرط</th>
                          <th className="p-2">الـ RFID</th>
                          <th className="p-2">الجنس</th>
                          <th className="p-2">السلالة</th>
                          <th className="p-2">الوزن</th>
                          <th className="p-2">الحظيرة</th>
                          <th className="p-2">حالة التدقيق</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {parsedRows.map((row, idx) => (
                          <tr
                            key={idx}
                            className={row.errors.length > 0 ? 'bg-rose-50/70' : 'hover:bg-slate-50'}
                          >
                            <td className="p-2 font-mono font-bold text-slate-900">{row.tag_id}</td>
                            <td className="p-2 font-mono text-slate-600">{row.rfid_code || '—'}</td>
                            <td className="p-2">
                              {row.sex === 'MALE' ? 'ذكر' : 'أنثى'}
                            </td>
                            <td className="p-2">{row.breed_code}</td>
                            <td className="p-2 font-mono">{row.weight_kg} كغ</td>
                            <td className="p-2 font-mono">{row.pen_code}</td>
                            <td className="p-2">
                              {row.errors.length === 0 ? (
                                <span className="text-emerald-700 font-bold text-[11px]">
                                  ✓ صالح للإدراج
                                </span>
                              ) : (
                                <div className="text-rose-700 font-medium text-[10px]">
                                  {row.errors.map((err, errIdx) => (
                                    <div key={errIdx}>⚠️ {err}</div>
                                  ))}
                                </div>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <div className="text-xs text-slate-500">
                      إجمالي الرؤوس في الملف: <strong>{parsedRows.length}</strong> | الرؤوس السليمة:{' '}
                      <strong className="text-emerald-700">
                        {parsedRows.filter((r) => r.errors.length === 0).length}
                      </strong>
                    </div>

                    <Button
                      onClick={handleCommit}
                      disabled={errorCount > 0 || parsedRows.length === 0}
                      className="text-xs bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50"
                    >
                      💾 حفظ واعتماد الرؤوس السليمة في قاعدة البيانات
                    </Button>
                  </div>

                  {isSuccess && (
                    <div className="p-3 bg-emerald-100 border border-emerald-300 rounded-lg text-emerald-900 text-xs font-bold text-center">
                      🎉 تم استيراد الرؤوس السليمة بنجاح إلى قاعدة بيانات المزرعة!
                    </div>
                  )}
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
