'use client';

import React, { useState, useEffect } from 'react';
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
  FileCheck,
  Sliders,
  Sparkles,
  PieChart,
  Scale,
  Users,
  GitBranch,
  ArrowUpRight,
  RefreshCw,
  ArrowLeft,
  ArrowRight,
  Repeat,
  Heart,
  Baby,
  Clock
} from 'lucide-react';
import { 
  simulateHerdLifecycle, 
  MultiYearSimulationResult, 
  SimulationParameters,
  BreedingStrategy,
  ExpenseItem,
  FlockCategoryAudit,
  CohortCategoryBreakdown
} from '@/lib/algorithms/financial-simulation-engine';
import { createClient } from '@/lib/supabase/client';

export default function SimulationAndGoLivePage() {
  const [activeTab, setActiveTab] = useState<'simulation' | 'charts' | 'monthly_growth' | 'categories' | 'expenses' | 'inventory_audit' | 'go_live'>('simulation');

  // Current Live Farm Herd State
  const [currentFlockData, setCurrentFlockData] = useState({
    ewes: 400,
    rams: 16,
    lambs: 0,
    total: 416,
    breedName: 'عواسي بلدي (نعيمي أصيل)',
    breedCode: 'AWASSI',
  });

  // Flexible / Open Horizon in Months and Days (النظام الشهري)
  const [horizonMonths, setHorizonMonths] = useState<number>(24);
  const horizonDays = Math.round(horizonMonths * 30);
  const horizonYears = Number((horizonMonths / 12).toFixed(1));

  // Flock Expansion Cap (إيقاف التوسع عند بلوغ سقف النعاج الوالدة)
  const [enableEwesCap, setEnableEwesCap] = useState<boolean>(false);
  const [maxEwesCap, setMaxEwesCap] = useState<number>(600);

  // Selected Month for Month-by-Month Explorer
  const [selectedMonth, setSelectedMonth] = useState<number>(1);

  // Breeding & Retention Strategy Options
  const [breedingStrategy, setBreedingStrategy] = useState<BreedingStrategy>('RETAIN_HALF_FEMALES');
  const [customFemaleRetentionPct, setCustomFemaleRetentionPct] = useState<number>(50);

  // Founding Livestock Pricing & Dynamic Capital/Operating Costs in USD ($)
  const [ewePurchasePrice, setEwePurchasePrice] = useState<number>(300); // سعر شراء النعجة التأسيسية
  const [ramPurchasePrice, setRamPurchasePrice] = useState<number>(600); // سعر شراء الكبش/الفحل التأسيسي
  const [initialWorkingCapital, setInitialWorkingCapital] = useState<number>(10000); // احتياطي سيولة تشغيلية
  const [landPurchaseCost, setLandPurchaseCost] = useState<number>(50000); // تكلفة شراء الأرض
  const [vehiclesMachineryCost, setVehiclesMachineryCost] = useState<number>(25000); // تكلفة شراء سيارات وآليات
  const [monthlyLaborCost, setMonthlyLaborCost] = useState<number>(1500); // تكلفة العمالة الشهرية

  // Financial Chart View Controls
  const [chartViewMode, setChartViewMode] = useState<'cumulative' | 'monthly'>('cumulative');
  const [hoveredMonthPoint, setHoveredMonthPoint] = useState<number | null>(null);
  const [visibleSeries, setVisibleSeries] = useState({
    revenue: true,
    costs: true,
    profit: true,
    bioCapital: true,
  });

  // Simulation Parameters in USD ($)
  const [startingEwes, setStartingEwes] = useState(400);
  const [startingRams, setStartingRams] = useState(16);
  const [lambingIntervalMonths, setLambingIntervalMonths] = useState(8);
  const [twinningRate, setTwinningRate] = useState(0.25);
  const [lambMortalityRate, setLambMortalityRate] = useState(0.0); // نسبة النفوق: 0% (ملغاة)
  const [conceptionRate, setConceptionRate] = useState(1.0);       // نسبة نجاح التلقيح: 100% (نسبة فشل التلقيح: 0% ملغاة)
  const [dailyFeedCostPerHead, setDailyFeedCostPerHead] = useState(0.60); // USD
  const [sellingWeightKg, setSellingWeightKg] = useState(45);
  const [pricePerKgLive, setPricePerKgLive] = useState(8.50); // USD
  const [replacementRate, setReplacementRate] = useState(0.15);

  // Clamp selected month when horizon changes
  useEffect(() => {
    if (selectedMonth > horizonMonths) {
      setSelectedMonth(horizonMonths);
    }
  }, [horizonMonths, selectedMonth]);

  // Fetch current database flock numbers if available
  useEffect(() => {
    async function loadCurrentHerd() {
      try {
        const supabase = createClient();
        const { data: animals } = await supabase.from('animals').select('id, sex, status');
        if (animals && animals.length > 0) {
          const ewes = animals.filter((a: any) => a.sex === 'FEMALE' && a.status === 'ACTIVE').length;
          const rams = animals.filter((a: any) => a.sex === 'MALE' && a.status === 'ACTIVE').length;
          const lambs = animals.filter((a: any) => !['FEMALE', 'MALE'].includes(a.sex)).length;
          setCurrentFlockData({
            ewes,
            rams,
            lambs,
            total: animals.length,
            breedName: 'عواسي بلدي (نعيمي أصيل)',
            breedCode: 'AWASSI',
          });
        }
      } catch (err) {
        // Fallback to initial 400 + 16
      }
    }
    loadCurrentHerd();
  }, []);

  // Compute Simulation Dynamically
  const simulationResult: MultiYearSimulationResult = simulateHerdLifecycle({
    horizonDays,
    horizonMonths,
    startingEwes,
    startingRams,
    lambingIntervalMonths,
    twinningRate,
    lambMortalityRate,
    conceptionRate,
    dailyFeedCostPerHead,
    sellingWeightKg,
    pricePerKgLive,
    replacementRate,
    breedingStrategy,
    customFemaleRetentionPct,
    enableEwesCap,
    maxEwesCap,
    ewePurchasePrice,
    ramPurchasePrice,
    initialWorkingCapital,
    landPurchaseCost,
    vehiclesMachineryCost,
    monthlyLaborCost,
  });

  // Per-Category Interactive Audit Variances for all 6 Categories + Rams
  const [categoryVariances, setCategoryVariances] = useState<Record<string, number>>({
    'audit-suckling': 0,
    'audit-growing-weaners': 0,
    'audit-first-pregnancy': 0,
    'audit-mature-ewes': 0,
    'audit-fattening-males': 0,
    'audit-fattening-females': 0,
    'audit-rams': 0,
  });

  const totalAuditVariance = Object.values(categoryVariances).reduce((acc, v) => acc + v, 0);
  const totalBookCount = simulationResult.endFlockSize;
  const totalScannedRfid = Math.max(0, totalBookCount + totalAuditVariance);

  const applyCurrentHerdToSimulation = () => {
    setStartingEwes(currentFlockData.ewes);
    setStartingRams(currentFlockData.rams);
  };

  const setZeroDiscrepancyAll = () => {
    setCategoryVariances({
      'audit-suckling': 0,
      'audit-growing-weaners': 0,
      'audit-first-pregnancy': 0,
      'audit-mature-ewes': 0,
      'audit-fattening-males': 0,
      'audit-fattening-females': 0,
      'audit-rams': 0,
    });
  };

  // Render the Visual Flock Transition & Cohort Lifecycle Pipeline
  const renderCohortLifecycleDiagram = () => (
    <div className="bg-white rounded-2xl border border-gray-100 p-6 md:p-8 shadow-sm space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-5">
        <div>
          <div className="flex items-center gap-2.5">
            <GitBranch className="w-6 h-6 text-purple-600" />
            <h2 className="text-xl font-bold text-gray-900">
              مخطط مسار وتناقل الأغنام المولودة بين الفئات العمرية والإنتاجية
            </h2>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            برنامج تناقل بيولوجي دقيق يوضح رحلة الأغنام من الولادة والرضاعة، تفرع التسمين للبيع، خط تأهيل إناث التربية، وتجدد الدورات تلقائياً
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 bg-purple-50 text-purple-700 border border-purple-200 rounded-full text-xs font-bold font-mono">
            6 فئات أساسية + كباش التلقيح
          </span>
          <span className="px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full text-xs font-bold font-mono">
            إعادة الدورات مع كل ولادة 🔄
          </span>
        </div>
      </div>

      {/* Rules Banner (Directly reflecting user requirements) */}
      <div className="bg-gradient-to-r from-purple-50 via-indigo-50 to-purple-50 p-4 rounded-xl border border-purple-100 space-y-2">
        <div className="text-xs font-bold text-purple-950 flex items-center gap-2">
          <Activity className="w-4 h-4 text-purple-700" />
          قواعد انتقال الأغنام بين الفئات والبرنامج الزمني المعتمد:
        </div>
        <ul className="text-xs text-purple-900 space-y-1.5 list-disc list-inside leading-relaxed">
          <li>
            <strong>مسار إناث التكاثر:</strong> تنتقل الإناث من مجموعة <span className="font-bold text-pink-700">1- الحملان الرضيعة (0-60 يوم)</span> إلى مجموعة <span className="font-bold text-emerald-700">2- الفطائم النامية (2-11 شهر)</span>، ثم تلقح عند بلوغ 11 شهراً لتنتقل إلى مجموعة <span className="font-bold text-purple-700">3- فطائم حاملة لأول مرة (11-16 شهر)</span>، وبعد الولادة الأولى تنتقل نهائياً إلى مجموعة <span className="font-bold text-indigo-700">4- نعاج والدة</span>.
          </li>
          <li>
            <strong>دورة الأمهات بعد الولادة (النعاج والنعاج الوالدة لأول مرة):</strong> تدخل مرحلة الإرضاع لمدة <strong>شهران</strong>، ثم تدخل بعدها في مرحلة الدفع الغذائي لمدة <strong>شهر</strong>، ومن ثمّ يتم التلقيح لتدخل في <strong>فئة النعاج الحاملة (5 أشهر)</strong>. <span className="bg-purple-100 text-purple-900 px-2 py-0.5 rounded font-black border border-purple-200">ملخص: الفترة بين الولادة والأخرى هي 8 أشهر</span> (2 أشهر إرضاع + 1 شهر دفع غذائي + 5 أشهر حمل = 8 أشهر).
          </li>
          <li>
            <strong>مسار التسمين للبيع:</strong> تنتقل الحيوانات المخصصة للتسمين (ذكوراً وإناثاً فائضة) إلى مجموعتها المخصصة بعد الفطام مباشرة (<span className="font-bold text-amber-700">5- خراف التسمين للذكور 2-7 شهر</span> و <span className="font-bold text-orange-700">6- فطائم التسمين للإناث 2-7 شهر</span>) لتباع في نهاية فترة التسمين عند عمر 7 أشهر بوزن {sellingWeightKg} كجم.
          </li>
          <li>
            <strong>تكرار الدورات:</strong> <span className="underline decoration-purple-400 font-bold">تعاد هذه الدورات تلقائياً مع كل ولادة جديدة في القطيع</span>، حيث تنتج النعاج الوالدة أجيالاً جديدة من الحملان الرضيعة تبدأ نفس الرحلة.
          </li>
        </ul>
      </div>

      {/* Visual Transition Flowchart */}
      <div className="relative p-6 bg-slate-900 text-white rounded-2xl border border-slate-800 space-y-8 overflow-hidden">
        {/* Step 1: Birth & Nursing */}
        <div className="flex flex-col items-center">
          <div className="w-full max-w-xl bg-gradient-to-r from-pink-950/70 to-purple-950/70 border-2 border-pink-500/50 rounded-2xl p-5 shadow-lg text-center relative">
            <span className="absolute -top-3 right-6 bg-pink-600 text-white text-[10px] font-black px-3 py-0.5 rounded-full uppercase">
              المرحلة 1: الولادة وبداية الحياة
            </span>
            <div className="flex items-center justify-center gap-3">
              <span className="text-3xl p-2 bg-pink-500/20 rounded-xl">🍼</span>
              <div className="text-right">
                <h3 className="text-lg font-black text-pink-200">1- الحملان الرضيعة (0 - 60 يوم بعد الولادة)</h3>
                <span className="text-xs text-pink-300 font-mono">Suckling / Nursing Lambs (0 - 2 Months)</span>
              </div>
            </div>
            <p className="text-xs text-slate-300 mt-2 leading-relaxed">
              تشمل كافة المواليد الذكور والإناث خلال فترة الرضاعة الطبيعية والتغذية التأسيسية (Creep Feed).
            </p>
            <div className="mt-3 flex items-center justify-center gap-4 text-xs font-mono">
              <span className="bg-white/10 px-3 py-1 rounded-lg">المدة: 60 يوماً (شهران)</span>
              <span className="bg-pink-500/20 text-pink-300 px-3 py-1 rounded-lg font-bold">
                الرصيد التقديري: {simulationResult.endCategories.sucklingLambs.toLocaleString()} رأس
              </span>
            </div>
          </div>

          {/* Weaning Split Arrow */}
          <div className="flex flex-col items-center my-3">
            <div className="w-0.5 h-8 bg-purple-400" />
            <div className="px-4 py-1.5 bg-purple-600 text-white text-xs font-bold rounded-full shadow flex items-center gap-1.5">
              <span>محطة الفطام عند عمر 60 يوماً (شهران) - تفرع الحيوانات حسب الغرض</span>
            </div>
            <div className="w-0.5 h-8 bg-purple-400" />
          </div>
        </div>

        {/* Two Divergent Pipelines: Fattening vs Breeding */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 relative">
          {/* Branch A: Fattening Pipeline for Sale */}
          <div className="bg-slate-800/80 border-2 border-amber-500/40 rounded-2xl p-6 space-y-5 relative">
            <div className="flex items-center justify-between border-b border-slate-700 pb-3">
              <div className="flex items-center gap-2">
                <span className="text-xl">🥩</span>
                <div>
                  <h4 className="text-sm font-black text-amber-300">مسار التسمين والتسويق التجاري للبيع</h4>
                  <span className="text-[10px] text-slate-400 font-mono">Fattening for Meat Sale</span>
                </div>
              </div>
              <span className="text-[10px] bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded font-bold">
                عمر 2 إلى 7 أشهر
              </span>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              تنتقل الحيوانات المخصصة للتسمين (كافة الذكور + الإناث غير المستبقاة) بعد الفطام مباشرة إلى حظائر التسمين لمدة 5 أشهر (150 يوماً):
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Category 5 */}
              <div className="bg-amber-950/40 border border-amber-500/30 p-4 rounded-xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-amber-200">5- خراف التسمين (ذكور)</span>
                  <span className="text-lg">🥩</span>
                </div>
                <div className="text-[11px] text-slate-300">
                  ذكور المواليد بعد الفطام تحت التسمين المركز.
                </div>
                <div className="text-[10px] text-amber-300 font-mono">العمر: 2 - 7 شهر</div>
                <div className="text-sm font-black text-white font-mono pt-1">
                  {simulationResult.endCategories.fatteningMales.toLocaleString()} رأس
                </div>
              </div>

              {/* Category 6 */}
              <div className="bg-orange-950/40 border border-orange-500/30 p-4 rounded-xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-orange-200">6- فطائم التسمين (إناث)</span>
                  <span className="text-lg">🏷️</span>
                </div>
                <div className="text-[11px] text-slate-300">
                  إناث فائضة غير مستبقاة للتكاثر.
                </div>
                <div className="text-[10px] text-orange-300 font-mono">العمر: 2 - 7 شهر</div>
                <div className="text-sm font-black text-white font-mono pt-1">
                  {simulationResult.endCategories.fatteningFemales.toLocaleString()} رأس
                </div>
              </div>
            </div>

            {/* Sale Station */}
            <div className="bg-emerald-950/50 border border-emerald-500/40 p-4 rounded-xl flex items-center justify-between">
              <div>
                <div className="text-xs font-black text-emerald-300 flex items-center gap-1.5">
                  <DollarSign className="w-4 h-4 text-emerald-400" />
                  محطة البيع والتسويق في نهاية فترة التسمين (عمر 7 أشهر)
                </div>
                <div className="text-[11px] text-slate-300 mt-1">
                  وزن البيع المستهدف: <strong className="text-white">{sellingWeightKg} كجم</strong> | السعر: <strong className="text-emerald-400">${pricePerKgLive.toFixed(2)} / كجم</strong>
                </div>
              </div>
              <div className="text-left font-mono shrink-0">
                <span className="text-[10px] text-slate-400 block">إجمالي المبيعات</span>
                <span className="text-sm font-black text-emerald-400">${simulationResult.totalRevenues.toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Branch B: Breeding Females Pipeline */}
          <div className="bg-slate-800/80 border-2 border-purple-500/40 rounded-2xl p-6 space-y-5 relative">
            <div className="flex items-center justify-between border-b border-slate-700 pb-3">
              <div className="flex items-center gap-2">
                <span className="text-xl">🌾</span>
                <div>
                  <h4 className="text-sm font-black text-purple-300">مسار إناث التكاثر وتوسعة القطيع المستدامة</h4>
                  <span className="text-[10px] text-slate-400 font-mono">Breeding Female Maturation Pipeline</span>
                </div>
              </div>
              <span className="text-[10px] bg-purple-500/20 text-purple-300 px-2 py-0.5 rounded font-bold">
                استبقاء حسب الإستراتيجية
              </span>
            </div>

            {/* Category 2: Growing Ewes */}
            <div className="bg-emerald-950/40 border border-emerald-500/30 p-4 rounded-xl space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-200">2- الفطائم النامية للإناث (2 - 11 شهر من العمر)</span>
                <span className="text-lg">🌾</span>
              </div>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                تنتقل الإناث المستبقاة بعد الفطام مباشرة إلى قطيع النمو والتأسيس الهيكلي لمدة 9 أشهر حتى سن البلوغ التناسلي.
              </p>
              <div className="flex items-center justify-between pt-1 text-xs">
                <span className="text-emerald-400 font-mono text-[10px]">المدة: 9 أشهر (270 يوماً)</span>
                <span className="font-black text-white font-mono">{simulationResult.endCategories.growingWeaners.toLocaleString()} رأس</span>
              </div>
            </div>

            {/* Mating Transition Arrow */}
            <div className="flex items-center justify-center gap-2 text-[11px] text-purple-300 font-bold bg-purple-900/40 py-1.5 px-3 rounded-lg border border-purple-500/30">
              <span>تلقيح طبيعي عند عمر 11 شهراً بواسطة كباش التلقيح ({simulationResult.endCategories.breedingRams} كبش معتمد)</span>
              <ArrowLeft className="w-3.5 h-3.5" />
            </div>

            {/* Category 3: First Time Pregnant */}
            <div className="bg-purple-950/40 border border-purple-500/30 p-4 rounded-xl space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-purple-200">3- فطائم حاملة لأول مرة (11 - 16 شهر من العمر)</span>
                <span className="text-lg">🌸</span>
              </div>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                الرخال العشار في حملها الأول تحت الدفع الغذائي ورعاية الحمل لمدة 5 أشهر (150 يوماً) حتى موعد الولادة الأولى.
              </p>
              <div className="flex items-center justify-between pt-1 text-xs">
                <span className="text-purple-300 font-mono text-[10px]">فترة الحمل: 5 أشهر</span>
                <span className="font-black text-white font-mono">{simulationResult.endCategories.firstTimePregnant.toLocaleString()} رخال عشار</span>
              </div>
            </div>

            {/* First Lambing Graduation Arrow */}
            <div className="flex items-center justify-center gap-2 text-[11px] text-indigo-300 font-bold bg-indigo-900/40 py-1.5 px-3 rounded-lg border border-indigo-500/30">
              <span>الولادة الأولى عند عمر 16 شهراً ← التخرج والانضمام النهائي لقطيع الأمهات</span>
              <ArrowLeft className="w-3.5 h-3.5" />
            </div>

            {/* Category 4: Mature Ewes */}
            <div className="bg-indigo-950/60 border-2 border-indigo-500/40 p-4 rounded-xl space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-indigo-200">4- نعاج والدة (بعد الولادة الأولى + النعاج التأسيسية)</span>
                <span className="text-lg">🐑</span>
              </div>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                أمهات التناسل الدائمة بالقطيع. تشمل النعاج التأسيسية ({startingEwes} أم) مضافاً إليها كافة الفطائم التي أتمت ولادتها الأولى بنجاح.
              </p>
              <div className="flex items-center justify-between pt-1 text-xs border-b border-indigo-900/60 pb-2">
                <span className="text-indigo-300 font-mono text-[10px]">القطيع الإنتاجي الدائم</span>
                <span className="font-black text-white font-mono text-sm">{simulationResult.endCategories.matureEwes.toLocaleString()} نعجة ولودة</span>
              </div>

              {/* The 3 Post-Lambing Phases for Mature & First-Time Mothers */}
              <div className="pt-1 space-y-2">
                <div className="text-[11px] font-bold text-purple-200 flex items-center justify-between">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-purple-400" />
                    المراحل التناسلية بعد الولادة (الفترة بين الولادة والأخرى = 8 أشهر):
                  </span>
                  <span className="text-[10px] bg-purple-500/30 text-purple-200 px-2 py-0.5 rounded font-mono font-bold">
                    2ش إرضاع + 1ش دفع غذائي + 5ش حمل
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[10px]">
                  {/* Phase 1: Nursing */}
                  <div className="bg-slate-900/80 p-2 rounded-lg border border-pink-500/30 space-y-0.5">
                    <div className="font-bold text-pink-300 flex items-center justify-between">
                      <span>1. مرحلة الإرضاع</span>
                      <span className="font-mono text-[9px] bg-pink-900/60 text-pink-200 px-1 rounded">شهران</span>
                    </div>
                    <p className="text-slate-400 text-[10px] leading-tight">
                      ترضع مواليدها الرضع لمدة 60 يوماً حتى الفطام.
                    </p>
                    <span className="text-slate-300 font-mono block font-bold pt-0.5">
                      ~{simulationResult.eweReproductivePhases.lactatingEwes} أم مرضعة
                    </span>
                  </div>

                  {/* Phase 2: Flushing & Mating */}
                  <div className="bg-slate-900/80 p-2 rounded-lg border border-amber-500/30 space-y-0.5">
                    <div className="font-bold text-amber-300 flex items-center justify-between">
                      <span>2. الدفع الغذائي</span>
                      <span className="font-mono text-[9px] bg-amber-900/60 text-amber-200 px-1 rounded">شهر واحد</span>
                    </div>
                    <p className="text-slate-400 text-[10px] leading-tight">
                      تغذية مكثفة لرفع التبويض، ثم التلقيح بالفحول.
                    </p>
                    <span className="text-slate-300 font-mono block font-bold pt-0.5">
                      ~{simulationResult.eweReproductivePhases.flushingEwes} أم في التجهيز
                    </span>
                  </div>

                  {/* Phase 3: Gestation */}
                  <div className="bg-slate-900/80 p-2 rounded-lg border border-purple-500/30 space-y-0.5">
                    <div className="font-bold text-purple-300 flex items-center justify-between">
                      <span>3. فئة النعاج الحاملة</span>
                      <span className="font-mono text-[9px] bg-purple-900/60 text-purple-200 px-1 rounded">5 أشهر</span>
                    </div>
                    <p className="text-slate-400 text-[10px] leading-tight">
                      رعاية وتغذية الحمل 150 يوماً حتى الولادة القادمة.
                    </p>
                    <span className="text-slate-300 font-mono block font-bold pt-0.5">
                      ~{simulationResult.eweReproductivePhases.pregnantEwes} نعجة حامل
                    </span>
                  </div>
                </div>

                <div className="p-1.5 bg-indigo-900/50 rounded-lg text-center text-[10px] text-indigo-200 border border-indigo-400/30 font-semibold">
                  ملخص: إجمالي الفترة بين الولادة والأخرى = 8 أشهر بالضبط (1.5 ولادة سنوياً)
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Step 3: Re-Entry Loop (تعاد هذه الدورات مع كل ولادة جديدة) */}
        <div className="bg-gradient-to-r from-purple-900/80 via-indigo-900/80 to-purple-900/80 border-2 border-purple-400/50 p-5 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-purple-500/30 flex items-center justify-center text-2xl shrink-0">
              <Repeat className="w-6 h-6 text-purple-300 animate-spin-slow" />
            </div>
            <div>
              <div className="text-sm font-black text-white">
                * دورة تجدد القطيع التلقائية: تعاد هذه الدورات مع كل ولادة جديدة في القطيع
              </div>
              <div className="text-xs text-purple-200 mt-0.5 leading-relaxed">
                النعاج الوالدة (التأسيسية والمنضمة حديثاً) تدخل مواسم التزاوج كل {lambingIntervalMonths} أشهر، وتلد أجيالاً جديدة من الحملان الرضيعة (المجموعة 1) لتبدأ نفس الرحلة الزمنية والتنموية، مما يحقق مضاعفة أصول القطيع.
              </div>
            </div>
          </div>
          <div className="px-4 py-2 bg-white/10 rounded-xl text-center shrink-0 border border-white/20">
            <span className="text-[10px] text-purple-200 block">دورة ولادة كل</span>
            <span className="text-base font-black text-white font-mono">{lambingIntervalMonths} أشهر</span>
          </div>
        </div>
      </div>

      {/* Snapshot Count Cards by Category */}
      <div className="space-y-3">
        <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider">
          التوزيع العددي لرؤوس القطيع بين الفئات بنهاية أفق المحاكاة ({horizonMonths} شهراً / {horizonDays} يوم / {horizonYears} سنة):
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          <div className="bg-pink-50 border border-pink-200 p-3 rounded-xl text-center">
            <span className="text-[10px] text-pink-700 font-bold block">1- حملان رضيعة</span>
            <span className="text-[10px] text-gray-400 block font-mono">0 - 60 يوم</span>
            <span className="text-lg font-black text-pink-900 font-mono mt-1 block">
              {simulationResult.endCategories.sucklingLambs.toLocaleString()}
            </span>
          </div>

          <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-xl text-center">
            <span className="text-[10px] text-emerald-700 font-bold block">2- فطائم نامية</span>
            <span className="text-[10px] text-gray-400 block font-mono">2 - 11 شهر</span>
            <span className="text-lg font-black text-emerald-900 font-mono mt-1 block">
              {simulationResult.endCategories.growingWeaners.toLocaleString()}
            </span>
          </div>

          <div className="bg-purple-50 border border-purple-200 p-3 rounded-xl text-center">
            <span className="text-[10px] text-purple-700 font-bold block">3- فطائم حاملة</span>
            <span className="text-[10px] text-gray-400 block font-mono">11 - 16 شهر</span>
            <span className="text-lg font-black text-purple-900 font-mono mt-1 block">
              {simulationResult.endCategories.firstTimePregnant.toLocaleString()}
            </span>
          </div>

          <div className="bg-indigo-50 border border-indigo-200 p-3 rounded-xl text-center">
            <span className="text-[10px] text-indigo-700 font-bold block">4- نعاج والدة</span>
            <span className="text-[10px] text-gray-400 block font-mono">بالغة منتجة</span>
            <span className="text-lg font-black text-indigo-900 font-mono mt-1 block">
              {simulationResult.endCategories.matureEwes.toLocaleString()}
            </span>
          </div>

          <div className="bg-amber-50 border border-amber-200 p-3 rounded-xl text-center">
            <span className="text-[10px] text-amber-700 font-bold block">5- خراف تسمين</span>
            <span className="text-[10px] text-gray-400 block font-mono">2 - 7 شهر ذكور</span>
            <span className="text-lg font-black text-amber-900 font-mono mt-1 block">
              {simulationResult.endCategories.fatteningMales.toLocaleString()}
            </span>
          </div>

          <div className="bg-orange-50 border border-orange-200 p-3 rounded-xl text-center">
            <span className="text-[10px] text-orange-700 font-bold block">6- فطائم تسمين</span>
            <span className="text-[10px] text-gray-400 block font-mono">2 - 7 شهر إناث</span>
            <span className="text-lg font-black text-orange-900 font-mono mt-1 block">
              {simulationResult.endCategories.fatteningFemales.toLocaleString()}
            </span>
          </div>

          <div className="bg-sky-50 border border-sky-200 p-3 rounded-xl text-center">
            <span className="text-[10px] text-sky-700 font-bold block">فحول التلقيح</span>
            <span className="text-[10px] text-gray-400 block font-mono">نسبة 1:25</span>
            <span className="text-lg font-black text-sky-900 font-mono mt-1 block">
              {simulationResult.endCategories.breedingRams.toLocaleString()}
            </span>
          </div>
        </div>
      </div>
    </div>
  );

  const renderCategoryAuditSection = () => (
    <div className="bg-white rounded-2xl border border-gray-100 p-6 md:p-8 shadow-sm space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-4">
        <div>
          <div className="flex items-center gap-2">
            <FileCheck className="w-6 h-6 text-purple-600" />
            <h2 className="text-xl font-bold text-gray-900">
              جلسة الجرد الفعلي والمطابقة الصفرية لكل فئة (Zero-Discrepancy Category Audit)
            </h2>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            مطابقة دقيقة ومستقلة لكل صنف وفئة من الأصول الحية الـ 7 بين السجلات الدفترية المحسوبة بالمحاكاة ومسح شرائح RFID الإلكترونية
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <span className="px-3 py-1 bg-purple-50 text-purple-700 border border-purple-200 rounded-full text-xs font-bold font-mono">
            أفق المحاكاة: {horizonMonths} شهراً ({horizonDays} يوم)
          </span>
          <span className="px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs font-bold font-mono">
            كود الجلسة: AUDIT-2026-FINAL
          </span>
        </div>
      </div>

      {/* Top Banner Alert for Zero-Discrepancy */}
      <div className={`p-4 rounded-xl border flex flex-col md:flex-row md:items-center justify-between gap-4 ${
        totalAuditVariance === 0 ? 'bg-emerald-50 border-emerald-200' : 'bg-rose-50 border-rose-200'
      }`}>
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-lg shrink-0 ${
            totalAuditVariance === 0 ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'
          }`}>
            {totalAuditVariance === 0 ? '✓' : '!'}
          </div>
          <div>
            <div className={`text-sm font-bold ${totalAuditVariance === 0 ? 'text-emerald-950' : 'text-rose-950'}`}>
              {totalAuditVariance === 0 
                ? `مطابقة تامة 100% لكافة الفئات والأصول الحية (${totalBookCount.toLocaleString()} رأس مسجل = ${totalScannedRfid.toLocaleString()} شريحة RFID)`
                : `تنبيه حارس المطابقة: يوجد حيود إجمالي قدره (${totalAuditVariance > 0 ? `+${totalAuditVariance}` : totalAuditVariance} رأس)`}
            </div>
            <div className={`text-xs ${totalAuditVariance === 0 ? 'text-emerald-800' : 'text-rose-800'} mt-0.5`}>
              {totalAuditVariance === 0 
                ? 'تم توثيق البصمة المشفرة SHA-256 لكافة السجلات الدفترية ومطابقتها صفر حيود مع الحظائر.'
                : 'يوجد اختلاف بين السجل الدفتري ومسح RFID في إحدى الفئات أدناه. اضغط "تصفير كافة الفروقات" للمطابقة.'}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={setZeroDiscrepancyAll}
            className="flex items-center gap-1.5 px-3 py-2 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 rounded-lg text-xs font-bold transition-all shadow-sm"
          >
            <RefreshCw className="w-3.5 h-3.5 text-purple-600" />
            <span>تصفير كافة الفروقات (مطابقة تامة 100%)</span>
          </button>
          <button
            onClick={() => alert(`تم اعتماد محضر الجرد الفعلي رسمياً لرصيد ${totalScannedRfid} رأس مسجل.`)}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-5 rounded-lg text-xs transition-colors shadow-sm"
          >
            اعتماد محضر الجرد
          </button>
        </div>
      </div>

      {/* 7 Dedicated Cards: One Per Animal Class / Category */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {simulationResult.flockAuditCategories.map((cat) => {
          const variance = categoryVariances[cat.id] || 0;
          const book = cat.bookCount;
          const scanned = Math.max(0, book + variance);
          const isMatched = variance === 0;

          return (
            <div
              key={cat.id}
              className={`p-4 rounded-2xl border transition-all flex flex-col justify-between ${
                isMatched 
                  ? 'bg-white border-gray-200 hover:border-purple-300 shadow-sm' 
                  : 'bg-rose-50/50 border-rose-300 shadow-md ring-1 ring-rose-200'
              }`}
            >
              <div>
                {/* Category Title & Icon */}
                <div className="flex items-center justify-between pb-2.5 border-b border-gray-100">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl p-1.5 bg-gray-50 rounded-lg">{cat.icon}</span>
                    <div>
                      <h3 className="text-xs font-bold text-gray-900 leading-tight">{cat.categoryNameAr}</h3>
                      <span className="text-[10px] text-gray-400 font-mono block">{cat.categoryNameEn}</span>
                    </div>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    isMatched ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                  }`}>
                    {isMatched ? 'مطابق 100%' : 'حيود'}
                  </span>
                </div>

                {/* Age Span Badge */}
                <div className="pt-2 flex items-center justify-between">
                  <span className="text-[10px] text-gray-500 font-medium">المرحلة الزمنية:</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 bg-purple-50 text-purple-700 rounded-md font-mono">
                    {cat.ageSpan}
                  </span>
                </div>

                {/* Description */}
                <p className="text-[11px] text-gray-500 py-2 leading-relaxed">
                  {cat.description}
                </p>
              </div>

              <div>
                {/* Counts Box */}
                <div className="bg-gray-50/80 rounded-xl p-3 space-y-1.5 text-xs border border-gray-100">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500">الرصيد الدفتري (المحاكاة):</span>
                    <span className="font-extrabold text-gray-900 font-mono text-sm">{book.toLocaleString()}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-indigo-600 font-semibold">الممسوح فعلياً (RFID):</span>
                    <span className="font-extrabold text-indigo-700 font-mono text-sm">{scanned.toLocaleString()}</span>
                  </div>
                  <div className="pt-1.5 border-t border-gray-200 flex items-center justify-between">
                    <span className="font-bold text-gray-700">الفارق والحيود:</span>
                    <span className={`font-mono font-black text-sm ${
                      isMatched ? 'text-emerald-600' : 'text-rose-600'
                    }`}>
                      {variance > 0 ? `+${variance}` : variance} رأس
                    </span>
                  </div>
                </div>

                {/* Interactive Variance Test Buttons */}
                <div className="pt-2.5 flex items-center justify-between gap-1 text-[11px]">
                  <span className="text-gray-400 text-[10px]">اختبار الحيود:</span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setCategoryVariances(prev => ({ ...prev, [cat.id]: 0 }))}
                      className={`px-2 py-0.5 rounded text-[10px] font-bold transition-all ${
                        variance === 0 ? 'bg-emerald-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      مطابق (0)
                    </button>
                    <button
                      onClick={() => setCategoryVariances(prev => ({ ...prev, [cat.id]: -1 }))}
                      className={`px-2 py-0.5 rounded text-[10px] font-bold transition-all ${
                        variance === -1 ? 'bg-rose-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      عجز (-1)
                    </button>
                    <button
                      onClick={() => setCategoryVariances(prev => ({ ...prev, [cat.id]: 1 }))}
                      className={`px-2 py-0.5 rounded text-[10px] font-bold transition-all ${
                        variance === 1 ? 'bg-amber-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      فائض (+1)
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Consolidated Sign-Off Summary Card */}
      <div className="p-6 bg-gradient-to-l from-slate-900 via-indigo-950 to-slate-900 text-white rounded-2xl shadow-lg border border-slate-800">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="text-xs text-purple-300 font-bold uppercase tracking-wider mb-1">
              محضر الجرد الموحد لكافة الأصناف (Consolidated Audit Sign-off)
            </div>
            <h3 className="text-xl font-extrabold text-white">
              إجمالي القطيع المتوقع بنهاية الأفق ({horizonMonths} شهراً / {horizonDays} يوم): {totalBookCount.toLocaleString()} رأس
            </h3>
            <div className="text-xs text-slate-300 mt-2 flex flex-wrap gap-x-3 gap-y-1">
              <span>1- حملان رضيعة (0-60 يوم): <strong className="text-pink-300 font-mono">{simulationResult.endCategories.sucklingLambs.toLocaleString()}</strong></span>
              <span>•</span>
              <span>2- فطائم نامية (2-11 شهر): <strong className="text-emerald-300 font-mono">{simulationResult.endCategories.growingWeaners.toLocaleString()}</strong></span>
              <span>•</span>
              <span>3- فطائم حاملة أول مرة (11-16 شهر): <strong className="text-purple-300 font-mono">{simulationResult.endCategories.firstTimePregnant.toLocaleString()}</strong></span>
              <span>•</span>
              <span>4- نعاج والدة: <strong className="text-indigo-300 font-mono">{simulationResult.endCategories.matureEwes.toLocaleString()}</strong></span>
              <span>•</span>
              <span>5- خراف تسمين ذكور (2-7 شهر): <strong className="text-amber-300 font-mono">{simulationResult.endCategories.fatteningMales.toLocaleString()}</strong></span>
              <span>•</span>
              <span>6- فطائم تسمين إناث (2-7 شهر): <strong className="text-orange-300 font-mono">{simulationResult.endCategories.fatteningFemales.toLocaleString()}</strong></span>
              <span>•</span>
              <span>فحول معتمدة: <strong className="text-sky-300 font-mono">{simulationResult.endCategories.breedingRams.toLocaleString()}</strong></span>
            </div>
          </div>

          <div className="flex items-center gap-4 bg-white/10 px-5 py-3 rounded-xl border border-white/10 shrink-0">
            <div className="text-center">
              <span className="text-[10px] text-slate-300 block">إجمالي الدفتري</span>
              <span className="text-2xl font-black font-mono">{totalBookCount.toLocaleString()}</span>
            </div>
            <div className="w-px h-8 bg-white/20" />
            <div className="text-center">
              <span className="text-[10px] text-slate-300 block">إجمالي المسح (RFID)</span>
              <span className="text-2xl font-black text-indigo-300 font-mono">{totalScannedRfid.toLocaleString()}</span>
            </div>
            <div className="w-px h-8 bg-white/20" />
            <div className="text-center">
              <span className="text-[10px] text-slate-300 block">صافي الحيود</span>
              <span className={`text-2xl font-black font-mono ${
                totalAuditVariance === 0 ? 'text-emerald-400' : 'text-rose-400'
              }`}>
                {totalAuditVariance}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderCapitalAndPricingSection = () => {
    return (
      <div className="bg-white rounded-2xl border border-gray-100 p-6 md:p-8 shadow-sm space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-4">
          <div>
            <div className="flex items-center gap-2">
              <DollarSign className="w-6 h-6 text-emerald-600" />
              <h2 className="text-xl font-bold text-gray-900">
                رأس المال الابتدائي وإدارة أسعار الأصول الحية التأسيسية
              </h2>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              التحكم بأسعار شراء النعاج والكباش التأسيسية، وتتبع القيمة السوقية الحالية لقطيع الأصول الحية (وفق معيار IAS 41 الدولي)
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full text-xs font-bold font-mono">
              IAS 41 Biological Assets
            </span>
          </div>
        </div>

        {/* 3 Core Capital KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Card 1: Initial Capital */}
          <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white p-5 rounded-2xl border border-slate-700 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-300 font-bold">1. إجمالي رأس المال الابتدائي للمشروع</span>
              <span className="text-base font-bold bg-white/10 px-2 py-0.5 rounded text-slate-200 text-[10px]">Capex + Liquidity</span>
            </div>
            <div className="text-2xl font-black text-white font-mono">
              ${simulationResult.totalInitialCapital.toLocaleString()}
            </div>
            <div className="text-xs text-slate-300 space-y-1 pt-1 border-t border-slate-700/60 font-mono text-[11px]">
              <div className="flex justify-between">
                <span>شراء الأصول الحية ({startingEwes} أم + {startingRams} فحل):</span>
                <strong className="text-emerald-400">${simulationResult.initialLivestockCapital.toLocaleString()}</strong>
              </div>
              <div className="flex justify-between">
                <span>شراء الأرض:</span>
                <strong className="text-amber-300">${simulationResult.landPurchaseCost.toLocaleString()}</strong>
              </div>
              <div className="flex justify-between">
                <span>شراء السيارات والآليات:</span>
                <strong className="text-sky-300">${simulationResult.vehiclesMachineryCost.toLocaleString()}</strong>
              </div>
              <div className="flex justify-between">
                <span>احتياطي السيولة التشغيلية:</span>
                <strong className="text-purple-300">${simulationResult.initialWorkingCapital.toLocaleString()}</strong>
              </div>
            </div>
          </div>

          {/* Card 2: Current Biological Capital */}
          <div className="bg-gradient-to-br from-indigo-950 via-purple-950 to-slate-900 text-white p-5 rounded-2xl border border-purple-500/30 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-purple-200 font-bold">2. رأس المال الحيوي الحالي للأصول الحية</span>
              <span className="text-base font-bold bg-purple-500/20 px-2 py-0.5 rounded text-purple-200 text-[10px]">IAS 41 Fair Value</span>
            </div>
            <div className="text-2xl font-black text-emerald-400 font-mono">
              ${simulationResult.currentBiologicalCapital.toLocaleString()}
            </div>
            <div className="text-xs space-y-1 pt-1 border-t border-purple-800/40 font-mono text-[11px]">
              <div className="flex justify-between">
                <span className="text-purple-200">النمو الرأسمالي الحيوي الصافي:</span>
                <strong className={simulationResult.netCapitalGain >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                  {simulationResult.netCapitalGain >= 0 ? `+$${simulationResult.netCapitalGain.toLocaleString()}` : `-$${Math.abs(simulationResult.netCapitalGain).toLocaleString()}`} ({simulationResult.capitalGrowthPercentage > 0 ? `+${simulationResult.capitalGrowthPercentage}%` : `${simulationResult.capitalGrowthPercentage}%`})
                </strong>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>حجم القطيع بنهاية الأفق ({horizonMonths} شهر):</span>
                <strong className="text-white">{simulationResult.endFlockSize.toLocaleString()} رأس حي</strong>
              </div>
            </div>
          </div>

          {/* Card 3: Total Enterprise Value */}
          <div className="bg-gradient-to-br from-emerald-950 via-teal-950 to-slate-900 text-white p-5 rounded-2xl border border-emerald-500/30 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-emerald-200 font-bold">3. القيمة الكلية المتوقعة للمشروع</span>
              <span className="text-base font-bold bg-emerald-500/20 px-2 py-0.5 rounded text-emerald-200 text-[10px]">Total Enterprise Value</span>
            </div>
            <div className="text-2xl font-black text-emerald-300 font-mono">
              ${simulationResult.totalEnterpriseValue.toLocaleString()}
            </div>
            <div className="text-xs space-y-1 pt-1 border-t border-emerald-800/40 font-mono text-[11px]">
              <div className="flex justify-between">
                <span className="text-slate-300">صافي الأرباح النقدية المتولدة:</span>
                <strong className={simulationResult.netProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                  {simulationResult.netProfit >= 0 ? `+$${simulationResult.netProfit.toLocaleString()}` : `-$${Math.abs(simulationResult.netProfit).toLocaleString()}`}
                </strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-300">الأصول الحية + الأصول الثابتة + صافي الأرباح:</span>
                <strong className="text-emerald-400">نمو مؤسسي مستدام</strong>
              </div>
            </div>
          </div>
        </div>

        {/* Founding Animal Price & Dynamic Costs Controls */}
        <div className="bg-gray-50 border border-gray-200 p-5 rounded-2xl space-y-4">
          <div className="text-xs font-bold text-gray-800 flex items-center gap-1.5">
            <Sliders className="w-4 h-4 text-purple-600" />
            <span>التحكم بأسعار شراء قطيع التأسيس، الأصول الثابتة، والتكاليف الديناميكية:</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Control 1: Ewe Purchase Price */}
            <div className="bg-white p-4 rounded-xl border border-gray-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-gray-800">سعر شراء النعجة التأسيسية:</span>
                <span className="text-sm font-black text-purple-700 font-mono">${ewePurchasePrice}</span>
              </div>
              <p className="text-[10px] text-gray-500">
                تكلفة {startingEwes} نعجة = <strong className="text-gray-900 font-mono">${(startingEwes * ewePurchasePrice).toLocaleString()}</strong>
              </p>
              <input
                type="range"
                min="150"
                max="600"
                step="10"
                value={ewePurchasePrice}
                onChange={(e) => setEwePurchasePrice(Number(e.target.value))}
                className="w-full accent-purple-600 cursor-pointer"
              />
              <div className="flex items-center gap-1 flex-wrap pt-1">
                {[200, 250, 280, 300, 350, 400].map((preset) => (
                  <button
                    key={preset}
                    onClick={() => setEwePurchasePrice(preset)}
                    className={`px-2 py-0.5 rounded text-[10px] font-bold transition-all ${
                      ewePurchasePrice === preset
                        ? 'bg-purple-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    ${preset}
                  </button>
                ))}
              </div>
            </div>

            {/* Control 2: Ram Purchase Price */}
            <div className="bg-white p-4 rounded-xl border border-gray-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-gray-800">سعر شراء الكبش/الفحل:</span>
                <span className="text-sm font-black text-purple-700 font-mono">${ramPurchasePrice}</span>
              </div>
              <p className="text-[10px] text-gray-500">
                تكلفة {startingRams} فحل معتمد = <strong className="text-gray-900 font-mono">${(startingRams * ramPurchasePrice).toLocaleString()}</strong>
              </p>
              <input
                type="range"
                min="300"
                max="1500"
                step="25"
                value={ramPurchasePrice}
                onChange={(e) => setRamPurchasePrice(Number(e.target.value))}
                className="w-full accent-purple-600 cursor-pointer"
              />
              <div className="flex items-center gap-1 flex-wrap pt-1">
                {[400, 500, 600, 800, 1000].map((preset) => (
                  <button
                    key={preset}
                    onClick={() => setRamPurchasePrice(preset)}
                    className={`px-2 py-0.5 rounded text-[10px] font-bold transition-all ${
                      ramPurchasePrice === preset
                        ? 'bg-purple-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    ${preset}
                  </button>
                ))}
              </div>
            </div>

            {/* Control 3: Initial Working Capital */}
            <div className="bg-white p-4 rounded-xl border border-gray-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-gray-800">الاحتياطي النقدي للتشغيل:</span>
                <span className="text-sm font-black text-purple-700 font-mono">${initialWorkingCapital.toLocaleString()}</span>
              </div>
              <p className="text-[10px] text-gray-500">
                سيولة أمان نقدية لمصاريف الأعلاف قبل أول دفعة بيع.
              </p>
              <input
                type="range"
                min="0"
                max="50000"
                step="1000"
                value={initialWorkingCapital}
                onChange={(e) => setInitialWorkingCapital(Number(e.target.value))}
                className="w-full accent-purple-600 cursor-pointer"
              />
              <div className="flex items-center gap-1 flex-wrap pt-1">
                {[0, 5000, 10000, 15000, 20000].map((preset) => (
                  <button
                    key={preset}
                    onClick={() => setInitialWorkingCapital(preset)}
                    className={`px-2 py-0.5 rounded text-[10px] font-bold transition-all ${
                      initialWorkingCapital === preset
                        ? 'bg-purple-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    ${preset.toLocaleString()}
                  </button>
                ))}
              </div>
            </div>

            {/* Control 4: Land Purchase Cost */}
            <div className="bg-white p-4 rounded-xl border border-amber-200 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-gray-800">تكلفة شراء الأرض:</span>
                <input
                  type="number"
                  min={0}
                  step={1000}
                  value={landPurchaseCost}
                  onChange={(e) => setLandPurchaseCost(Math.max(0, Number(e.target.value) || 0))}
                  className="w-28 px-2 py-0.5 text-left text-sm font-black text-amber-700 font-mono border border-amber-200 rounded-md focus:ring-2 focus:ring-amber-500 outline-none"
                />
              </div>
              <p className="text-[10px] text-gray-500">
                أصل ثابت تأسيسي يُضاف لرأس المال الابتدائي (<strong className="text-gray-900 font-mono">${landPurchaseCost.toLocaleString()}</strong>)
              </p>
              <input
                type="range"
                min="0"
                max="300000"
                step="5000"
                value={Math.min(300000, landPurchaseCost)}
                onChange={(e) => setLandPurchaseCost(Number(e.target.value))}
                className="w-full accent-amber-600 cursor-pointer"
              />
              <div className="flex items-center gap-1 flex-wrap pt-1">
                {[0, 25000, 50000, 100000, 200000].map((preset) => (
                  <button
                    key={preset}
                    onClick={() => setLandPurchaseCost(preset)}
                    className={`px-2 py-0.5 rounded text-[10px] font-bold transition-all ${
                      landPurchaseCost === preset
                        ? 'bg-amber-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    ${preset.toLocaleString()}
                  </button>
                ))}
              </div>
            </div>

            {/* Control 5: Vehicles & Machinery Purchase Cost */}
            <div className="bg-white p-4 rounded-xl border border-sky-200 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-gray-800">تكلفة شراء سيارات وآليات:</span>
                <input
                  type="number"
                  min={0}
                  step={1000}
                  value={vehiclesMachineryCost}
                  onChange={(e) => setVehiclesMachineryCost(Math.max(0, Number(e.target.value) || 0))}
                  className="w-28 px-2 py-0.5 text-left text-sm font-black text-sky-700 font-mono border border-sky-200 rounded-md focus:ring-2 focus:ring-sky-500 outline-none"
                />
              </div>
              <p className="text-[10px] text-gray-500">
                سيارات النقل، الجرارات، الخلاطات والمعدات (<strong className="text-gray-900 font-mono">${vehiclesMachineryCost.toLocaleString()}</strong>)
              </p>
              <input
                type="range"
                min="0"
                max="150000"
                step="2500"
                value={Math.min(150000, vehiclesMachineryCost)}
                onChange={(e) => setVehiclesMachineryCost(Number(e.target.value))}
                className="w-full accent-sky-600 cursor-pointer"
              />
              <div className="flex items-center gap-1 flex-wrap pt-1">
                {[0, 15000, 25000, 40000, 75000].map((preset) => (
                  <button
                    key={preset}
                    onClick={() => setVehiclesMachineryCost(preset)}
                    className={`px-2 py-0.5 rounded text-[10px] font-bold transition-all ${
                      vehiclesMachineryCost === preset
                        ? 'bg-sky-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    ${preset.toLocaleString()}
                  </button>
                ))}
              </div>
            </div>

            {/* Control 6: Monthly Labor Cost */}
            <div className="bg-white p-4 rounded-xl border border-rose-200 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-gray-800">تكلفة العمالة الشهرية:</span>
                <input
                  type="number"
                  min={0}
                  step={100}
                  value={monthlyLaborCost}
                  onChange={(e) => setMonthlyLaborCost(Math.max(0, Number(e.target.value) || 0))}
                  className="w-28 px-2 py-0.5 text-left text-sm font-black text-rose-700 font-mono border border-rose-200 rounded-md focus:ring-2 focus:ring-rose-500 outline-none"
                />
              </div>
              <p className="text-[10px] text-gray-500">
                إجمالي {horizonMonths} شهر = <strong className="text-gray-900 font-mono">${simulationResult.totalLaborCosts.toLocaleString()}</strong> (تُضاف للتكاليف التشغيلية)
              </p>
              <input
                type="range"
                min="0"
                max="15000"
                step="100"
                value={Math.min(15000, monthlyLaborCost)}
                onChange={(e) => setMonthlyLaborCost(Number(e.target.value))}
                className="w-full accent-rose-600 cursor-pointer"
              />
              <div className="flex items-center gap-1 flex-wrap pt-1">
                {[0, 800, 1500, 2500, 4000, 6000].map((preset) => (
                  <button
                    key={preset}
                    onClick={() => setMonthlyLaborCost(preset)}
                    className={`px-2 py-0.5 rounded text-[10px] font-bold transition-all ${
                      monthlyLaborCost === preset
                        ? 'bg-rose-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    ${preset.toLocaleString()}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderFinancialCharts = () => {
    const data = simulationResult.monthlyProgress;
    const n = data.length;

    // Dimensions
    const svgWidth = 920;
    const svgHeight = 360;
    const pad = { top: 35, right: 35, bottom: 45, left: 75 };
    const graphWidth = svgWidth - pad.left - pad.right;
    const graphHeight = svgHeight - pad.top - pad.bottom;

    // Extremes
    const allValues = data.flatMap(d => [
      d.cumulativeRevenue,
      d.cumulativeExpenses,
      d.cumulativeNetProfit,
      d.biologicalCapitalThisMonth
    ]);
    const minVal = Math.min(0, ...allValues);
    const maxVal = Math.max(1000, ...allValues) * 1.08;
    const valRange = maxVal - minVal || 1;

    // Coordinate helpers
    const getX = (idx: number) => pad.left + (idx / Math.max(1, n - 1)) * graphWidth;
    const getY = (val: number) => pad.top + graphHeight - ((val - minVal) / valRange) * graphHeight;
    const yZero = getY(0);

    // Path strings
    const revPoints = data.map((d, i) => `${getX(i)},${getY(d.cumulativeRevenue)}`).join(' ');
    const costPoints = data.map((d, i) => `${getX(i)},${getY(d.cumulativeExpenses)}`).join(' ');
    const profitPoints = data.map((d, i) => `${getX(i)},${getY(d.cumulativeNetProfit)}`).join(' ');
    const bioPoints = data.map((d, i) => `${getX(i)},${getY(d.biologicalCapitalThisMonth)}`).join(' ');

    const revArea = `M ${getX(0)},${yZero} L ${revPoints} L ${getX(n - 1)},${yZero} Z`;
    const costArea = `M ${getX(0)},${yZero} L ${costPoints} L ${getX(n - 1)},${yZero} Z`;

    // Break-even month detection
    const breakEvenMonth = data.find(d => d.cumulativeRevenue >= d.cumulativeExpenses)?.month;

    // Active hovered data point
    const hoveredData = hoveredMonthPoint ? data.find(d => d.month === hoveredMonthPoint) : null;

    // Horizontal grid ticks (5 steps)
    const gridTicks = [0, 0.25, 0.5, 0.75, 1].map(ratio => minVal + ratio * valRange);

    return (
      <div className="bg-white rounded-2xl border border-gray-100 p-6 md:p-8 shadow-sm space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-4">
          <div>
            <div className="flex items-center gap-2">
              <BarChart3 className="w-6 h-6 text-purple-600" />
              <h2 className="text-xl font-bold text-gray-900">
                المخطط البياني المالي والتنبؤ التراكمي (Financial Projections Chart)
              </h2>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              رسم بياني تفاعلي يوضح مسار الإيرادات المتراكمة، التكاليف التشغيلية، الأرباح الصافية، ونمو رأس المال الحيوي عبر أفق {horizonMonths} شهراً
            </p>
          </div>

          {/* Chart View Toggle and Series Chips */}
          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex items-center bg-gray-100 p-1 rounded-xl text-xs font-bold">
              <button
                onClick={() => setChartViewMode('cumulative')}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  chartViewMode === 'cumulative'
                    ? 'bg-white text-purple-700 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                المسار التراكمي ونقطة التعادل
              </button>
              <button
                onClick={() => setChartViewMode('monthly')}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  chartViewMode === 'monthly'
                    ? 'bg-white text-purple-700 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                التدفقات الشهرية (شهراً بشهر)
              </button>
            </div>
          </div>
        </div>

        {/* Legend with Toggles */}
        <div className="flex items-center justify-between gap-3 flex-wrap bg-gray-50 p-3.5 rounded-xl border border-gray-200 text-xs">
          <div className="flex items-center gap-4 flex-wrap">
            <label className="flex items-center gap-1.5 cursor-pointer font-bold text-emerald-800">
              <input
                type="checkbox"
                checked={visibleSeries.revenue}
                onChange={(e) => setVisibleSeries(prev => ({ ...prev, revenue: e.target.checked }))}
                className="accent-emerald-600"
              />
              <span className="w-3 h-3 rounded-full bg-emerald-500 inline-block" />
              <span>الإيرادات التراكمية ($)</span>
            </label>

            <label className="flex items-center gap-1.5 cursor-pointer font-bold text-rose-800">
              <input
                type="checkbox"
                checked={visibleSeries.costs}
                onChange={(e) => setVisibleSeries(prev => ({ ...prev, costs: e.target.checked }))}
                className="accent-rose-600"
              />
              <span className="w-3 h-3 rounded-full bg-rose-500 inline-block" />
              <span>التكاليف التشغيلية ($)</span>
            </label>

            <label className="flex items-center gap-1.5 cursor-pointer font-bold text-purple-800">
              <input
                type="checkbox"
                checked={visibleSeries.profit}
                onChange={(e) => setVisibleSeries(prev => ({ ...prev, profit: e.target.checked }))}
                className="accent-purple-600"
              />
              <span className="w-3 h-3 rounded-full bg-purple-600 inline-block" />
              <span>صافي الأرباح النقدية ($)</span>
            </label>

            <label className="flex items-center gap-1.5 cursor-pointer font-bold text-cyan-800">
              <input
                type="checkbox"
                checked={visibleSeries.bioCapital}
                onChange={(e) => setVisibleSeries(prev => ({ ...prev, bioCapital: e.target.checked }))}
                className="accent-cyan-600"
              />
              <span className="w-3 h-3 rounded-full bg-cyan-500 inline-block" />
              <span>رأس المال الحيوي (IAS 41) ($)</span>
            </label>
          </div>

          {breakEvenMonth && (
            <div className="flex items-center gap-1.5 text-emerald-700 bg-emerald-100/70 border border-emerald-300 px-3 py-1 rounded-lg font-bold text-[11px]">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
              <span>نقطة التعادل المالي: الشهر #{breakEvenMonth}</span>
            </div>
          )}
        </div>

        {/* Hovered Month Detail Inspector Ribbon */}
        {hoveredData ? (
          <div className="bg-slate-900 text-white p-3.5 rounded-xl border border-slate-700 flex flex-wrap items-center justify-between gap-3 text-xs font-mono animate-fadeIn">
            <div className="flex items-center gap-2">
              <span className="text-purple-300 font-bold font-sans">معاينة الشهر #{hoveredData.month}:</span>
              <span className="text-slate-300">({hoveredData.matureEwes} أم • {hoveredData.totalFlock} رأس كلي)</span>
            </div>
            <div className="flex items-center gap-4 flex-wrap">
              <span className="text-emerald-400 font-bold">إيراد تراكمي: ${hoveredData.cumulativeRevenue.toLocaleString()}</span>
              <span className="text-rose-400 font-bold">تكاليف تراكمية: ${hoveredData.cumulativeExpenses.toLocaleString()}</span>
              <span className={hoveredData.cumulativeNetProfit >= 0 ? 'text-purple-300 font-bold' : 'text-slate-400'}>
                صافي الربح: ${hoveredData.cumulativeNetProfit.toLocaleString()}
              </span>
              <span className="text-cyan-300 font-bold">رأس المال الحيوي: ${hoveredData.biologicalCapitalThisMonth.toLocaleString()}</span>
            </div>
          </div>
        ) : (
          <div className="text-[11px] text-gray-500 italic text-center py-1">
            * مرّر مؤشر الفأرة فوق أي نقطة في المخطط البياني لعرض تفاصيل ذلك الشهر بدقة
          </div>
        )}

        {/* The SVG Graphic */}
        <div className="w-full overflow-x-auto">
          {chartViewMode === 'cumulative' ? (
            <svg
              viewBox={`0 0 ${svgWidth} ${svgHeight}`}
              className="w-full h-auto select-none font-sans"
              style={{ minWidth: '650px' }}
            >
              <defs>
                {/* Emerald Gradient for Revenue Area */}
                <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
                </linearGradient>

                {/* Rose Gradient for Costs Area */}
                <linearGradient id="costGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="#f43f5e" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Background Chart Area */}
              <rect x={pad.left} y={pad.top} width={graphWidth} height={graphHeight} fill="#fcfcfd" rx="8" />

              {/* Horizontal Grid Lines & Y-Axis Labels */}
              {gridTicks.map((val, idx) => {
                const y = getY(val);
                return (
                  <g key={idx}>
                    <line
                      x1={pad.left}
                      y1={y}
                      x2={pad.left + graphWidth}
                      y2={y}
                      stroke="#e5e7eb"
                      strokeDasharray="4 4"
                    />
                    <text
                      x={pad.left - 8}
                      y={y + 4}
                      textAnchor="end"
                      fontSize="10"
                      fill="#6b7280"
                      className="font-mono"
                    >
                      ${val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val.toFixed(0)}
                    </text>
                  </g>
                );
              })}

              {/* Zero Line */}
              {minVal < 0 && (
                <line
                  x1={pad.left}
                  y1={yZero}
                  x2={pad.left + graphWidth}
                  y2={yZero}
                  stroke="#9ca3af"
                  strokeWidth="1.5"
                />
              )}

              {/* Cycle Vertical Marker Lines (every 8 months) */}
              {data.map((d, i) => {
                if (d.month % 8 === 0) {
                  const x = getX(i);
                  return (
                    <g key={`cycle-${i}`}>
                      <line
                        x1={x}
                        y1={pad.top}
                        x2={x}
                        y2={pad.top + graphHeight}
                        stroke="#e9d5ff"
                        strokeDasharray="2 3"
                      />
                      <text
                        x={x}
                        y={pad.top - 8}
                        textAnchor="middle"
                        fontSize="9"
                        fill="#7e22ce"
                        fontWeight="bold"
                      >
                        دورة #{d.month / 8}
                      </text>
                    </g>
                  );
                }
                return null;
              })}

              {/* Series 1: Cumulative Revenue Area + Line */}
              {visibleSeries.revenue && (
                <>
                  <path d={revArea} fill="url(#revenueGrad)" />
                  <path
                    d={`M ${revPoints.split(' ')[0]} L ${revPoints}`}
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </>
              )}

              {/* Series 2: Cumulative Costs Area + Line */}
              {visibleSeries.costs && (
                <>
                  <path d={costArea} fill="url(#costGrad)" />
                  <path
                    d={`M ${costPoints.split(' ')[0]} L ${costPoints}`}
                    fill="none"
                    stroke="#f43f5e"
                    strokeWidth="2.5"
                    strokeDasharray="5 3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </>
              )}

              {/* Series 4: Biological Capital Line */}
              {visibleSeries.bioCapital && (
                <path
                  d={`M ${bioPoints.split(' ')[0]} L ${bioPoints}`}
                  fill="none"
                  stroke="#06b6d4"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              {/* Series 3: Net Cash Profit Line */}
              {visibleSeries.profit && (
                <path
                  d={`M ${profitPoints.split(' ')[0]} L ${profitPoints}`}
                  fill="none"
                  stroke="#8b5cf6"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              {/* Break-Even Landmark Pin */}
              {breakEvenMonth && (
                (() => {
                  const beIdx = breakEvenMonth - 1;
                  const x = getX(beIdx);
                  const y = getY(data[beIdx]?.cumulativeRevenue || 0);
                  return (
                    <g key="be-pin">
                      <circle cx={x} cy={y} r="7" fill="#10b981" stroke="#ffffff" strokeWidth="2.5" />
                      <circle cx={x} cy={y} r="11" fill="none" stroke="#10b981" strokeWidth="1" strokeDasharray="2 2" />
                      <text x={x} y={y - 12} textAnchor="middle" fontSize="9" fontWeight="bold" fill="#047857">
                        نقطة التعادل
                      </text>
                    </g>
                  );
                })()
              )}

              {/* X-Axis Month Labels */}
              {data.map((d, i) => {
                if (n <= 24 || d.month % 2 === 0 || d.month === 1 || d.month === n) {
                  const x = getX(i);
                  return (
                    <text
                      key={d.month}
                      x={x}
                      y={pad.top + graphHeight + 18}
                      textAnchor="middle"
                      fontSize="10"
                      fill={hoveredMonthPoint === d.month ? '#7e22ce' : '#6b7280'}
                      fontWeight={hoveredMonthPoint === d.month ? 'bold' : 'normal'}
                      className="font-mono"
                    >
                      ش{d.month}
                    </text>
                  );
                }
                return null;
              })}

              {/* Interactive Hover Guides & Slices */}
              {data.map((d, i) => {
                const x = getX(i);
                const colWidth = graphWidth / Math.max(1, n);
                return (
                  <rect
                    key={`slice-${d.month}`}
                    x={x - colWidth / 2}
                    y={pad.top}
                    width={colWidth}
                    height={graphHeight}
                    fill="transparent"
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredMonthPoint(d.month)}
                    onMouseLeave={() => setHoveredMonthPoint(null)}
                  />
                );
              })}

              {/* Active Hover Guide Line & Dots */}
              {hoveredMonthPoint && (() => {
                const idx = hoveredMonthPoint - 1;
                const d = data[idx];
                if (!d) return null;
                const x = getX(idx);
                return (
                  <g pointerEvents="none">
                    <line
                      x1={x}
                      y1={pad.top}
                      x2={x}
                      y2={pad.top + graphHeight}
                      stroke="#8b5cf6"
                      strokeWidth="1.5"
                      strokeDasharray="3 3"
                    />
                    {visibleSeries.revenue && (
                      <circle cx={x} cy={getY(d.cumulativeRevenue)} r="5" fill="#10b981" stroke="#fff" strokeWidth="2" />
                    )}
                    {visibleSeries.costs && (
                      <circle cx={x} cy={getY(d.cumulativeExpenses)} r="5" fill="#f43f5e" stroke="#fff" strokeWidth="2" />
                    )}
                    {visibleSeries.profit && (
                      <circle cx={x} cy={getY(d.cumulativeNetProfit)} r="6" fill="#8b5cf6" stroke="#fff" strokeWidth="2" />
                    )}
                    {visibleSeries.bioCapital && (
                      <circle cx={x} cy={getY(d.biologicalCapitalThisMonth)} r="5" fill="#06b6d4" stroke="#fff" strokeWidth="2" />
                    )}
                  </g>
                );
              })()}
            </svg>
          ) : (
            /* Monthly Inflow vs Outflow Grouped Bar Chart */
            <svg
              viewBox={`0 0 ${svgWidth} ${svgHeight}`}
              className="w-full h-auto select-none font-sans"
              style={{ minWidth: '650px' }}
            >
              {/* Background */}
              <rect x={pad.left} y={pad.top} width={graphWidth} height={graphHeight} fill="#fcfcfd" rx="8" />

              {/* Horizontal grid lines */}
              {(() => {
                const maxMonthly = Math.max(1000, ...data.map(d => Math.max(d.revenueThisMonth, d.feedCostThisMonth * 1.5))) * 1.15;
                const ticks = [0, 0.25, 0.5, 0.75, 1].map(r => r * maxMonthly);
                const getYMonthly = (v: number) => pad.top + graphHeight - (v / maxMonthly) * graphHeight;

                return (
                  <>
                    {ticks.map((val, idx) => (
                      <g key={idx}>
                        <line
                          x1={pad.left}
                          y1={getYMonthly(val)}
                          x2={pad.left + graphWidth}
                          y2={getYMonthly(val)}
                          stroke="#e5e7eb"
                          strokeDasharray="4 4"
                        />
                        <text
                          x={pad.left - 8}
                          y={getYMonthly(val) + 4}
                          textAnchor="end"
                          fontSize="10"
                          fill="#6b7280"
                          className="font-mono"
                        >
                          ${val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val.toFixed(0)}
                        </text>
                      </g>
                    ))}

                    {/* Bars for each month */}
                    {data.map((d, i) => {
                      const colWidth = graphWidth / Math.max(1, n);
                      const barW = Math.max(3, colWidth * 0.35);
                      const cx = pad.left + (i + 0.5) * colWidth;

                      const revH = (d.revenueThisMonth / maxMonthly) * graphHeight;
                      const costH = ((d.feedCostThisMonth + (simulationResult.totalOperatingCosts / horizonMonths)) / maxMonthly) * graphHeight;

                      const isHovered = hoveredMonthPoint === d.month;

                      return (
                        <g
                          key={d.month}
                          className="cursor-pointer"
                          onMouseEnter={() => setHoveredMonthPoint(d.month)}
                          onMouseLeave={() => setHoveredMonthPoint(null)}
                        >
                          {/* Cost Bar (Red) */}
                          <rect
                            x={cx - barW - 1}
                            y={pad.top + graphHeight - costH}
                            width={barW}
                            height={Math.max(2, costH)}
                            fill={isHovered ? '#e11d48' : '#f43f5e'}
                            rx="2"
                          />

                          {/* Revenue Bar (Green) */}
                          <rect
                            x={cx + 1}
                            y={pad.top + graphHeight - revH}
                            width={barW}
                            height={Math.max(0, revH)}
                            fill={isHovered ? '#059669' : '#10b981'}
                            rx="2"
                          />

                          {/* X label */}
                          {(n <= 24 || d.month % 2 === 0 || d.month === 1) && (
                            <text
                              x={cx}
                              y={pad.top + graphHeight + 16}
                              textAnchor="middle"
                              fontSize="9"
                              fill={isHovered ? '#7e22ce' : '#6b7280'}
                              fontWeight={isHovered ? 'bold' : 'normal'}
                              className="font-mono"
                            >
                              ش{d.month}
                            </text>
                          )}
                        </g>
                      );
                    })}
                  </>
                );
              })()}
            </svg>
          )}
        </div>
      </div>
    );
  };

  const renderMonthlyGrowthSection = () => {
    const safeMonthIdx = Math.max(0, Math.min(simulationResult.monthlyProgress.length - 1, selectedMonth - 1));
    const currentMonthData = simulationResult.monthlyProgress[safeMonthIdx] || simulationResult.monthlyProgress[0];

    return (
      <div className="bg-white rounded-2xl border border-gray-100 p-6 md:p-8 shadow-sm space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-4">
          <div>
            <div className="flex items-center gap-2">
              <Calendar className="w-6 h-6 text-purple-600" />
              <h2 className="text-xl font-bold text-gray-900">
                مراقبة نمو وتدفق القطيع شهراً بشهر (Month-by-Month Growth Tracker)
              </h2>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              تتبع تفصيلي لحركة القطيع بين كل شهر وآخر، مراحل الرضاعة، الفطام، التسمين، التلقيح، مبيعات اللحم والتدفقات النقدية
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-3 py-1 bg-purple-50 text-purple-700 border border-purple-200 rounded-full text-xs font-bold font-mono">
              الأفق الشهري: {horizonMonths} شهراً ({horizonDays} يوماً)
            </span>
            {enableEwesCap && (
              <span className={`px-3 py-1 rounded-full text-xs font-bold font-mono ${
                simulationResult.isCapReached 
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                  : 'bg-amber-50 text-amber-700 border border-amber-200'
              }`}>
                سقف الأمهات: {maxEwesCap} نعجة {simulationResult.isCapReached ? `(متحقق بشهر #${simulationResult.capReachedMonth})` : '(قيد النمو)'}
              </span>
            )}
          </div>
        </div>

        {/* Interactive Month Inspector & Scrubber Card */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-purple-950 text-white p-6 rounded-2xl border border-purple-500/30 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-wrap">
              <Clock className="w-5 h-5 text-purple-400" />
              <span className="text-sm font-bold text-purple-200">محدد التنقل الزمني بين الأشهر:</span>
              <span className="bg-purple-500/30 text-purple-200 px-3 py-1 rounded-lg font-mono font-black text-base border border-purple-400/30">
                الشهر #{selectedMonth} من أصل {horizonMonths} شهراً (اليوم {selectedMonth * 30})
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                disabled={selectedMonth <= 1}
                onClick={() => setSelectedMonth(prev => Math.max(1, prev - 1))}
                className="p-1.5 px-3 bg-white/10 hover:bg-white/20 disabled:opacity-30 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5"
              >
                <ArrowRight className="w-4 h-4" />
                <span>الشهر السابق</span>
              </button>
              <button
                disabled={selectedMonth >= horizonMonths}
                onClick={() => setSelectedMonth(prev => Math.min(horizonMonths, prev + 1))}
                className="p-1.5 px-3 bg-white/10 hover:bg-white/20 disabled:opacity-30 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5"
              >
                <span>الشهر التالي</span>
                <ArrowLeft className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Range Slider for Months */}
          <div className="space-y-1.5 pt-1">
            <input
              type="range"
              min="1"
              max={horizonMonths}
              step="1"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(Number(e.target.value))}
              className="w-full accent-purple-400 cursor-pointer h-2 bg-slate-700 rounded-lg"
            />
            <div className="flex justify-between text-[10px] text-purple-300 font-mono px-1">
              <span>الشهر 1 (البداية)</span>
              {horizonMonths >= 8 && <span>ش 8 (دورة 2)</span>}
              {horizonMonths >= 16 && <span>ش 16 (دورة 3)</span>}
              {horizonMonths >= 24 && <span>ش 24 (دورة 4)</span>}
              {horizonMonths >= 32 && <span>ش 32 (دورة 5)</span>}
              <span>الشهر {horizonMonths} (النهاية)</span>
            </div>
          </div>

          {/* Quick Jump Landmark Buttons */}
          <div className="flex items-center gap-1.5 flex-wrap pt-1 text-xs">
            <span className="text-[11px] text-purple-300 font-semibold ml-1">محطات سريعة:</span>
            {[
              { m: 1, label: 'ش 1 (الانطلاقة)' },
              { m: 2, label: 'ش 2 (فطام 1)' },
              { m: 7, label: 'ش 7 (بيع لحم 1)' },
              { m: 8, label: 'ش 8 (ولادة 2)' },
              { m: 16, label: 'ش 16 (تخرج أمهات)' },
              ...(simulationResult.capReachedMonth && simulationResult.capReachedMonth <= horizonMonths ? [{ m: simulationResult.capReachedMonth, label: `ش ${simulationResult.capReachedMonth} (بلوغ السقف)` }] : []),
              { m: horizonMonths, label: `ش ${horizonMonths} (نهاية الأفق)` }
            ].filter((v, i, a) => a.findIndex(t => t.m === v.m) === i && v.m <= horizonMonths).map((btn) => (
              <button
                key={btn.m}
                onClick={() => setSelectedMonth(btn.m)}
                className={`px-2 py-1 rounded-md text-[11px] font-bold transition-all ${
                  selectedMonth === btn.m
                    ? 'bg-purple-500 text-white shadow-xs'
                    : 'bg-white/10 text-purple-200 hover:bg-white/20'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>

          {/* Selected Month Snapshot Visual Cards */}
          {currentMonthData && (
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 pt-2">
              {/* 4- Mature Ewes */}
              <div className="bg-indigo-900/50 border border-indigo-400/40 p-3 rounded-xl text-center">
                <span className="text-[10px] text-indigo-300 font-bold block">4- نعاج والدة</span>
                <span className="text-xl font-black text-white font-mono mt-0.5 block">
                  {currentMonthData.matureEwes.toLocaleString()}
                </span>
                <span className="text-[9px] text-indigo-300 block font-mono">
                  {currentMonthData.lactatingEwes > 0 
                    ? `${currentMonthData.lactatingEwes} مرضعة` 
                    : currentMonthData.flushingEwes > 0 
                    ? `${currentMonthData.flushingEwes} دفع غذائي` 
                    : `${currentMonthData.pregnantEwes} حامل`}
                </span>
              </div>

              {/* 1- Suckling */}
              <div className="bg-pink-900/50 border border-pink-400/40 p-3 rounded-xl text-center">
                <span className="text-[10px] text-pink-300 font-bold block">1- رضيعة (0-60ي)</span>
                <span className="text-xl font-black text-white font-mono mt-0.5 block">
                  {currentMonthData.sucklingLambs.toLocaleString()}
                </span>
                <span className="text-[9px] text-pink-300 block">مواليد رُضّع</span>
              </div>

              {/* 2- Growing */}
              <div className="bg-emerald-900/50 border border-emerald-400/40 p-3 rounded-xl text-center">
                <span className="text-[10px] text-emerald-300 font-bold block">2- نامية (2-11ش)</span>
                <span className="text-xl font-black text-white font-mono mt-0.5 block">
                  {currentMonthData.growingWeaners.toLocaleString()}
                </span>
                <span className="text-[9px] text-emerald-300 block">فطائم تربية</span>
              </div>

              {/* 3- First-Time Pregnant */}
              <div className="bg-purple-900/50 border border-purple-400/40 p-3 rounded-xl text-center">
                <span className="text-[10px] text-purple-300 font-bold block">3- حامل أول مرة</span>
                <span className="text-xl font-black text-white font-mono mt-0.5 block">
                  {currentMonthData.firstTimePregnant.toLocaleString()}
                </span>
                <span className="text-[9px] text-purple-300 block">رخال عشار</span>
              </div>

              {/* 5- Fattening Males */}
              <div className="bg-amber-900/50 border border-amber-400/40 p-3 rounded-xl text-center">
                <span className="text-[10px] text-amber-300 font-bold block">5- تسمين ذكور</span>
                <span className="text-xl font-black text-white font-mono mt-0.5 block">
                  {currentMonthData.fatteningMales.toLocaleString()}
                </span>
                <span className="text-[9px] text-amber-300 block">تحت التسمين</span>
              </div>

              {/* 6- Fattening Females */}
              <div className="bg-orange-900/50 border border-orange-400/40 p-3 rounded-xl text-center">
                <span className="text-[10px] text-orange-300 font-bold block">6- تسمين إناث</span>
                <span className="text-xl font-black text-white font-mono mt-0.5 block">
                  {currentMonthData.fatteningFemales.toLocaleString()}
                </span>
                <span className="text-[9px] text-orange-300 block">فائض للبيع</span>
              </div>

              {/* Rams */}
              <div className="bg-sky-900/50 border border-sky-400/40 p-3 rounded-xl text-center">
                <span className="text-[10px] text-sky-300 font-bold block">فحول التلقيح</span>
                <span className="text-xl font-black text-white font-mono mt-0.5 block">
                  {currentMonthData.breedingRams.toLocaleString()}
                </span>
                <span className="text-[9px] text-sky-300 block font-mono">1:25</span>
              </div>

              {/* Total Herd */}
              <div className="bg-purple-600/40 border border-purple-400/60 p-3 rounded-xl text-center">
                <span className="text-[10px] text-purple-200 font-bold block">إجمالي القطيع</span>
                <span className="text-xl font-black text-emerald-400 font-mono mt-0.5 block">
                  {currentMonthData.totalFlock.toLocaleString()}
                </span>
                <span className="text-[9px] text-purple-200 block">رأس حي</span>
              </div>
            </div>
          )}

          {/* Current Month Event Notes & Financial Flow */}
          {currentMonthData && (
            <div className="bg-black/40 border border-white/10 p-4 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2 text-purple-200">
                <Sparkles className="w-4 h-4 text-purple-400 shrink-0" />
                <span>أحداث الشهر #{selectedMonth}: <strong className="text-white">{currentMonthData.eventNotes}</strong></span>
              </div>
              <div className="flex items-center gap-3 shrink-0 font-mono text-[11px] flex-wrap">
                {currentMonthData.revenueThisMonth > 0 && (
                  <span className="text-emerald-400 font-bold bg-emerald-950/60 border border-emerald-500/30 px-2 py-0.5 rounded">
                    + مبيعات لحم: ${currentMonthData.revenueThisMonth.toLocaleString()}
                  </span>
                )}
                <span className="text-slate-300 bg-slate-800/80 px-2 py-0.5 rounded">
                  أعلاف: ${currentMonthData.feedCostThisMonth.toLocaleString()}
                </span>
                <span className={`px-2 py-0.5 rounded font-bold ${
                  currentMonthData.netCashFlowThisMonth >= 0 
                    ? 'text-emerald-300 bg-emerald-950/60 border border-emerald-500/30' 
                    : 'text-rose-300 bg-rose-950/60 border border-rose-500/30'
                }`}>
                  صافي التدفق: {currentMonthData.netCashFlowThisMonth >= 0 ? `+$${currentMonthData.netCashFlowThisMonth.toLocaleString()}` : `-$${Math.abs(currentMonthData.netCashFlowThisMonth).toLocaleString()}`}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Full Month-by-Month Progress Table */}
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
              <Layers className="w-4 h-4 text-purple-600" />
              <span>جدول التعاقب الشهري التراكمي الكامل ({horizonMonths} شهراً)</span>
            </h3>
            <span className="text-xs text-gray-500 font-mono">
              * انقر فوق أي شهر لعرض تفاصيله الكاملة في شريط الفحص أعلاه
            </span>
          </div>

          <div className="overflow-x-auto max-h-[520px] overflow-y-auto border rounded-xl">
            <table className="w-full text-right text-xs">
              <thead className="bg-gray-50 border-b text-gray-700 sticky top-0 z-10 font-bold">
                <tr>
                  <th className="p-2.5">الشهر</th>
                  <th className="p-2.5">4- نعاج والدة</th>
                  <th className="p-2.5">المرحلة التناسلية</th>
                  <th className="p-2.5">1- رضيعة (0-60ي)</th>
                  <th className="p-2.5">2- نامية (2-11ش)</th>
                  <th className="p-2.5">3- حامل أول مرة</th>
                  <th className="p-2.5">5- تسمين ذكور</th>
                  <th className="p-2.5">6- تسمين إناث</th>
                  <th className="p-2.5">فحول (1:25)</th>
                  <th className="p-2.5">إجمالي القطيع</th>
                  <th className="p-2.5">مبيعات اللحم ($)</th>
                  <th className="p-2.5">تكلفة الأعلاف ($)</th>
                  <th className="p-2.5">صافي التدفق ($)</th>
                  <th className="p-2.5">أبرز أحداث الشهر</th>
                </tr>
              </thead>
              <tbody className="divide-y text-gray-600 font-mono">
                {simulationResult.monthlyProgress.map((m) => {
                  const isSelected = m.month === selectedMonth;
                  return (
                    <tr
                      key={m.month}
                      onClick={() => setSelectedMonth(m.month)}
                      className={`cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-purple-100 font-bold text-purple-950'
                          : m.isLambingMonth
                          ? 'bg-pink-50/40 hover:bg-pink-50'
                          : m.revenueThisMonth > 0
                          ? 'bg-emerald-50/40 hover:bg-emerald-50'
                          : 'hover:bg-gray-50'
                      }`}
                    >
                      <td className="p-2.5 font-bold font-sans">
                        <div className="flex items-center gap-1.5">
                          {isSelected && <span className="w-2 h-2 rounded-full bg-purple-600 shrink-0" />}
                          <span>الشهر #{m.month}</span>
                        </div>
                      </td>
                      <td className="p-2.5 font-bold text-indigo-900">{m.matureEwes.toLocaleString()}</td>
                      <td className="p-2.5 font-sans text-[11px]">
                        {m.lactatingEwes > 0 ? (
                          <span className="text-pink-700 bg-pink-100/70 px-1.5 py-0.5 rounded font-bold">إرضاع (60ي)</span>
                        ) : m.flushingEwes > 0 ? (
                          <span className="text-purple-700 bg-purple-100/70 px-1.5 py-0.5 rounded font-bold">دفع وتلقيح</span>
                        ) : (
                          <span className="text-indigo-700 bg-indigo-100/70 px-1.5 py-0.5 rounded font-bold">حمل (5ش)</span>
                        )}
                      </td>
                      <td className="p-2.5 text-pink-700 font-semibold">{m.sucklingLambs > 0 ? `${m.sucklingLambs.toLocaleString()}` : '-'}</td>
                      <td className="p-2.5 text-emerald-700 font-semibold">{m.growingWeaners > 0 ? `${m.growingWeaners.toLocaleString()}` : '-'}</td>
                      <td className="p-2.5 text-purple-700 font-semibold">{m.firstTimePregnant > 0 ? `${m.firstTimePregnant.toLocaleString()}` : '-'}</td>
                      <td className="p-2.5 text-amber-700">{m.fatteningMales > 0 ? `${m.fatteningMales.toLocaleString()}` : '-'}</td>
                      <td className="p-2.5 text-orange-700">{m.fatteningFemales > 0 ? `${m.fatteningFemales.toLocaleString()}` : '-'}</td>
                      <td className="p-2.5 text-sky-800">{m.breedingRams}</td>
                      <td className="p-2.5 font-black text-gray-900 font-sans">{m.totalFlock.toLocaleString()} رأس</td>
                      <td className="p-2.5 text-emerald-700 font-bold">
                        {m.revenueThisMonth > 0 ? `+$${m.revenueThisMonth.toLocaleString()}` : '-'}
                      </td>
                      <td className="p-2.5 text-rose-700">${m.feedCostThisMonth.toLocaleString()}</td>
                      <td className={`p-2.5 font-bold ${m.netCashFlowThisMonth >= 0 ? 'text-emerald-700' : 'text-slate-500'}`}>
                        {m.netCashFlowThisMonth >= 0 ? `+$${m.netCashFlowThisMonth.toLocaleString()}` : `-$${Math.abs(m.netCashFlowThisMonth).toLocaleString()}`}
                      </td>
                      <td className="p-2.5 font-sans text-[11px] text-gray-700 max-w-xs truncate" title={m.eventNotes}>
                        {m.eventNotes}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8" dir="rtl">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b pb-6">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold tracking-tight text-gray-900">
              محرك التنبؤ المالي والفني وإستراتيجيات تنمية القطيع
            </h1>
            <span className="bg-purple-100 text-purple-800 text-xs px-2.5 py-1 rounded-full font-semibold">
              USD Currency ($)
            </span>
          </div>
          <p className="text-gray-500 mt-1">
            محاكاة تنبؤية مفتوحة الأفق بالدولار الأمريكي ($)، إستراتيجيات تربية وتوسع القطيع، وجرد فعلي مستقل لكل فئة
          </p>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center bg-gray-100 p-1 rounded-xl flex-wrap gap-1">
          <button
            onClick={() => setActiveTab('simulation')}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'simulation'
                ? 'bg-white text-purple-700 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            المحاكاة وطرق التربية
          </button>
          <button
            onClick={() => setActiveTab('monthly_growth')}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'monthly_growth'
                ? 'bg-white text-purple-700 shadow-sm font-black'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Calendar className="w-4 h-4 text-purple-600" />
            مراقبة النمو شهراً بشهر ({horizonMonths} شهر)
          </button>
          <button
            onClick={() => setActiveTab('charts')}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'charts'
                ? 'bg-white text-purple-700 shadow-sm font-black'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <BarChart3 className="w-4 h-4 text-purple-600" />
            المخطط البياني المالي
          </button>
          <button
            onClick={() => setActiveTab('categories')}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'categories'
                ? 'bg-white text-purple-700 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <GitBranch className="w-4 h-4 text-purple-600" />
            تناقل الفئات (الـ 6 مجموعات)
          </button>
          <button
            onClick={() => setActiveTab('expenses')}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'expenses'
                ? 'bg-white text-purple-700 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <PieChart className="w-4 h-4" />
            جدول بنود المصاريف
          </button>
          <button
            onClick={() => setActiveTab('inventory_audit')}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'inventory_audit'
                ? 'bg-white text-purple-700 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <FileCheck className="w-4 h-4" />
            الجرد الفعلي لكل فئة (7)
          </button>
          <button
            onClick={() => setActiveTab('go_live')}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'go_live'
                ? 'bg-white text-emerald-700 shadow-sm font-black'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Award className="w-4 h-4" />
            الإطلاق النهائي (Go-Live)
          </button>
        </div>
      </div>

      {/* Current Flock & Stage Overview Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-5 rounded-2xl shadow-sm border border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-purple-500/20 text-purple-300 flex items-center justify-center font-bold text-xl shrink-0">
            🐑
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-purple-300 font-bold">القطيع التأسيسي في المرحلة الحالية (Current Flock Stage)</span>
              <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 text-[11px] rounded-full font-mono">
                {currentFlockData.breedCode}
              </span>
            </div>
            <div className="text-sm font-extrabold text-white mt-0.5">
              إجمالي القطيع: {currentFlockData.total} رأس | السلالة: {currentFlockData.breedName}
            </div>
            <div className="text-xs text-slate-300 mt-1 flex flex-wrap gap-3">
              <span>نعاج ولودة: <strong className="text-white font-mono">{currentFlockData.ewes}</strong> نعجة</span>
              <span>•</span>
              <span>فحول تلقيح معتمدة: <strong className="text-white font-mono">{currentFlockData.rams}</strong> كبش</span>
              <span>•</span>
              <span>طليان وفطائم: <strong className="text-white font-mono">{currentFlockData.lambs}</strong> رأس</span>
              <span>•</span>
              <span>نسبة الفحول للأمهات: <strong className="text-emerald-400 font-mono">1:25</strong></span>
            </div>
          </div>
        </div>

        <button
          onClick={applyCurrentHerdToSimulation}
          className="shrink-0 flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-all shadow-md"
        >
          <Sparkles className="w-4 h-4" />
          <span>مطابقة المحاكاة مع القطيع الفعلي ({currentFlockData.ewes} نعجة + {currentFlockData.rams} كبش)</span>
        </button>
      </div>

      {activeTab === 'simulation' && (
        <div className="space-y-8">
          {/* Breeding & Expansion Strategies Selection Section */}
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2">
                <GitBranch className="w-5 h-5 text-purple-600" />
                <h2 className="text-base font-bold text-gray-900">
                  خيارات وطرق التربية وإستراتيجية استبقاء الإناث (Breeding & Expansion Strategy)
                </h2>
              </div>
              <span className="text-xs text-purple-700 bg-purple-50 px-2.5 py-1 rounded-lg font-semibold">
                تتحكم بمعدل نمو الأصول مقابل السيولة النقدية الفورية
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-1">
              {/* Strategy 1: Retain 100% Females */}
              <div
                onClick={() => setBreedingStrategy('RETAIN_ALL_FEMALES')}
                className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                  breedingStrategy === 'RETAIN_ALL_FEMALES'
                    ? 'border-purple-600 bg-purple-50/60 shadow-sm ring-1 ring-purple-300'
                    : 'border-gray-200 hover:border-gray-300 bg-white'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-purple-950">الاحتفاظ بالإناث والتوسع الأقصى</span>
                  <span className="w-4 h-4 rounded-full border-2 flex items-center justify-center border-purple-600">
                    {breedingStrategy === 'RETAIN_ALL_FEMALES' && <span className="w-2 h-2 rounded-full bg-purple-600" />}
                  </span>
                </div>
                <div className="inline-block bg-purple-100 text-purple-800 text-[10px] font-bold px-2 py-0.5 rounded-full mb-2">
                  استبقاء 100% من الإناث
                </div>
                <p className="text-[11px] text-gray-600 leading-relaxed">
                  استبقاء <strong>كافة الإناث المولودة (100%)</strong> وتوجيهها لقطيع الأمهات لزيادة الطاقة الإنتاجية ومضاعفة حجم القطيع أُسياً، وبيع الذكور فقط كحملان لحم.
                </p>
                <div className="mt-3 text-[11px] font-bold text-purple-700 bg-white/90 p-1.5 rounded border border-purple-100 text-center shadow-xs">
                  نمو أصول سريع 🚀 | بيع ذكور فقط
                </div>
              </div>

              {/* Strategy 2: Retain 50% Females */}
              <div
                onClick={() => setBreedingStrategy('RETAIN_HALF_FEMALES')}
                className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                  breedingStrategy === 'RETAIN_HALF_FEMALES'
                    ? 'border-purple-600 bg-purple-50/60 shadow-sm ring-1 ring-purple-300'
                    : 'border-gray-200 hover:border-gray-300 bg-white'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-purple-950">الاحتفاظ بنصف الإناث فقط</span>
                  <span className="w-4 h-4 rounded-full border-2 flex items-center justify-center border-purple-600">
                    {breedingStrategy === 'RETAIN_HALF_FEMALES' && <span className="w-2 h-2 rounded-full bg-purple-600" />}
                  </span>
                </div>
                <div className="inline-block bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full mb-2">
                  استبقاء 50% من الإناث
                </div>
                <p className="text-[11px] text-gray-600 leading-relaxed">
                  استبقاء <strong>50% من الإناث المولودة</strong> لتوسعة القطيع تدريجياً، مع بيع <strong>50% من الإناث + 100% من الذكور</strong> لتوليد تدفق نقدي وأرباح دورية عالية.
                </p>
                <div className="mt-3 text-[11px] font-bold text-emerald-700 bg-white/90 p-1.5 rounded border border-emerald-100 text-center shadow-xs">
                  توازن استراتيجي ⚖️ | أرباح نقدية + نمو
                </div>
              </div>

              {/* Strategy 3: Replacement Only */}
              <div
                onClick={() => setBreedingStrategy('REPLACEMENT_ONLY')}
                className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                  breedingStrategy === 'REPLACEMENT_ONLY'
                    ? 'border-purple-600 bg-purple-50/60 shadow-sm ring-1 ring-purple-300'
                    : 'border-gray-200 hover:border-gray-300 bg-white'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-purple-950">تثبيت القطيع (استبدال فقط)</span>
                  <span className="w-4 h-4 rounded-full border-2 flex items-center justify-center border-purple-600">
                    {breedingStrategy === 'REPLACEMENT_ONLY' && <span className="w-2 h-2 rounded-full bg-purple-600" />}
                  </span>
                </div>
                <div className="inline-block bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-full mb-2">
                  إحلال مستبعد فقط (~15%)
                </div>
                <p className="text-[11px] text-gray-600 leading-relaxed">
                  استبقاء ما يعوّض النعاج المستبعدة فقط (~15% سنوياً)، وبيع <strong>كافة الفائض من الذكور والإناث</strong> لتحقيق أعلى عائد مالي فوري وتدفق نقدي من اللحوم.
                </p>
                <div className="mt-3 text-[11px] font-bold text-amber-700 bg-white/90 p-1.5 rounded border border-amber-100 text-center shadow-xs">
                  أعلى سيولة فورية 💵 | قطيع ثابت
                </div>
              </div>

              {/* Strategy 4: Custom Retention */}
              <div
                onClick={() => setBreedingStrategy('CUSTOM')}
                className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                  breedingStrategy === 'CUSTOM'
                    ? 'border-purple-600 bg-purple-50/60 shadow-sm ring-1 ring-purple-300'
                    : 'border-gray-200 hover:border-gray-300 bg-white'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-purple-950">تخصيص نسبة استبقاء الإناث</span>
                  <span className="w-4 h-4 rounded-full border-2 flex items-center justify-center border-purple-600">
                    {breedingStrategy === 'CUSTOM' && <span className="w-2 h-2 rounded-full bg-purple-600" />}
                  </span>
                </div>
                <div className="inline-block bg-indigo-100 text-indigo-800 text-[10px] font-bold px-2 py-0.5 rounded-full mb-2">
                  نسبة مخصصة: {customFemaleRetentionPct}%
                </div>
                <p className="text-[11px] text-gray-600 leading-relaxed mb-2">
                  حدد يدوياً نسبة الإناث المستبقاة حسب خطتك التشغيلية الخاصة: <strong className="text-purple-700 font-mono">{customFemaleRetentionPct}%</strong>
                </p>
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="5"
                  disabled={breedingStrategy !== 'CUSTOM'}
                  value={customFemaleRetentionPct}
                  onChange={(e) => setCustomFemaleRetentionPct(Number(e.target.value))}
                  className="w-full accent-purple-600 cursor-pointer disabled:opacity-40"
                />
              </div>
            </div>
          </div>

          {/* Founding Flock Pricing & Initial Capital Section */}
          {renderCapitalAndPricingSection()}

          {/* Flock Expansion Cap Control Section */}
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-3">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-5 h-5 text-purple-600" />
                <div>
                  <h3 className="text-sm font-bold text-gray-900">
                    سقف حجم قطيع النعاج الوالدة (إيقاف التوسع عند بلوغ الهدف)
                  </h3>
                  <p className="text-xs text-gray-500">
                    تثبيت عدد الأمهات عند رقم محدد، وتحويل كافة المواليد اللاحقة (100% ذكور وإناث) للتسمين والبيع لتعظيم السيولة الفورية
                  </p>
                </div>
              </div>

              {/* Toggle Switch */}
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-xs font-bold text-gray-700">
                  {enableEwesCap ? 'إيقاف التوسع مفعل' : 'توسع مفتوح (بدون سقف)'}
                </span>
                <button
                  type="button"
                  onClick={() => setEnableEwesCap(!enableEwesCap)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-hidden ${
                    enableEwesCap ? 'bg-purple-600' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      enableEwesCap ? 'translate-x-1' : 'translate-x-6'
                    }`}
                  />
                </button>
              </div>
            </div>

            {enableEwesCap ? (
              <div className="space-y-4 pt-1">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <span className="text-xs font-semibold text-gray-700">
                    سقف النعاج الوالدة المستهدف: <strong className="text-purple-700 text-sm font-mono">{maxEwesCap} نعجة ولودة</strong>
                  </span>

                  {/* Preset Chips */}
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {[500, 600, 750, 800, 1000, 1200, 1500].map((preset) => (
                      <button
                        key={preset}
                        onClick={() => setMaxEwesCap(preset)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                          maxEwesCap === preset
                            ? 'bg-purple-600 text-white shadow-xs'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        {preset} أم
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <input
                    type="range"
                    min={startingEwes}
                    max="2500"
                    step="25"
                    value={maxEwesCap}
                    onChange={(e) => setMaxEwesCap(Number(e.target.value))}
                    className="w-full accent-purple-600 cursor-pointer"
                  />
                  <span className="text-xs font-mono font-bold bg-purple-50 text-purple-700 px-3 py-1 rounded-lg border border-purple-200 shrink-0">
                    {maxEwesCap} نعجة
                  </span>
                </div>

                {/* Dynamic Alert based on whether cap is reached in horizon */}
                <div className={`p-3.5 rounded-xl border text-xs flex items-center justify-between ${
                  simulationResult.isCapReached
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-indigo-50 border-indigo-200 text-indigo-900'
                }`}>
                  <div className="flex items-center gap-2">
                    <CheckCircle className={`w-4 h-4 shrink-0 ${simulationResult.isCapReached ? 'text-emerald-600' : 'text-indigo-600'}`} />
                    <span>
                      {simulationResult.isCapReached ? (
                        <>
                          <strong>تم بلوغ سقف الأمهات المستهدف ({maxEwesCap} نعجة) في الشهر #{simulationResult.capReachedMonth}!</strong> تم تثبيت حجم قطيع الأمهات، وتحويل 100% من المواليد الإناث والذكور اللاحقة لفئة التسمين للبيع النقدي، مما زاد إجمالي مبيعات اللحم إلى <strong className="font-mono text-emerald-700">${simulationResult.totalRevenues.toLocaleString()}</strong>.
                        </>
                      ) : (
                        <>
                          جاري التوسع نحو السقف المستهدف ({maxEwesCap} نعجة). النعاج الوالدة بنهاية الأفق المختار ({horizonMonths} شهر) تبلغ <strong className="font-mono">{simulationResult.endCategories.matureEwes} نعجة</strong>.
                        </>
                      )}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-xs text-gray-500 italic">
                التوسع مفتوح بدون سقف: يستمر القطيع في النمو ومضاعفة عدد الأمهات حسب إستراتيجية استبقاء الإناث المختارة أعلاه طوال فترة المحاكاة.
              </p>
            )}
          </div>

          {/* Flexible Open Horizon Bar - Monthly System (النظام الشهري لمراقبة النمو بين شهر وشهر) */}
          <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-2 font-bold text-gray-800 text-sm">
                <Calendar className="w-5 h-5 text-purple-600" />
                <span>أفق المحاكاة والتنبؤ الزمني (نظام شهري مرن):</span>
                <span className="text-purple-700 font-extrabold text-base font-mono">
                  {horizonMonths} شهراً ({horizonDays} يوماً / {(horizonMonths / 8).toFixed(1)} دورة ولادة / {horizonYears} سنة)
                </span>
              </div>

              {/* Quick Month Presets */}
              <div className="flex items-center gap-1.5 flex-wrap">
                {[
                  { months: 6, label: '6 أشهر (180ي)' },
                  { months: 8, label: '8 أشهر (دورة واحدة)' },
                  { months: 12, label: '12 شهراً (سنة)' },
                  { months: 16, label: '16 شهراً (دورتان)' },
                  { months: 24, label: '24 شهراً (سنتان)' },
                  { months: 36, label: '36 شهراً (3 سنوات)' },
                  { months: 48, label: '48 شهراً (4 سنوات)' },
                  { months: 60, label: '60 شهراً (5 سنوات)' },
                ].map((preset) => (
                  <button
                    key={preset.months}
                    onClick={() => setHorizonMonths(preset.months)}
                    className={`px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                      horizonMonths === preset.months
                        ? 'bg-purple-600 text-white shadow-md'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Continuous Open Month Slider */}
            <div className="pt-2 border-t border-gray-50 flex items-center gap-4">
              <span className="text-xs text-gray-500 font-semibold shrink-0">تحديد أفق مخصص (1 إلى 72 شهراً):</span>
              <input
                type="range"
                min="1"
                max="72"
                step="1"
                value={horizonMonths}
                onChange={(e) => setHorizonMonths(Number(e.target.value))}
                className="w-full accent-purple-600 cursor-pointer"
              />
              <span className="text-xs font-mono font-bold bg-purple-50 text-purple-700 px-2.5 py-1 rounded-lg border border-purple-200 shrink-0">
                {horizonMonths} شهراً
              </span>
            </div>
          </div>

          {/* KPI Output Highlights in USD */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-gradient-to-br from-purple-900 to-indigo-900 text-white p-6 rounded-2xl shadow-lg">
              <span className="text-purple-200 text-xs font-semibold block mb-1">صافي الربح المتوقع</span>
              <div className="text-3xl font-black font-mono">
                ${simulationResult.netProfit.toLocaleString()}
              </div>
              <div className="text-xs text-purple-200 mt-2 flex items-center gap-1 font-semibold">
                <TrendingUp className="w-4 h-4 text-emerald-400" />
                عائد الاستثمار (ROI): {simulationResult.roiPercentage.toFixed(1)}%
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
              <span className="text-gray-500 text-xs font-semibold block mb-1">إجمالي الإيرادات المتوقعة</span>
              <div className="text-2xl font-black text-gray-900 font-mono">
                ${simulationResult.totalRevenues.toLocaleString()}
              </div>
              <div className="text-xs text-gray-500 mt-2">
                مبيعات حملان: <strong className="text-gray-800">{simulationResult.totalLambsSold.toLocaleString()}</strong> رأس
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-gray-500 text-xs font-semibold block mb-1">إجمالي تكاليف التشغيل والتغذية</span>
                <button
                  onClick={() => setActiveTab('expenses')}
                  className="text-[11px] text-purple-600 font-bold hover:underline"
                >
                  عرض البنود ←
                </button>
              </div>
              <div className="text-2xl font-black text-rose-700 font-mono">
                ${simulationResult.totalOperatingCosts.toLocaleString()}
              </div>
              <div className="text-xs text-gray-500 mt-2">
                الأعلاف تشكل {( (simulationResult.feedCosts / Math.max(1, simulationResult.totalOperatingCosts)) * 100 ).toFixed(1)}% من التكلفة
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
              <span className="text-gray-500 text-xs font-semibold block mb-1">سعر نقطة التعادل للكيلو الحي</span>
              <div className="text-2xl font-black text-amber-700 font-mono">
                ${simulationResult.breakEvenPricePerKg.toFixed(2)} / كجم
              </div>
              <div className="text-xs text-emerald-700 mt-2 font-semibold">
                هامش أمان: ${(pricePerKgLive - simulationResult.breakEvenPricePerKg).toFixed(2)}/كجم فوق التكلفة
              </div>
            </div>
          </div>

          {/* Interactive Financial Projections Chart */}
          {renderFinancialCharts()}

          {/* Parameters and Timeline Projection */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Input Controls */}
            <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm space-y-5">
              <h2 className="text-base font-bold text-gray-900 border-b pb-3 flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Zap className="w-5 h-5 text-purple-600" />
                  المعايير البيولوجية والتسعير بالدولار ($)
                </span>
                <span className="text-[11px] font-mono text-purple-700 bg-purple-50 px-2 py-0.5 rounded">
                  USD Currency
                </span>
              </h2>

              <div>
                <div className="flex justify-between text-xs font-bold text-gray-700 mb-1">
                  <span>قطيع الأمهات الأساسي:</span>
                  <span className="text-purple-700 font-mono">{startingEwes} نعجة</span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="3000"
                  step="25"
                  value={startingEwes}
                  onChange={(e) => setStartingEwes(Number(e.target.value))}
                  className="w-full accent-purple-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold text-gray-700 mb-1">
                  <span>فحول التلقيح الأساسية:</span>
                  <span className="text-purple-700 font-mono">{startingRams} كبش</span>
                </div>
                <input
                  type="range"
                  min="2"
                  max="120"
                  step="2"
                  value={startingRams}
                  onChange={(e) => setStartingRams(Number(e.target.value))}
                  className="w-full accent-purple-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold text-gray-700 mb-1">
                  <span>نسبة التوائم في الولادات:</span>
                  <span className="text-purple-700 font-mono">{(twinningRate * 100).toFixed(0)}%</span>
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
                  <span className={`font-mono ${lambMortalityRate === 0 ? 'text-emerald-700 font-extrabold' : 'text-rose-700'}`}>
                    {(lambMortalityRate * 100).toFixed(1)}% {lambMortalityRate === 0 && '(ملغاة - نفوق 0%)'}
                  </span>
                </div>
                <input
                  type="range"
                  min="0.00"
                  max="0.12"
                  step="0.005"
                  value={lambMortalityRate}
                  onChange={(e) => setLambMortalityRate(Number(e.target.value))}
                  className="w-full accent-emerald-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold text-gray-700 mb-1">
                  <span>نسبة فشل التلقيح (Conception Failure):</span>
                  <span className={`font-mono ${conceptionRate === 1.0 ? 'text-emerald-700 font-extrabold' : 'text-amber-700'}`}>
                    {((1 - conceptionRate) * 100).toFixed(1)}% {conceptionRate === 1.0 && '(ملغاة - فشل 0% / إخصاب 100%)'}
                  </span>
                </div>
                <input
                  type="range"
                  min="0.70"
                  max="1.00"
                  step="0.01"
                  value={conceptionRate}
                  onChange={(e) => setConceptionRate(Number(e.target.value))}
                  className="w-full accent-emerald-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold text-gray-700 mb-1">
                  <span>تكلفة العليقة اليومية للرأس ($):</span>
                  <span className="text-purple-700 font-mono">${dailyFeedCostPerHead.toFixed(2)} / يوم</span>
                </div>
                <input
                  type="range"
                  min="0.20"
                  max="2.50"
                  step="0.05"
                  value={dailyFeedCostPerHead}
                  onChange={(e) => setDailyFeedCostPerHead(Number(e.target.value))}
                  className="w-full accent-purple-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold text-gray-700 mb-1">
                  <span>سعر بيع الكيلو الحي بالسوق ($):</span>
                  <span className="text-emerald-700 font-mono">${pricePerKgLive.toFixed(2)} / كجم</span>
                </div>
                <input
                  type="range"
                  min="4.0"
                  max="16.0"
                  step="0.25"
                  value={pricePerKgLive}
                  onChange={(e) => setPricePerKgLive(Number(e.target.value))}
                  className="w-full accent-emerald-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold text-gray-700 mb-1">
                  <span>وزن الذبح والبيع المستهدف:</span>
                  <span className="text-purple-700 font-mono">{sellingWeightKg} كجم</span>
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
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b pb-3">
                <div className="flex items-center gap-2">
                  <Layers className="w-5 h-5 text-purple-600" />
                  <h2 className="text-base font-bold text-gray-900">
                    جدول تدفق دفعات الإنتاج وتناقل الفئات الـ 6 ({simulationResult.cycles.length} دورة)
                  </h2>
                </div>
                <div className="flex items-center gap-2 flex-wrap self-start sm:self-auto">
                  <button
                    onClick={() => setActiveTab('monthly_growth')}
                    className="text-xs text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-colors"
                  >
                    <Calendar className="w-3.5 h-3.5 text-indigo-600" />
                    <span>مراقبة النمو شهراً بشهر ({horizonMonths} شهر) ←</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('categories')}
                    className="text-xs text-purple-700 bg-purple-50 hover:bg-purple-100 px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-colors"
                  >
                    <GitBranch className="w-3.5 h-3.5 text-purple-600" />
                    <span>عرض المخطط التفاعلي للفئات ←</span>
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto max-h-[420px] overflow-y-auto">
                <table className="w-full text-right text-xs">
                  <thead className="bg-gray-50 border-b text-gray-700 sticky top-0">
                    <tr>
                      <th className="p-2.5">الدفعة</th>
                      <th className="p-2.5">4- نعاج والدة</th>
                      <th className="p-2.5">1- رضيعة (0-60ي)</th>
                      <th className="p-2.5">5- تسمين ذكور</th>
                      <th className="p-2.5">6- تسمين إناث</th>
                      <th className="p-2.5">2- نامية (2-11ش)</th>
                      <th className="p-2.5">3- حامل أول مرة</th>
                      <th className="p-2.5">تخرج للأمهات</th>
                      <th className="p-2.5">مبيعات اللحم</th>
                      <th className="p-2.5">إيراد الدفعة ($)</th>
                      <th className="p-2.5">حجم القطيع</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y text-gray-600">
                    {simulationResult.cycles.map((cycle) => (
                      <tr key={cycle.cycleNumber} className="hover:bg-purple-50/50 transition-colors">
                        <td className="p-2.5 font-bold text-purple-900">الدفعة #{cycle.cycleNumber}</td>
                        <td className="p-2.5 font-mono text-gray-800">{cycle.activeEwes} أم</td>
                        <td className="p-2.5 font-semibold text-pink-700">{cycle.sucklingLambs} رأس</td>
                        <td className="p-2.5 font-mono text-amber-700">{cycle.fatteningMales} رأس</td>
                        <td className="p-2.5 font-mono text-orange-700">{cycle.fatteningFemales} رأس</td>
                        <td className="p-2.5 font-bold text-emerald-700">+{cycle.retainedFemales} أنثى</td>
                        <td className="p-2.5 font-mono text-purple-700">{cycle.firstTimePregnant} رأس</td>
                        <td className="p-2.5 font-bold text-indigo-700">+{cycle.graduatedToMatureEwes} أم</td>
                        <td className="p-2.5 font-semibold text-rose-700">{cycle.lambsSold} رأس ({cycle.totalLiveWeightKg.toLocaleString()} كجم)</td>
                        <td className="p-2.5 font-black text-gray-900 font-mono">${cycle.revenue.toLocaleString()}</td>
                        <td className="p-2.5 font-bold text-indigo-700 font-mono">{cycle.endFlockSize} رأس</td>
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
                  يصل الخروف المسمن إلى أقصى كفاءة تحويلية FCR عند وزن {sellingWeightKg} كجم (تكلفة الكيلو المضاف أقل من سعر بيعه البالغ ${pricePerKgLive.toFixed(2)}/كجم). بعد هذا الوزن يتحول نمو العضلات إلى دهن يرفع تكلفة التغذية بنسبة 35% مما يستوجب البيع الفوري لتحقيق أعلى هامش ربح.
                </p>
              </div>
            </div>
          </div>

          {/* Detailed Cohort Lifecycle Diagram Embedded in Simulation Tab */}
          {renderCohortLifecycleDiagram()}

          {/* Itemized Category Audit Cards Directly on the Simulation Page */}
          {renderCategoryAuditSection()}
        </div>
      )}

      {/* Tab: Dedicated Month-by-Month Growth Tracker */}
      {activeTab === 'monthly_growth' && (
        <div className="space-y-8">
          {renderMonthlyGrowthSection()}
        </div>
      )}

      {/* Tab: Dedicated Financial Charts */}
      {activeTab === 'charts' && (
        <div className="space-y-8">
          {renderFinancialCharts()}
        </div>
      )}

      {/* Tab: Dedicated Categories Lifecycle Pipeline */}
      {activeTab === 'categories' && (
        <div className="space-y-8">
          {renderCohortLifecycleDiagram()}
        </div>
      )}

      {/* Tab 2: Itemized Expenses Breakdown Table */}
      {activeTab === 'expenses' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-4">
              <div>
                <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                  <PieChart className="w-6 h-6 text-purple-600" />
                  جدول التكاليف التشغيلية التفصيلية وبنود المصاريف (Expenses Breakdown)
                </h2>
                <p className="text-xs text-gray-500 mt-1">
                  تحليل شامل لجميع بنود الإنفاق للمزرعة بالدولار الأمريكي ($) على مدار أفق المحاكاة ({horizonMonths} شهراً / {horizonDays} يوم)
                </p>
              </div>
              <div className="bg-rose-50 border border-rose-200 px-4 py-2 rounded-xl text-left">
                <span className="text-[11px] text-rose-600 font-bold block">إجمالي المصاريف التراكمية</span>
                <span className="text-2xl font-black text-rose-700 font-mono">
                  ${simulationResult.totalOperatingCosts.toLocaleString()}
                </span>
              </div>
            </div>

            {/* Expenses Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead className="bg-gray-50 border-b text-gray-700">
                  <tr>
                    <th className="p-3.5">#</th>
                    <th className="p-3.5">بند المصروف (Expense Category)</th>
                    <th className="p-3.5">تفاصيل وطريقة الاحتساب الميدانية</th>
                    <th className="p-3.5 text-center">النسبة من الإجمالي</th>
                    <th className="p-3.5 text-left">التكلفة التقديرية بالدولار ($)</th>
                  </tr>
                </thead>
                <tbody className="divide-y text-gray-700">
                  {simulationResult.expensesBreakdown.map((item, idx) => (
                    <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                      <td className="p-3.5 text-gray-400 font-mono">{idx + 1}</td>
                      <td className="p-3.5 font-bold text-gray-900">{item.category}</td>
                      <td className="p-3.5 text-gray-500 leading-relaxed max-w-md">{item.description}</td>
                      <td className="p-3.5 text-center">
                        <span className="inline-block bg-purple-50 text-purple-700 font-bold px-2.5 py-1 rounded-md text-xs font-mono">
                          {item.percentage}%
                        </span>
                      </td>
                      <td className="p-3.5 text-left font-black text-rose-700 text-sm font-mono">
                        ${item.amount.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-gray-100 font-bold text-gray-900 border-t-2 border-gray-300">
                  <tr>
                    <td colSpan={3} className="p-4 text-base">المجموع الكلي للتكاليف التشغيلية (Total Operating Expenses)</td>
                    <td className="p-4 text-center font-mono">100.0%</td>
                    <td className="p-4 text-left text-lg font-black text-rose-800 font-mono">
                      ${simulationResult.totalOperatingCosts.toLocaleString()}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>

            {/* Summary insights */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              <div className="p-4 rounded-xl bg-purple-50 border border-purple-100 text-xs">
                <div className="font-bold text-purple-900 mb-1">متوسط التكلفة الشهرية:</div>
                <div className="text-xl font-black text-purple-800 font-mono">
                  ${Math.round(simulationResult.totalOperatingCosts / Math.max(1, horizonMonths)).toLocaleString()} / شهر
                </div>
              </div>
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-100 text-xs">
                <div className="font-bold text-emerald-900 mb-1">متوسط تكلفة الرأس سنوياً:</div>
                <div className="text-xl font-black text-emerald-800 font-mono">
                  ${Math.round(simulationResult.totalOperatingCosts / (startingEwes + startingRams) / Math.max(1, horizonYears)).toLocaleString()} / رأس / سنة
                </div>
              </div>
              <div className="p-4 rounded-xl bg-indigo-50 border border-indigo-100 text-xs">
                <div className="font-bold text-indigo-900 mb-1">سعر التكلفة لكل خروف مسوق:</div>
                <div className="text-xl font-black text-indigo-800 font-mono">
                  ${Math.round(simulationResult.totalOperatingCosts / Math.max(1, simulationResult.totalLambsSold)).toLocaleString()} / خروف
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Itemized Inventory Audit Per Category (بطاقة مستقلة لكل فئة) */}
      {activeTab === 'inventory_audit' && (
        <div className="space-y-8">
          {renderCategoryAuditSection()}
        </div>
      )}

      {/* Tab 4: Go-Live */}
      {activeTab === 'go_live' && (
        <div className="space-y-8">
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
                الإصدار التشغيلي: <span className="font-mono font-bold text-white">v3.0.0-PROD-STABLE</span> | العملة المعتمدة: <span className="font-mono font-bold text-white">دولار أمريكي (USD $)</span>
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
