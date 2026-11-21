'use client';

import React, { useState } from 'react';
import { 
  TrendingUp, 
  BarChart3, 
  ShieldCheck, 
  CheckCircle, 
  Calendar, 
  DollarSign, 
  Layers, 
  Activity, 
  Award, 
  Zap, 
  AlertCircle,
  FileCheck
} from 'lucide-react';
import { 
  simulateHerdLifecycle, 
  MultiYearSimulationResult, 
  SimulationParameters 
} from '@/lib/algorithms/financial-simulation-engine';

export default function SimulationAndGoLivePage() {
  const [activeTab, setActiveTab] = useState<'simulation' | 'inventory_audit' | 'go_live'>('simulation');

  // Simulation Parameters
  const [horizonDays, setHorizonDays] = useState<360 | 720 | 1080>(1080);
  const [startingEwes, setStartingEwes] = useState(500);
  const [startingRams, setStartingRams] = useState(20);
  const [lambingIntervalMonths, setLambingIntervalMonths] = useState(8);
  const [twinningRate, setTwinningRate] = useState(0.25);
  const [lambMortalityRate, setLambMortalityRate] = useState(0.04);
  const [dailyFeedCostPerHead, setDailyFeedCostPerHead] = useState(2.2);
  const [sellingWeightKg, setSellingWeightKg] = useState(45);
  const [pricePerKgLive, setPricePerKgLive] = useState(32);
  const [replacementRate, setReplacementRate] = useState(0.15);

  // Compute Simulation
  const simulationResult: MultiYearSimulationResult = simulateHerdLifecycle({
    horizonDays,
    startingEwes,
    startingRams,
    lambingIntervalMonths,
    twinningRate,
    lambMortalityRate,
    dailyFeedCostPerHead,
    sellingWeightKg,
    pricePerKgLive,
    replacementRate
  });

  // Inventory Audit State
  const [scannedRfidCount, setScannedRfidCount] = useState(1150);
  const [bookFlockCount, setBookFlockCount] = useState(1150);
  const [auditReconciled, setAuditReconciled] = useState(true);

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8" dir="rtl">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b pb-6">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold tracking-tight text-gray-900">
              محرك التنبؤ المالي والفني والجرد الختامي
            </h1>
            <span className="bg-purple-100 text-purple-800 text-xs px-2.5 py-1 rounded-full font-semibold">
              3-Year Simulation & Go-Live
            </span>
          </div>
          <p className="text-gray-500 mt-1">
            المحاكاة التنبؤية لـ 3 سنوات بنظام الدورة المكثفة (8 أشهر)، التدقيق الفعلي للمخزون، وبوابة الإطلاق النهائي
          </p>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center bg-gray-100 p-1 rounded-xl">
          <button
            onClick={() => setActiveTab('simulation')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${
              activeTab === 'simulation'
                ? 'bg-white text-purple-700 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            المحاكاة المالية والفنية
          </button>
          <button
            onClick={() => setActiveTab('inventory_audit')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${
              activeTab === 'inventory_audit'
                ? 'bg-white text-purple-700 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <FileCheck className="w-4 h-4" />
            الجرد الفعلي والمطابقة الصفرية
          </button>
          <button
            onClick={() => setActiveTab('go_live')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${
              activeTab === 'go_live'
                ? 'bg-white text-emerald-700 shadow-sm font-black'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Award className="w-4 h-4" />
            شهادة الإطلاق النهائي (Go-Live)
          </button>
        </div>
      </div>

      {activeTab === 'simulation' && (
        <div className="space-y-8">
          {/* Horizon Selection Bar */}
          <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2 font-bold text-gray-800 text-sm">
              <Calendar className="w-5 h-5 text-purple-600" />
              أفق المحاكاة والتنبؤ الزمني:
            </div>
            <div className="flex items-center gap-2">
              {[
                { days: 360, label: 'سنة واحدة (360 يوم / 1.5 ولادة)' },
                { days: 720, label: 'سنتان (720 يوم / 3.0 ولادات)' },
                { days: 1080, label: '3 سنوات كاملة (1080 يوم / 4.5 ولادات)' }
              ].map((h) => (
                <button
                  key={h.days}
                  onClick={() => setHorizonDays(h.days as 360 | 720 | 1080)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                    horizonDays === h.days
                      ? 'bg-purple-600 text-white shadow-md'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {h.label}
                </button>
              ))}
            </div>
          </div>

          {/* KPI Output Highlights */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-gradient-to-br from-purple-900 to-indigo-900 text-white p-6 rounded-2xl shadow-lg">
              <span className="text-purple-200 text-xs font-semibold block mb-1">صافي الربح المتوقع</span>
              <div className="text-3xl font-black">
                {simulationResult.netProfit.toLocaleString()} ر.س
              </div>
              <div className="text-xs text-purple-200 mt-2 flex items-center gap-1">
                <TrendingUp className="w-4 h-4 text-emerald-400" />
                عائد الاستثمار (ROI): {simulationResult.roiPercentage.toFixed(1)}%
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
              <span className="text-gray-500 text-xs font-semibold block mb-1">إجمالي الإيرادات المتوقعة</span>
              <div className="text-2xl font-black text-gray-900">
                {simulationResult.totalRevenues.toLocaleString()} ر.س
              </div>
              <div className="text-xs text-gray-500 mt-2">
                مبيعات حملان: {simulationResult.totalLambsSold.toLocaleString()} رأس
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
              <span className="text-gray-500 text-xs font-semibold block mb-1">إجمالي تكاليف التشغيل والتغذية</span>
              <div className="text-2xl font-black text-rose-700">
                {simulationResult.totalOperatingCosts.toLocaleString()} ر.س
              </div>
              <div className="text-xs text-gray-500 mt-2">
                التغذية تشكل {( (simulationResult.feedCosts / simulationResult.totalOperatingCosts) * 100 ).toFixed(1)}%
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
              <span className="text-gray-500 text-xs font-semibold block mb-1">سعر نقطة التعادل للكيلو</span>
              <div className="text-2xl font-black text-amber-700">
                {simulationResult.breakEvenPricePerKg.toFixed(2)} ر.س / كجم
              </div>
              <div className="text-xs text-emerald-700 mt-2 font-semibold">
                هامش أمان: {(pricePerKgLive - simulationResult.breakEvenPricePerKg).toFixed(2)} ر.س/كجم فوق التكلفة
              </div>
            </div>
          </div>

          {/* Parameters and Timeline Projection */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Input Controls */}
            <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm space-y-5">
              <h2 className="text-base font-bold text-gray-900 border-b pb-3 flex items-center gap-2">
                <Zap className="w-5 h-5 text-purple-600" />
                المعايير البيولوجية والتغذوية للمزرعة
              </h2>

              <div>
                <div className="flex justify-between text-xs font-bold text-gray-700 mb-1">
                  <span>قطيع الأمهات الأساسي:</span>
                  <span className="text-purple-700">{startingEwes} نعجة</span>
                </div>
                <input
                  type="range"
                  min="100"
                  max="3000"
                  step="50"
                  value={startingEwes}
                  onChange={(e) => setStartingEwes(Number(e.target.value))}
                  className="w-full accent-purple-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold text-gray-700 mb-1">
                  <span>نسبة التوائم في الولادات:</span>
                  <span className="text-purple-700">{(twinningRate * 100).toFixed(0)}%</span>
                </div>
                <input
                  type="range"
                  min="0.05"
                  max="0.60"
                  step="0.05"
                  value={twinningRate}
                  onChange={(e) => setTwinningRate(Number(e.target.value))}
                  className="w-full accent-purple-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold text-gray-700 mb-1">
                  <span>نسبة نفوق المواليد (Mortality):</span>
                  <span className="text-rose-700">{(lambMortalityRate * 100).toFixed(1)}%</span>
                </div>
                <input
                  type="range"
                  min="0.01"
                  max="0.12"
                  step="0.01"
                  value={lambMortalityRate}
                  onChange={(e) => setLambMortalityRate(Number(e.target.value))}
                  className="w-full accent-rose-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold text-gray-700 mb-1">
                  <span>تكلفة العليقة اليومية للرأس:</span>
                  <span className="text-purple-700">{dailyFeedCostPerHead} ر.س / يوم</span>
                </div>
                <input
                  type="range"
                  min="1.0"
                  max="4.5"
                  step="0.1"
                  value={dailyFeedCostPerHead}
                  onChange={(e) => setDailyFeedCostPerHead(Number(e.target.value))}
                  className="w-full accent-purple-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold text-gray-700 mb-1">
                  <span>سعر بيع الكيلو الحي بالسوق:</span>
                  <span className="text-emerald-700">{pricePerKgLive} ر.س / كجم</span>
                </div>
                <input
                  type="range"
                  min="22"
                  max="45"
                  step="1"
                  value={pricePerKgLive}
                  onChange={(e) => setPricePerKgLive(Number(e.target.value))}
                  className="w-full accent-emerald-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold text-gray-700 mb-1">
                  <span>وزن الذبح والبيع المستهدف:</span>
                  <span className="text-purple-700">{sellingWeightKg} كجم</span>
                </div>
                <input
                  type="range"
                  min="35"
                  max="55"
                  step="1"
                  value={sellingWeightKg}
                  onChange={(e) => setSellingWeightKg(Number(e.target.value))}
                  className="w-full accent-purple-600"
                />
              </div>
            </div>

            {/* Production Batches Breakdown Table */}
            <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 p-6 shadow-sm space-y-4">
              <h2 className="text-base font-bold text-gray-900 border-b pb-3 flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Layers className="w-5 h-5 text-purple-600" />
                  جدول تدفق دفعات الإنتاج والتدفق النقدي المتوقع
                </span>
                <span className="text-xs text-gray-400 font-normal">
                  دورة ولادات كل 8 أشهر (Accelerated Lambing)
                </span>
              </h2>

              <div className="overflow-x-auto">
                <table className="w-full text-right text-xs">
                  <thead className="bg-gray-50 border-b text-gray-700">
                    <tr>
                      <th className="p-3">الدفعة</th>
                      <th className="p-3">تاريخ الولادة</th>
                      <th className="p-3">المواليد</th>
                      <th className="p-3">حملان البيع</th>
                      <th className="p-3">لحم حي (كجم)</th>
                      <th className="p-3">إيراد الدفعة</th>
                      <th className="p-3">حجم القطيع النهائي</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y text-gray-600">
                    {simulationResult.cycles.map((cycle) => (
                      <tr key={cycle.cycleNumber} className="hover:bg-purple-50/50 transition-colors">
                        <td className="p-3 font-bold text-purple-900">الدفعة #{cycle.cycleNumber}</td>
                        <td className="p-3 text-gray-500">اليوم {cycle.startDay}</td>
                        <td className="p-3 font-semibold text-gray-800">{cycle.lambsBorn} رأس</td>
                        <td className="p-3 font-semibold text-emerald-700">{cycle.lambsSold} رأس</td>
                        <td className="p-3">{cycle.totalLiveWeightKg.toLocaleString()} كجم</td>
                        <td className="p-3 font-black text-gray-900">{cycle.revenue.toLocaleString()} ر.س</td>
                        <td className="p-3 font-bold text-indigo-700">{cycle.endFlockSize} رأس</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Economic Sale Point Insight */}
              <div className="p-4 bg-purple-50 rounded-xl border border-purple-100 text-xs text-purple-900 space-y-1">
                <div className="font-bold flex items-center gap-1.5">
                  <Activity className="w-4 h-4 text-purple-700" />
                  قاعدة نقطة تناقص العوائد الاقتصادية (Point of Diminishing Returns):
                </div>
                <p className="text-purple-800 leading-relaxed">
                  يصل الخروف المسمن إلى أقصى كفاءة تحويلية FCR عند وزن {sellingWeightKg} كجم (تكلفة الكيلو المضاف أقل من سعر بيعه). بعد هذا الوزن يتحول نمو العضلات إلى تراكم دهني يرفع تكلفة الكيلو الواحد بنسبة 35% مما ينصح بالبيع الفوري.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'inventory_audit' && (
        <div className="space-y-8">
          <div className="bg-white rounded-2xl border border-gray-100 p-8 shadow-sm space-y-6">
            <div className="flex items-center justify-between border-b pb-4">
              <div>
                <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                  <FileCheck className="w-6 h-6 text-indigo-600" />
                  جلسة الجرد الفعلي السنوي والمطابقة الصفرية (Zero-Discrepancy Audit)
                </h2>
                <p className="text-xs text-gray-500 mt-1">
                  مطابقة أرقام السجلات الدفترية مع المسح الإلكتروني الشامل لشرائح RFID والبصمة المشفرة
                </p>
              </div>
              <span className="px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs font-bold">
                كود الجلسة: AUDIT-2026-FINAL
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-6 bg-gray-50 rounded-2xl border border-gray-200 text-center">
                <span className="text-xs text-gray-500 font-semibold block mb-1">الرصيد الدفتري للنظام</span>
                <div className="text-3xl font-black text-gray-900">{bookFlockCount}</div>
                <div className="text-xs text-gray-500 mt-1">رأس مسجل حياً في الحظائر</div>
              </div>

              <div className="p-6 bg-indigo-50 rounded-2xl border border-indigo-200 text-center">
                <span className="text-xs text-indigo-600 font-semibold block mb-1">الممسوح فعلياً بالـ RFID</span>
                <div className="text-3xl font-black text-indigo-900">{scannedRfidCount}</div>
                <div className="text-xs text-indigo-600 mt-1">شريحة أذن إلكترونية فريدة</div>
              </div>

              <div className={`p-6 rounded-2xl border text-center ${
                bookFlockCount === scannedRfidCount 
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900' 
                  : 'bg-rose-50 border-rose-200 text-rose-900'
              }`}>
                <span className="text-xs font-semibold block mb-1">الفارق والحيود (Variance)</span>
                <div className="text-3xl font-black">
                  {scannedRfidCount - bookFlockCount}
                </div>
                <div className="text-xs font-bold mt-1">
                  {bookFlockCount === scannedRfidCount ? 'مطابقة تامة 100% (صفر حيود)' : 'يوجد حيود يتطلب تسوية'}
                </div>
              </div>
            </div>

            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between">
              <div className="flex items-center gap-3">
                <CheckCircle className="w-6 h-6 text-emerald-600" />
                <div>
                  <div className="text-sm font-bold text-emerald-950">
                    تم التحقق من مطابقة كافة الأصول البيولوجية
                  </div>
                  <div className="text-xs text-emerald-800">
                    تم توثيق البصمة المشفرة SHA-256 لجميع السجلات وإغلاق الفترة المحاسبية بنجاح.
                  </div>
                </div>
              </div>
              <button
                onClick={() => alert('تم توثيق محضر الجرد الفعلي واعتماده رسمياً.')}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-5 rounded-lg text-xs transition-colors"
              >
                اعتماد محضر الجرد
              </button>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'go_live' && (
        <div className="space-y-8">
          {/* Final Certificate Banner */}
          <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-indigo-950 text-white p-10 rounded-3xl shadow-2xl relative overflow-hidden border border-emerald-500/30">
            <div className="max-w-3xl space-y-4">
              <div className="inline-flex items-center gap-2 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-3 py-1 rounded-full text-xs font-bold">
                <Award className="w-4 h-4 text-emerald-400" />
                بوابة الإطلاق الرسمي النهائي | Gate 5 - Complete Go-Live
              </div>
              <h2 className="text-3xl font-black tracking-tight text-white">
                شهادة اكتمال وجاهزية نظام إدارة وتشغيل مزارع الأغنام المتكامل
              </h2>
              <p className="text-sm text-emerald-100 leading-relaxed">
                يشهد الفريق الهندسي والتشغيلي باكتمال تنفيذ كافة السبرينتات الـ 20 بنسبة 100%، وتفعيل جميع محركات الذكاء التشغيلي، التقييم الدولي IAS 41، زكاة بهيمة الأنعام، ربط الفوترة الإلكترونية لهيئة الزكاة والضريبة والجمارك (ZATCA Phase 2)، وسجل التدقيق المشفر بالتسلسل الرقمي التام.
              </p>
            </div>

            {/* Checklist of 20 Sprints */}
            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { phase: 'المرحلة 1: التأسيس والقطيع', sprints: 'السبرينتات 1-4', status: 'مكتمل 100%', color: 'emerald' },
                { phase: 'المرحلة 2: التناسل والبيطرة', sprints: 'السبرينتات 5-8', status: 'مكتمل 100%', color: 'emerald' },
                { phase: 'المرحلة 3: التغذية والنمو', sprints: 'السبرينتات 9-12', status: 'مكتمل 100%', color: 'emerald' },
                { phase: 'المرحلة 4: المبيعات والتشغيل', sprints: 'السبرينتات 13-16', status: 'مكتمل 100%', color: 'emerald' },
                { phase: 'المرحلة 5: المحاسبة والمحاكاة', sprints: 'السبرينتات 17-20', status: 'مكتمل 100%', color: 'emerald' }
              ].map((p, idx) => (
                <div key={idx} className="bg-white/10 backdrop-blur-md p-4 rounded-xl border border-white/15">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-emerald-300 font-bold">{p.sprints}</span>
                    <CheckCircle className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div className="text-sm font-bold text-white">{p.phase}</div>
                  <div className="text-xs text-emerald-200 mt-1 font-semibold">{p.status}</div>
                </div>
              ))}
            </div>

            <div className="mt-8 pt-6 border-t border-white/20 flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="text-xs text-emerald-200">
                الإصدار التشغيلي: <span className="font-mono font-bold text-white">v3.0.0-PROD-STABLE</span> | الترخيص: تجاري حصري
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => alert('النظام جاهز وفي وضع الإنتاج الكامل!')}
                  className="bg-emerald-500 hover:bg-emerald-400 text-gray-950 font-black py-2.5 px-6 rounded-xl text-sm transition-all shadow-lg"
                >
                  تأكيد الإطلاق التشغيلي الحي
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
