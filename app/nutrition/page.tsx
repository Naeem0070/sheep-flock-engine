'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { FeedItem, RationRecipe, DailyFeedingOrder } from '@/types/nutrition';
import { calculateAcidosisRisk } from '@/lib/algorithms/feed-transition-engine';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export default function NutritionPage() {
  const [activeTab, setActiveTab] = useState<'RECIPES' | 'STOCKS' | 'ORDERS'>('RECIPES');

  const [feedItems] = useState<FeedItem[]>([
    {
      id: 'fi-01',
      code: 'FEED-BARLEY',
      name_ar: 'حبوب الشعير المحلي المدروش',
      feed_type: 'CONCENTRATE',
      dry_matter_pct: 89.0,
      crude_protein_pct: 11.5,
      metabolizable_energy_mj_kg: 12.2,
      effective_ndf_pct: 14.0,
      current_cost_per_kg: 1.15,
      current_stock_kg: 18500,
    },
    {
      id: 'fi-02',
      code: 'FEED-CORN',
      name_ar: 'حبوب الذرة الصفراء المجروشة',
      feed_type: 'CONCENTRATE',
      dry_matter_pct: 88.0,
      crude_protein_pct: 9.0,
      metabolizable_energy_mj_kg: 13.5,
      effective_ndf_pct: 8.0,
      current_cost_per_kg: 1.35,
      current_stock_kg: 12000,
    },
    {
      id: 'fi-03',
      code: 'FEED-SOYA',
      name_ar: 'كسب فول الصويا 44% (Soybean Meal)',
      feed_type: 'CONCENTRATE',
      dry_matter_pct: 90.0,
      crude_protein_pct: 44.0,
      metabolizable_energy_mj_kg: 12.8,
      effective_ndf_pct: 10.0,
      current_cost_per_kg: 2.30,
      current_stock_kg: 6400,
    },
    {
      id: 'fi-04',
      code: 'FEED-ALFALFA-HAY',
      name_ar: 'دريس برسيم معمر صافي (Alfalfa Hay)',
      feed_type: 'FORAGE_ROUGHAGE',
      dry_matter_pct: 90.0,
      crude_protein_pct: 18.0,
      metabolizable_energy_mj_kg: 9.2,
      effective_ndf_pct: 38.0,
      current_cost_per_kg: 1.60,
      current_stock_kg: 24000,
    },
    {
      id: 'fi-05',
      code: 'FEED-BICARB',
      name_ar: 'بيكربونات الصوديوم (Rumen Buffer)',
      feed_type: 'MINERAL_PREMIX',
      dry_matter_pct: 99.0,
      crude_protein_pct: 0.0,
      metabolizable_energy_mj_kg: 0.0,
      effective_ndf_pct: 0.0,
      current_cost_per_kg: 2.80,
      current_stock_kg: 1200,
    },
  ]);

  const [recipes] = useState<RationRecipe[]>([
    {
      id: 'rec-01',
      farm_id: '11111111-1111-1111-1111-111111111111',
      code: 'REC-FAT-FINISH-85',
      name: 'عليقة إنهاء التسمين المركز (85% مركز / 15% دريس)',
      target_category: 'FATTENING_FINISHING',
      calculated_cp_pct: 14.5,
      calculated_me_mj_kg: 12.4,
      calculated_endf_pct: 17.5,
      cost_per_ton: 1480,
      is_active: true,
      notes: 'تحتاج بيكربونات صوديوم 15 كغ/طن لتفادي حموضة الكرش الحادة.',
    },
    {
      id: 'rec-02',
      farm_id: '11111111-1111-1111-1111-111111111111',
      code: 'REC-GROWTH-70',
      name: 'عليقة نمو وتطوير الهيكل (70% مركز / 30% دريس)',
      target_category: 'FATTENING_GROWTH',
      calculated_cp_pct: 16.8,
      calculated_me_mj_kg: 11.6,
      calculated_endf_pct: 22.8,
      cost_per_ton: 1540,
      is_active: true,
      notes: 'مثالية للحملان المفطومة حديثاً بوزن 20 إلى 35 كغ.',
    },
    {
      id: 'rec-03',
      farm_id: '11111111-1111-1111-1111-111111111111',
      code: 'REC-LATE-GESTATION',
      name: 'عليقة أمهات أواخر الحمل والتوائم',
      target_category: 'LATE_GESTATION',
      calculated_cp_pct: 15.0,
      calculated_me_mj_kg: 11.8,
      calculated_endf_pct: 26.5,
      cost_per_ton: 1590,
      is_active: true,
      notes: 'تمنع تسمم الحمل وتحفز تكوين اللبأ عالي الجودة.',
    },
  ]);

  const [orders] = useState<DailyFeedingOrder[]>([
    {
      id: 'ord-01',
      farm_id: '11111111-1111-1111-1111-111111111111',
      pen_id: 'p2222222-2222-2222-2222-222222222201',
      pen_code: 'PEN-F1-01',
      recipe_id: 'rec-01',
      recipe_name: 'عليقة إنهاء التسمين المركز',
      order_date: '2026-11-21',
      head_count: 140,
      allocated_kg_per_head: 1.85,
      total_batch_kg: 259.0,
      transition_day: 14,
      acidosis_risk_level: 'HIGH_DANGEROUS',
      buffer_added_sodium_bicarbonate_kg: 3.8,
      status: 'MIXED',
    },
    {
      id: 'ord-02',
      farm_id: '11111111-1111-1111-1111-111111111111',
      pen_id: 'p1111111-1111-1111-1111-111111111101',
      pen_code: 'PEN-A1-01',
      recipe_id: 'rec-03',
      recipe_name: 'عليقة أمهات أواخر الحمل',
      order_date: '2026-11-21',
      head_count: 85,
      allocated_kg_per_head: 1.6,
      total_batch_kg: 136.0,
      transition_day: 0,
      acidosis_risk_level: 'LOW_SAFE',
      buffer_added_sodium_bicarbonate_kg: 0.0,
      status: 'DELIVERED_TO_PEN',
    },
  ]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            محرك التغذية، خلطات العلائق، ومكافحة حموضة الكرش
          </h1>
          <p className="text-sm text-slate-500">
            حساب الاحتياجات الغذائية (طاقة ME وبروتين CP)، صوامع الأعلاف، والجدول الإلزامي للتدرج الغذائي
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/nutrition/feed-transition">
            <Button className="text-xs bg-amber-600 hover:bg-amber-700 font-bold">
              ⚡ بروتوكول التدرج الغذائي (14 يوماً)
            </Button>
          </Link>
          <Button variant="outline" size="sm" className="text-xs">
            + إنشاء تركيبة عليقة جديدة
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 gap-2 text-sm font-semibold">
        <button
          onClick={() => setActiveTab('RECIPES')}
          className={`pb-3 px-4 border-b-2 transition-colors ${
            activeTab === 'RECIPES'
              ? 'border-emerald-600 text-emerald-700 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          تركيبات وخلطات العلائق القياسية
        </button>

        <button
          onClick={() => setActiveTab('ORDERS')}
          className={`pb-3 px-4 border-b-2 transition-colors ${
            activeTab === 'ORDERS'
              ? 'border-emerald-600 text-emerald-700 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          أوامر الخلط والتغذية اليومية للحظائر
        </button>

        <button
          onClick={() => setActiveTab('STOCKS')}
          className={`pb-3 px-4 border-b-2 transition-colors ${
            activeTab === 'STOCKS'
              ? 'border-emerald-600 text-emerald-700 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          مستودعات الأعلاف وصوامع التخزين
        </button>
      </div>

      {/* Tab 1: Recipes & Acidosis Risk */}
      {activeTab === 'RECIPES' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {recipes.map((recipe) => {
              const acidosisEval = calculateAcidosisRisk(
                recipe.calculated_endf_pct,
                recipe.code.includes('85') ? 85 : 70
              );

              return (
                <Card key={recipe.id} className="border border-slate-200 shadow-sm text-right">
                  <CardHeader className="p-4 pb-2 bg-slate-50 border-b flex flex-row items-center justify-between">
                    <div>
                      <span className="font-mono text-xs bg-slate-200 px-2 py-0.5 rounded font-bold text-slate-800">
                        {recipe.code}
                      </span>
                      <CardTitle className="text-sm font-extrabold text-slate-900 mt-1">
                        {recipe.name}
                      </CardTitle>
                    </div>
                    <Badge variant={recipe.is_active ? 'success' : 'outline'}>
                      {recipe.is_active ? 'معتمدة' : 'مسودة'}
                    </Badge>
                  </CardHeader>

                  <CardContent className="p-4 space-y-3 text-xs">
                    {/* Nutrient Specs */}
                    <div className="grid grid-cols-3 gap-2 font-mono text-center">
                      <div className="p-2 bg-slate-50 rounded border">
                        <span className="text-[10px] text-slate-400 block font-sans">البروتين الخام</span>
                        <strong className="text-sm text-emerald-800">{recipe.calculated_cp_pct}%</strong>
                      </div>

                      <div className="p-2 bg-slate-50 rounded border">
                        <span className="text-[10px] text-slate-400 block font-sans">طاقة الاستقلاب</span>
                        <strong className="text-sm text-sky-800">{recipe.calculated_me_mj_kg} MJ</strong>
                      </div>

                      <div className="p-2 bg-slate-50 rounded border">
                        <span className="text-[10px] text-slate-400 block font-sans">الألياف eNDF</span>
                        <strong className="text-sm text-amber-800">{recipe.calculated_endf_pct}%</strong>
                      </div>
                    </div>

                    {/* Acidosis Risk Box */}
                    <div
                      className={`p-2.5 rounded-lg border text-[11px] leading-relaxed ${
                        acidosisEval.risk_level === 'HIGH_DANGEROUS'
                          ? 'bg-rose-50 border-rose-200 text-rose-900'
                          : acidosisEval.risk_level === 'MODERATE'
                          ? 'bg-amber-50 border-amber-200 text-amber-900'
                          : 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      }`}
                    >
                      <div className="flex justify-between items-center mb-1 font-bold">
                        <span>مؤشر حموضة الكرش:</span>
                        <span>{acidosisEval.rumen_ph_expected}</span>
                      </div>
                      <p>{acidosisEval.verdict_ar}</p>
                    </div>

                    <div className="flex justify-between items-center pt-2 border-t border-slate-100 font-mono text-xs">
                      <span className="text-slate-500">التكلفة للطن:</span>
                      <strong className="text-sm font-bold text-slate-900">
                        {recipe.cost_per_ton} ر.س / طن
                      </strong>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab 2: Daily Feeding Orders */}
      {activeTab === 'ORDERS' && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base font-bold text-slate-800">
              أوامر خلط وتوزيع الأعلاف اليومية بحسب الحظائر
            </CardTitle>
            <span className="text-xs text-slate-500">حساب آلي لوزن الوجبة وحاصرات الحموضة</span>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead className="bg-slate-100 text-slate-700 font-bold border-b">
                  <tr>
                    <th className="p-3">الحظيرة</th>
                    <th className="p-3">الخلطة المخصصة</th>
                    <th className="p-3">عدد الرؤوس</th>
                    <th className="p-3">المخصص / رأس</th>
                    <th className="p-3">إجمالي وزن الوجبة</th>
                    <th className="p-3">يوم التدرج</th>
                    <th className="p-3">بيكربونات الصوديوم</th>
                    <th className="p-3">حالة التنفيذ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {orders.map((o) => (
                    <tr key={o.id} className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-bold text-slate-900">{o.pen_code}</td>
                      <td className="p-3 font-semibold text-slate-800">{o.recipe_name}</td>
                      <td className="p-3 font-mono font-bold text-slate-800">{o.head_count} رأس</td>
                      <td className="p-3 font-mono text-slate-600">{o.allocated_kg_per_head} كغ</td>
                      <td className="p-3 font-mono font-extrabold text-emerald-800 text-sm">
                        {o.total_batch_kg} كغ
                      </td>
                      <td className="p-3 font-mono">
                        {o.transition_day > 0 ? (
                          <span className="bg-amber-100 text-amber-800 px-2 py-0.5 rounded text-[10px] font-bold">
                            يوم {o.transition_day} / 14
                          </span>
                        ) : (
                          'مستقر'
                        )}
                      </td>
                      <td className="p-3 font-mono font-bold text-slate-700">
                        {o.buffer_added_sodium_bicarbonate_kg > 0
                          ? `+ ${o.buffer_added_sodium_bicarbonate_kg} كغ`
                          : '0'}
                      </td>
                      <td className="p-3">
                        <Badge
                          variant={o.status === 'DELIVERED_TO_PEN' ? 'success' : 'warning'}
                          className="text-[10px]"
                        >
                          {o.status === 'DELIVERED_TO_PEN' ? 'تمت التغذية في المعالف ✓' : 'تم الخلط بالمستودع ⏳'}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tab 3: Feed Stocks */}
      {activeTab === 'STOCKS' && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-bold text-slate-800">
              المخزون الحالي للأعلاف ومستودعات الصوامع
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead className="bg-slate-100 text-slate-700 font-bold border-b">
                  <tr>
                    <th className="p-3">كود المادة</th>
                    <th className="p-3">اسم المادة العلفية</th>
                    <th className="p-3">التصنيف الغذائي</th>
                    <th className="p-3">المادة الجافة DM</th>
                    <th className="p-3">البروتين CP</th>
                    <th className="p-3">طاقة ME</th>
                    <th className="p-3">الألياف eNDF</th>
                    <th className="p-3">سعر الكيلو</th>
                    <th className="p-3">الرصيد بالمستودع</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {feedItems.map((fi) => (
                    <tr key={fi.id} className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-bold text-slate-900">{fi.code}</td>
                      <td className="p-3 font-extrabold text-slate-800">{fi.name_ar}</td>
                      <td className="p-3">
                        <Badge variant="outline" className="text-[10px]">
                          {fi.feed_type}
                        </Badge>
                      </td>
                      <td className="p-3 font-mono text-slate-600">{fi.dry_matter_pct}%</td>
                      <td className="p-3 font-mono font-bold text-emerald-800">{fi.crude_protein_pct}%</td>
                      <td className="p-3 font-mono font-bold text-sky-800">
                        {fi.metabolizable_energy_mj_kg} MJ
                      </td>
                      <td className="p-3 font-mono text-amber-800">{fi.effective_ndf_pct}%</td>
                      <td className="p-3 font-mono text-slate-900">{fi.current_cost_per_kg} ر.س</td>
                      <td className="p-3 font-mono font-black text-indigo-700 text-sm">
                        {fi.current_stock_kg.toLocaleString()} كغ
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
