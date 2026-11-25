'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { mockAnimals, mockBreeds } from '@/lib/mock-data';
import { Animal, AnimalSex, AnimalStatus, Breed } from '@/types/livestock';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { createClient } from '@/lib/supabase/client';

export default function FlockPage() {
  const [animals, setAnimals] = useState<Animal[]>(mockAnimals);
  const [breeds, setBreeds] = useState<Breed[]>(mockBreeds);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSex, setSelectedSex] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [selectedBreed, setSelectedBreed] = useState<string>('ALL');

  useEffect(() => {
    async function fetchFlockFromDatabase() {
      try {
        const supabase = createClient();
        const [animalsRes, breedsRes] = await Promise.all([
          supabase.from('animals').select('*, breed:breeds(*), pen:pens(*), batch:batches(*)'),
          supabase.from('breeds').select('*'),
        ]);

        if (animalsRes.data && animalsRes.data.length > 0) {
          setAnimals(animalsRes.data as unknown as Animal[]);
        }
        if (breedsRes.data && breedsRes.data.length > 0) {
          setBreeds(breedsRes.data as unknown as Breed[]);
        }
      } catch (err) {
        console.error('Failed to fetch from database:', err);
      } finally {
        setIsLoading(false);
      }
    }

    fetchFlockFromDatabase();
  }, []);

  // Filter animals
  const filteredAnimals = animals.filter((animal) => {
    const matchesSearch =
      animal.tag_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (animal.rfid_code && animal.rfid_code.includes(searchTerm)) ||
      (animal.name && animal.name.includes(searchTerm));

    const matchesSex = selectedSex === 'ALL' || animal.sex === selectedSex;
    const matchesStatus = selectedStatus === 'ALL' || animal.status === selectedStatus;
    const matchesBreed = selectedBreed === 'ALL' || animal.breed_id === selectedBreed;

    return matchesSearch && matchesSex && matchesStatus && matchesBreed;
  });

  const totalHeads = animals.length;
  const totalRams = animals.filter((a) => a.sex === 'MALE' && a.status === 'ACTIVE').length;
  const totalEwes = animals.filter((a) => a.sex === 'FEMALE' && a.status === 'ACTIVE').length;
  const totalQuarantine = animals.filter((a) => a.is_quarantine || a.status === 'QUARANTINE').length;
  const totalRestricted = animals.filter((a) => a.health_status === 'WITHDRAWAL_RESTRICTED').length;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">سجل القطيع وجوازات الأصول الحية</h1>
          <p className="text-sm text-slate-500">
            إدارة المعرفات الإلكترونية (RFID والقرط البصري)، تتبع الأنساب، والحالة الصحية والإنتاجية
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/flock/import">
            <Button variant="outline" className="text-xs">
              استيراد مجمع (Excel / CSV)
            </Button>
          </Link>
          <Button className="text-xs bg-emerald-600 hover:bg-emerald-700">
            + تسجيل رأس فردي جديد
          </Button>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-4 text-right">
            <div className="text-xs text-slate-500 font-medium">إجمالي القطيع المسجل</div>
            <div className="text-2xl font-extrabold text-slate-900 mt-1 font-mono">{totalHeads}</div>
            <div className="text-[11px] text-slate-400 mt-0.5">رؤوس مفعّلة</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 text-right">
            <div className="text-xs text-slate-500 font-medium">الفحول العاملة (Rams)</div>
            <div className="text-2xl font-extrabold text-sky-600 mt-1 font-mono">{totalRams}</div>
            <div className="text-[11px] text-sky-500 mt-0.5">جاهزة للتلقيح</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 text-right">
            <div className="text-xs text-slate-500 font-medium">الأمهات والنعاج (Ewes)</div>
            <div className="text-2xl font-extrabold text-rose-600 mt-1 font-mono">{totalEwes}</div>
            <div className="text-[11px] text-rose-500 mt-0.5">قطيع التكاثر الأساسي</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 text-right">
            <div className="text-xs text-slate-500 font-medium">الحجر والعزل الصحي</div>
            <div className="text-2xl font-extrabold text-amber-600 mt-1 font-mono">{totalQuarantine}</div>
            <div className="text-[11px] text-amber-500 mt-0.5">تحت الرقابة البيطرية</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 text-right">
            <div className="text-xs text-slate-500 font-medium">حظر فترة التحريم الدوائي</div>
            <div className="text-2xl font-extrabold text-rose-700 mt-1 font-mono">{totalRestricted}</div>
            <div className="text-[11px] text-rose-600 mt-0.5">مقفل للذبح والبيع آلياً</div>
          </CardContent>
        </Card>
      </div>

      {/* Filter and Search Bar */}
      <Card>
        <CardContent className="p-4 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                بحث برقم القرط أو شريحة الـ RFID:
              </label>
              <input
                type="text"
                placeholder="أدخل رقم القرط البصري أو كود الـ RFID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full text-xs p-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                تصفية حسب الجنس:
              </label>
              <select
                value={selectedSex}
                onChange={(e) => setSelectedSex(e.target.value)}
                className="w-full text-xs p-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="ALL">الكل (ذكور وإناث)</option>
                <option value="MALE">ذكور (فحول وخراف تسمين)</option>
                <option value="FEMALE">إناث (أمهات ورخال)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                تصفية حسب السلالة:
              </label>
              <select
                value={selectedBreed}
                onChange={(e) => setSelectedBreed(e.target.value)}
                className="w-full text-xs p-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="ALL">جميع السلالات</option>
                {breeds.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name_ar}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                الحالة التشغيلية والصحية:
              </label>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="w-full text-xs p-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="ALL">جميع الحالات</option>
                <option value="ACTIVE">نشط بالقطيع (Active)</option>
                <option value="QUARANTINE">حجر صحي (Quarantine)</option>
                <option value="SOLD">مباع (Sold)</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Animal Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
          <div className="text-sm font-bold text-slate-800">
            قائمة الرؤوس المطابقة ({filteredAnimals.length})
          </div>
          <span className="text-xs text-slate-500">
            تحديث مباشر للمعرفات والأوزان
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100/75 border-b border-slate-200 text-slate-600 font-bold">
                <th className="p-3">رقم القرط (Tag ID)</th>
                <th className="p-3">شريحة الـ RFID</th>
                <th className="p-3">الاسم / التعريف</th>
                <th className="p-3">السلالة والجنس</th>
                <th className="p-3">الحظيرة الحالية</th>
                <th className="p-3">الوزن الحالي</th>
                <th className="p-3">معامل القرابة (F)</th>
                <th className="p-3">الحالة الصحية</th>
                <th className="p-3 text-center">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredAnimals.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-8 text-center text-slate-400">
                    لا توجد رؤوس مطابقة لمعايير البحث الحالية
                  </td>
                </tr>
              ) : (
                filteredAnimals.map((animal) => (
                  <tr key={animal.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-3 font-mono font-bold text-slate-900">
                      <Link
                        href={`/flock/${animal.id}`}
                        className="text-emerald-700 hover:underline flex items-center gap-1"
                      >
                        🏷️ {animal.tag_id}
                      </Link>
                    </td>

                    <td className="p-3 font-mono text-slate-500">
                      {animal.rfid_code ? (
                        <span className="bg-slate-100 px-1.5 py-0.5 rounded text-[11px]">
                          {animal.rfid_code}
                        </span>
                      ) : (
                        <span className="text-slate-400 italic">غير مربوط</span>
                      )}
                    </td>

                    <td className="p-3 font-medium text-slate-800">
                      {animal.name || 'بدون اسم'}
                    </td>

                    <td className="p-3">
                      <div className="flex items-center gap-1">
                        <span
                          className={`w-2 h-2 rounded-full ${
                            animal.sex === 'MALE' ? 'bg-sky-500' : 'bg-rose-500'
                          }`}
                        ></span>
                        <span className="text-slate-700 font-medium">
                          {animal.breed?.name_ar || 'نعيمي'}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          ({animal.sex === 'MALE' ? 'ذكر' : 'أنثى'})
                        </span>
                      </div>
                    </td>

                    <td className="p-3 text-slate-600">
                      {animal.pen_name || 'غير محدد'}
                    </td>

                    <td className="p-3 font-mono font-bold text-slate-900">
                      {animal.current_weight_kg ? `${animal.current_weight_kg} كغ` : '—'}
                    </td>

                    <td className="p-3 font-mono">
                      <span
                        className={`px-1.5 py-0.5 rounded text-[11px] font-bold ${
                          animal.inbreeding_coefficient_f >= 0.0625
                            ? 'bg-rose-100 text-rose-800'
                            : animal.inbreeding_coefficient_f > 0
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {(animal.inbreeding_coefficient_f * 100).toFixed(1)}%
                      </span>
                    </td>

                    <td className="p-3">
                      {animal.health_status === 'WITHDRAWAL_RESTRICTED' ? (
                        <Badge variant="destructive" className="text-[10px]">
                          فترة تحريم دوائي 🚫
                        </Badge>
                      ) : animal.is_quarantine ? (
                        <Badge variant="warning" className="text-[10px]">
                          حجر صحي ⚠️
                        </Badge>
                      ) : (
                        <Badge variant="success" className="text-[10px]">
                          سليم ومعتمد ✓
                        </Badge>
                      )}
                    </td>

                    <td className="p-3 text-center">
                      <Link href={`/flock/${animal.id}`}>
                        <Button variant="outline" size="sm" className="h-7 text-xs">
                          جواز الرأس
                        </Button>
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
