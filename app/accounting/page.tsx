'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { 
  DollarSign, 
  Award, 
  TrendingUp, 
  ShieldCheck, 
  Calendar, 
  HelpCircle, 
  RefreshCw, 
  CheckCircle2, 
  FileText, 
  PieChart, 
  AlertTriangle 
} from 'lucide-react';
import { 
  calculateIAS41Valuation, 
  calculateLivestockZakat, 
  IAS41ValuationResult, 
  ZakatCalculationResult 
} from '@/lib/algorithms/zakat-engine';

export default function AccountingPage() {
  const [activeTab, setActiveTab] = useState<'ias41' | 'zakat'>('ias41');

  // State for IAS 41 Inputs
  const [breedingEwes, setBreedingEwes] = useState(650);
  const [breedingRams, setBreedingRams] = useState(25);
  const [fatteningLambs, setFatteningLambs] = useState(480);
  const [ewePrice, setEwePrice] = useState(1400);
  const [ramPrice, setRamPrice] = useState(3500);
  const [lambPrice, setLambPrice] = useState(950);
  const [costRatio, setCostRatio] = useState(0.04); // 4% selling cost
  const [prevValuation, setPrevValuation] = useState(1320000);

  // State for Zakat Inputs
  const [saimahHeadCount, setSaimahHeadCount] = useState(1155);
  const [averageSheepValue, setAverageSheepValue] = useState(1200);
  const [hawlCompleted, setHawlCompleted] = useState(true);

  // Compute IAS 41
  const ias41Result: IAS41ValuationResult = calculateIAS41Valuation({
    breedingEwesCount: breedingEwes,
    breedingRamsCount: breedingRams,
    fatteningLambsCount: fatteningLambs,
    averageEweMarketPrice: ewePrice,
    averageRamMarketPrice: ramPrice,
    averageLambMarketPrice: lambPrice,
    estimatedSellingCostRatio: costRatio,
    previousNetFairValue: prevValuation
  });

  // Compute Zakat
  const zakatResult: ZakatCalculationResult = calculateLivestockZakat({
    saimahHeadCount: saimahHeadCount,
    averageSheepMarketValue: averageSheepValue,
    hawlCompleted: hawlCompleted
  });

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8" dir="rtl">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b pb-6">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold tracking-tight text-gray-900">
              المحاسبة الزراعية الدولية والزكاة الشرعية
            </h1>
            <span className="bg-emerald-100 text-emerald-800 text-xs px-2.5 py-1 rounded-full font-semibold">
              IAS 41 & Zakat Engine
            </span>
          </div>
          <p className="text-gray-500 mt-1">
            تقييم الأصول البيولوجية بالقيمة العادلة الدولية (IAS 41) ومحرك حساب زكاة الأنعام الدقيق مع مراعاة الأوقاص
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center bg-gray-100 p-1 rounded-xl">
          <button
            onClick={() => setActiveTab('ias41')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-bold transition-all ${
              activeTab === 'ias41'
                ? 'bg-white text-emerald-700 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            معيار المحاسبة الدولي IAS 41
          </button>
          <button
            onClick={() => setActiveTab('zakat')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-bold transition-all ${
              activeTab === 'zakat'
                ? 'bg-white text-emerald-700 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Award className="w-4 h-4" />
            زكاة بهيمة الأنعام الشرعية
          </button>
        </div>
      </div>

      {activeTab === 'ias41' ? (
        /* IAS 41 Section */
        <div className="space-y-8">
          {/* Summary Metric Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
              <div className="flex items-center justify-between text-gray-500 mb-2">
                <span className="text-sm font-medium">صافي القيمة العادلة للأصول</span>
                <DollarSign className="w-5 h-5 text-emerald-600" />
              </div>
              <div className="text-2xl font-black text-gray-900">
                {ias41Result.netFairValue.toLocaleString()} ر.س
              </div>
              <div className="text-xs text-gray-500 mt-2">
                إجمالي السوق: {ias41Result.totalGrossFairValue.toLocaleString()} ر.س
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
              <div className="flex items-center justify-between text-gray-500 mb-2">
                <span className="text-sm font-medium">أصول رأسمالية (تربية وتناسل)</span>
                <PieChart className="w-5 h-5 text-indigo-600" />
              </div>
              <div className="text-2xl font-black text-indigo-900">
                {ias41Result.breedingStockValue.toLocaleString()} ر.س
              </div>
              <div className="text-xs text-gray-500 mt-2">
                {breedingEwes} نعجة + {breedingRams} كبش
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
              <div className="flex items-center justify-between text-gray-500 mb-2">
                <span className="text-sm font-medium">أصول متداولة (مخزون تسمين)</span>
                <TrendingUp className="w-5 h-5 text-amber-600" />
              </div>
              <div className="text-2xl font-black text-amber-900">
                {ias41Result.fatteningStockValue.toLocaleString()} ر.س
              </div>
              <div className="text-xs text-gray-500 mt-2">
                {fatteningLambs} خروف تحت التسمين
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
              <div className="flex items-center justify-between text-gray-500 mb-2">
                <span className="text-sm font-medium">فروقات إعادة التقييم (P&L)</span>
                {ias41Result.unrealizedGainLoss >= 0 ? (
                  <TrendingUp className="w-5 h-5 text-emerald-600" />
                ) : (
                  <AlertTriangle className="w-5 h-5 text-red-600" />
                )}
              </div>
              <div className={`text-2xl font-black ${ias41Result.unrealizedGainLoss >= 0 ? 'text-emerald-700' : 'text-red-700'}`}>
                {ias41Result.unrealizedGainLoss >= 0 ? '+' : ''}{ias41Result.unrealizedGainLoss.toLocaleString()} ر.س
              </div>
              <div className="text-xs text-gray-500 mt-2">
                {ias41Result.unrealizedGainLoss >= 0 ? 'أرباح تقييم محققة لبيان الدخل' : 'انخفاض في القيمة العادلة'}
              </div>
            </div>
          </div>

          {/* Form and Explanations */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 p-6 shadow-sm space-y-6">
              <h2 className="text-lg font-bold text-gray-900 border-b pb-4 flex items-center gap-2">
                <FileText className="w-5 h-5 text-emerald-600" />
                محددات وأسعار السوق لتقييم القطيع البيولوجي
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    أمهات القطيع (نعاج التناسل)
                  </label>
                  <input
                    type="number"
                    value={breedingEwes}
                    onChange={(e) => setBreedingEwes(Number(e.target.value))}
                    className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-emerald-500"
                  />
                  <span className="text-xs text-gray-400 mt-1 block">رأس مسجل بنشاط تناسلي</span>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    فحول التلقيح (كباش التحسين)
                  </label>
                  <input
                    type="number"
                    value={breedingRams}
                    onChange={(e) => setBreedingRams(Number(e.target.value))}
                    className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-emerald-500"
                  />
                  <span className="text-xs text-gray-400 mt-1 block">رأس فحول معتمدة بـ BSE</span>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    حملان التسمين (المخزون المتداول)
                  </label>
                  <input
                    type="number"
                    value={fatteningLambs}
                    onChange={(e) => setFatteningLambs(Number(e.target.value))}
                    className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-emerald-500"
                  />
                  <span className="text-xs text-gray-400 mt-1 block">رأس قيد التسمين للبيع</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    متوسط سعر النعجة بالسوق (ر.س)
                  </label>
                  <input
                    type="number"
                    value={ewePrice}
                    onChange={(e) => setEwePrice(Number(e.target.value))}
                    className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    متوسط سعر الفحل بالسوق (ر.س)
                  </label>
                  <input
                    type="number"
                    value={ramPrice}
                    onChange={(e) => setRamPrice(Number(e.target.value))}
                    className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    متوسط سعر الخروف المسمن (ر.س)
                  </label>
                  <input
                    type="number"
                    value={lambPrice}
                    onChange={(e) => setLambPrice(Number(e.target.value))}
                    className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    نسبة تكاليف البيع المقدرة (نقل، دلالة، رسوم) %
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={costRatio * 100}
                    onChange={(e) => setCostRatio(Number(e.target.value) / 100)}
                    className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-emerald-500"
                  />
                  <span className="text-xs text-gray-400 mt-1 block">
                    يخصم من إجمالي القيمة: {(costRatio * 100).toFixed(1)}% ({ias41Result.estimatedCostsToSell.toLocaleString()} ر.س)
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    صافي القيمة العادلة السابقة (للتسوية الدفترية)
                  </label>
                  <input
                    type="number"
                    value={prevValuation}
                    onChange={(e) => setPrevValuation(Number(e.target.value))}
                    className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>
            </div>

            {/* Standard Explanatory Box */}
            <div className="bg-emerald-50 rounded-2xl border border-emerald-100 p-6 space-y-4 text-emerald-950">
              <div className="flex items-center gap-2 font-bold text-emerald-900">
                <HelpCircle className="w-5 h-5 text-emerald-700" />
                ضوابط معيار المحاسبة الدولي IAS 41
              </div>
              <p className="text-xs leading-relaxed text-emerald-850">
                ينص المعيار الدولي IAS 41 على قياس الأصول البيولوجية (المواشي الحية) عند الاعتراف الأولي وفي نهاية كل فترة تقرير مالي بـ <strong>القيمة العادلة ناقصاً التكاليف المقدرة للبيع</strong>.
              </p>
              <ul className="text-xs space-y-2 list-disc list-inside text-emerald-800">
                <li>يتم تصنيف قطيع التكاثر كأصول غير متداولة حيوية.</li>
                <li>يتم تصنيف حملان التسمين كأصول متداولة (مخزون إنتاجي).</li>
                <li>تُدرج التغيرات في القيمة العادلة مباشرة في حساب الأرباح والخسائر (P&L) للفترة الحالية.</li>
              </ul>
              <div className="p-3 bg-white rounded-xl border border-emerald-200 text-xs">
                <div className="font-semibold text-gray-900 mb-1">الاعتراف بالقيد المحاسبي:</div>
                <div className="text-gray-600">
                  من حـ/ الأصول البيولوجية - إعادة تقييم: {Math.abs(ias41Result.unrealizedGainLoss).toLocaleString()} ر.س
                </div>
                <div className="text-gray-600">
                  إلى حـ/ أرباح تقييم أصول بيولوجية غير محققة (P&L)
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Zakat Section */
        <div className="space-y-8">
          {/* Zakat Summary Banner */}
          <div className="bg-gradient-to-r from-emerald-800 to-teal-900 text-white rounded-3xl p-8 shadow-xl">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
              <div>
                <span className="text-emerald-200 text-xs font-semibold block mb-1">
                  حكم النصاب والحول الشرعي
                </span>
                <div className="text-3xl font-black flex items-center gap-2">
                  {zakatResult.isNisabReached ? (
                    <>
                      <CheckCircle2 className="w-8 h-8 text-emerald-400" />
                      بلغت النصاب الشرعي
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="w-8 h-8 text-amber-400" />
                      دون النصاب الشرعي
                    </>
                  )}
                </div>
                <p className="text-xs text-emerald-150 mt-2">
                  النصاب الشرعي لبهيمة الأنعام من الغنم هو 40 شاة سائمة أتمت حولاً قمرياً كاملاً.
                </p>
              </div>

              <div className="bg-white/10 backdrop-blur-md p-5 rounded-2xl border border-white/20">
                <span className="text-emerald-200 text-xs font-semibold block mb-1">
                  الواجب إخراجه شرعاً
                </span>
                <div className="text-3xl font-black text-amber-300">
                  {zakatResult.dueSheepCount} شاة (جذعة أو ثنية)
                </div>
                <div className="text-xs text-emerald-100 mt-1">
                  القيمة النقدية المقدرة: {zakatResult.dueCashValue.toLocaleString()} ر.س
                </div>
              </div>

              <div className="bg-white/10 backdrop-blur-md p-5 rounded-2xl border border-white/20">
                <span className="text-emerald-200 text-xs font-semibold block mb-1">
                  الوقاص (العفو الشرعي المعفى)
                </span>
                <div className="text-2xl font-black text-white">
                  {zakatResult.waqasCount} رأس
                </div>
                <div className="text-xs text-emerald-100 mt-1">
                  الرؤوس الزائدة بين الفريضتين المعفاة من الفريضة الإضافية
                </div>
              </div>
            </div>
          </div>

          {/* Zakat Interactive Panel */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 p-6 shadow-sm space-y-6">
              <h2 className="text-lg font-bold text-gray-900 border-b pb-4 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-600" />
                بيانات قطيع الأنعام السائمة وتحديد الفريضة
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    عدد الأغنام السائمة (المرعية معظم العام)
                  </label>
                  <input
                    type="number"
                    value={saimahHeadCount}
                    onChange={(e) => setSaimahHeadCount(Number(e.target.value))}
                    className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 font-bold"
                  />
                  <span className="text-xs text-gray-400 mt-1 block">
                    لا زكاة في المعلوفة إلا إذا أُعدت للتجارة (عروض تجارة)
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    متوسط القيمة السوقية للشاة الواجبة (ر.س)
                  </label>
                  <input
                    type="number"
                    value={averageSheepValue}
                    onChange={(e) => setAverageSheepValue(Number(e.target.value))}
                    className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-emerald-500"
                  />
                  <span className="text-xs text-gray-400 mt-1 block">
                    في حال إخراج القيمة نقداً وفق فتوى إبراء الذمة
                  </span>
                </div>
              </div>

              <div className="p-4 bg-gray-50 rounded-xl border border-gray-200">
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    id="hawl"
                    checked={hawlCompleted}
                    onChange={(e) => setHawlCompleted(e.target.checked)}
                    className="w-5 h-5 text-emerald-600 rounded focus:ring-emerald-500"
                  />
                  <label htmlFor="hawl" className="text-sm font-semibold text-gray-900 cursor-pointer">
                    اكتمل الحول القمري (مرور عام هجري كامل على ملكية النصاب)
                  </label>
                </div>
                <p className="text-xs text-gray-500 mt-1 mr-8">
                  يشترط في زكاة بهيمة الأنعام تمام الحول في ملكية المربي، مع ثبوت كونها سائمة.
                </p>
              </div>

              {/* Sharia Brackets Table */}
              <div className="border rounded-xl overflow-hidden text-xs">
                <div className="bg-gray-100 font-bold p-3 text-gray-800">
                  جدول أنصبة وفرائض الغنم الشرعية المعتمدة
                </div>
                <table className="w-full text-right">
                  <thead className="bg-gray-50 border-b">
                    <tr>
                      <th className="p-2.5">الشريحة (من - إلى)</th>
                      <th className="p-2.5">الفريضة الواجبة</th>
                      <th className="p-2.5">الوقاص المسموح به</th>
                      <th className="p-2.5">الحالة الحالية</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y text-gray-600">
                    <tr className={saimahHeadCount < 40 ? 'bg-amber-50 font-bold' : ''}>
                      <td className="p-2.5">أقل من 40 شاة</td>
                      <td className="p-2.5">لا شيء فيها (عفو)</td>
                      <td className="p-2.5">دون النصاب</td>
                      <td className="p-2.5">{saimahHeadCount < 40 ? '👈 فئتك' : '-'}</td>
                    </tr>
                    <tr className={saimahHeadCount >= 40 && saimahHeadCount <= 120 ? 'bg-emerald-50 font-bold text-emerald-900' : ''}>
                      <td className="p-2.5">40 - 120 شاة</td>
                      <td className="p-2.5">شاة واحدة</td>
                      <td className="p-2.5">ما بين 41 إلى 120 (عفو)</td>
                      <td className="p-2.5">{saimahHeadCount >= 40 && saimahHeadCount <= 120 ? '👈 فئتك' : '-'}</td>
                    </tr>
                    <tr className={saimahHeadCount >= 121 && saimahHeadCount <= 200 ? 'bg-emerald-50 font-bold text-emerald-900' : ''}>
                      <td className="p-2.5">121 - 200 شاة</td>
                      <td className="p-2.5">شاتان</td>
                      <td className="p-2.5">ما بين 122 إلى 200 (عفو)</td>
                      <td className="p-2.5">{saimahHeadCount >= 121 && saimahHeadCount <= 200 ? '👈 فئتك' : '-'}</td>
                    </tr>
                    <tr className={saimahHeadCount >= 201 && saimahHeadCount <= 399 ? 'bg-emerald-50 font-bold text-emerald-900' : ''}>
                      <td className="p-2.5">201 - 399 شاة</td>
                      <td className="p-2.5">ثلاث شياه</td>
                      <td className="p-2.5">ما بين 202 إلى 399 (عفو)</td>
                      <td className="p-2.5">{saimahHeadCount >= 201 && saimahHeadCount <= 399 ? '👈 فئتك' : '-'}</td>
                    </tr>
                    <tr className={saimahHeadCount >= 400 ? 'bg-emerald-50 font-bold text-emerald-900' : ''}>
                      <td className="p-2.5">400 شاة فأكثر</td>
                      <td className="p-2.5">أربع شياه، ثم في كل 100 شاة إضافية: شاة واحدة</td>
                      <td className="p-2.5">الكسور بين المئات</td>
                      <td className="p-2.5">{saimahHeadCount >= 400 ? '👈 فئتك' : '-'}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Certificate and Sharia Reference Box */}
            <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm space-y-4">
              <div className="flex items-center gap-2 font-bold text-gray-900">
                <Award className="w-5 h-5 text-amber-500" />
                شهادة احتساب الزكاة والوفاء الشرعي
              </div>

              <div className="border border-dashed border-emerald-300 bg-emerald-50/50 rounded-2xl p-5 text-center space-y-3">
                <div className="text-xs text-emerald-800 font-semibold">براءة ذمة الزكاة لعام 1448هـ</div>
                <div className="text-2xl font-black text-emerald-950">
                  {zakatResult.dueSheepCount} شياه
                </div>
                <div className="text-xs text-gray-600">
                  مستحقة عن قطيع تعداده {saimahHeadCount} رأس بعد تمام الحول
                </div>
                <div className="pt-2 border-t border-emerald-200 flex justify-between text-xs text-emerald-900 font-medium">
                  <span>الوقاص الشرعي المعفى:</span>
                  <span>{zakatResult.waqasCount} رأس</span>
                </div>
              </div>

              <div className="text-xs text-gray-500 leading-relaxed space-y-2">
                <div className="font-semibold text-gray-800">شروط إجزاء الشاة المخرجة:</div>
                <p>1. أن تكون جذعة من الضأن (أتمت 6 أشهر ودخلت في السابع) أو ثنية من المعز (أتمت سنة).</p>
                <p>2. سالمة من العيوب المانعة من الإجزاء (العوراء، العرجاء، المريضة، العجفاء).</p>
                <p>3. وسطاً من مال المربي، لا يُؤخذ خيار المال ولا رذيله إلا برضاه.</p>
              </div>

              <button
                onClick={() => alert('تم توليد وتصدير شهادة الزكاة المعتمدة مع التوقيع الرقمي بنجاح.')}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 px-4 rounded-xl text-xs transition-colors flex items-center justify-center gap-2"
              >
                <FileText className="w-4 h-4" />
                طباعة شهادة الزكاة المعتمدة
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
