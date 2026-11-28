/**
 * Multi-Year Flock Technical & Financial Predictive Simulation Engine
 *
 * Simulates herd biological lifecycle, feed intake, mortality, replacement,
 * meat yield, revenues, and operating cash flows over flexible open horizons.
 */

import { SimulationProjection } from '@/types/financial';

export interface SimulationInputParams {
  starting_ewes: number;
  starting_rams: number;
  breeding_cycle: 'ANNUAL' | 'ACCELERATED_8_MONTH';
  conception_rate_pct: number;
  twinning_rate_pct: number;
  pre_weaning_mortality_pct: number;
  culling_rate_annual_pct: number;
  avg_finishing_weight_kg: number;
  feed_cost_per_kg: number;
  live_meat_price_per_kg: number;
  labor_vet_overhead_per_head_year: number;
}

export function runMultiYearSimulation(
  params: SimulationInputParams,
  horizonDays: number
): SimulationProjection {
  const years = horizonDays / 360;
  const cycles = params.breeding_cycle === 'ACCELERATED_8_MONTH' ? years * 1.5 : years;

  const totalEweExposures = params.starting_ewes * cycles;
  const pregnantEwes = totalEweExposures * (params.conception_rate_pct / 100);
  const totalLambsBorn = Math.round(
    pregnantEwes * (1 + params.twinning_rate_pct / 100)
  );
  const lambsSurviving = Math.round(
    totalLambsBorn * (1 - params.pre_weaning_mortality_pct / 100)
  );

  const ewesCullCount = Math.round(
    params.starting_ewes * (params.culling_rate_annual_pct / 100) * years
  );
  const femaleLambsRetainedForReplacement = ewesCullCount;
  const fatteningLambsSold = Math.max(0, lambsSurviving - femaleLambsRetainedForReplacement);

  const totalMeatKgSold = Math.round(fatteningLambsSold * params.avg_finishing_weight_kg);
  const meatRevenue = totalMeatKgSold * params.live_meat_price_per_kg;
  const culledEweRevenue = ewesCullCount * 120; // in USD
  const grossRevenue = Math.round(meatRevenue + culledEweRevenue);

  const lambsFeedTotalKg = fatteningLambsSold * 180;
  const eweFeedTotalKg = params.starting_ewes * 1.5 * horizonDays;
  const totalFeedKg = lambsFeedTotalKg + eweFeedTotalKg;
  const totalFeedExpenses = Math.round(totalFeedKg * params.feed_cost_per_kg);

  const totalVetLaborExpenses = Math.round(
    (params.starting_ewes + params.starting_rams) *
      params.labor_vet_overhead_per_head_year *
      years
  );

  const totalExpenses = totalFeedExpenses + totalVetLaborExpenses;
  const netProfit = grossRevenue - totalExpenses;
  const roiPct = totalExpenses > 0 ? Number(((netProfit / totalExpenses) * 100).toFixed(1)) : 0;
  const breakEvenPrice = totalMeatKgSold > 0 ? Number((totalExpenses / totalMeatKgSold).toFixed(2)) : 0;

  return {
    horizon_days: horizonDays,
    scenario_name: `محاكاة ${years.toFixed(1)} سنوات (${params.breeding_cycle === 'ACCELERATED_8_MONTH' ? 'دورة 8 أشهر مكثفة' : 'دورة سنوية'})`,
    starting_ewes: params.starting_ewes,
    starting_rams: params.starting_rams,
    projected_end_ewes: params.starting_ewes,
    projected_end_rams: params.starting_rams,
    projected_end_fattening: Math.round(fatteningLambsSold / (Math.max(1, years) * 2)),
    total_flock_end: params.starting_ewes + params.starting_rams + Math.round(fatteningLambsSold / (Math.max(1, years) * 2)),
    total_lambs_born: totalLambsBorn,
    total_meat_sold_kg: totalMeatKgSold,
    gross_revenue_sar: grossRevenue,
    feed_expenses_sar: totalFeedExpenses,
    vet_labor_expenses_sar: totalVetLaborExpenses,
    total_expenses_sar: totalExpenses,
    net_profit_sar: netProfit,
    roi_percentage: roiPct,
    break_even_price_per_kg: breakEvenPrice,
  };
}

export type BreedingStrategy = 
  | 'RETAIN_ALL_FEMALES'   // الاحتفاظ بكافة الإناث والتوسع الأقصى
  | 'RETAIN_HALF_FEMALES'  // الاحتفاظ بنصف الإناث والتوسع المتوازن
  | 'REPLACEMENT_ONLY'     // تثبيت القطيع واستبدال المستبعد فقط
  | 'CUSTOM';              // تخصيص نسبة استبقاء الإناث يدوياً

export interface SimulationParameters {
  horizonDays?: number;
  horizonMonths?: number;
  startingEwes: number;
  startingRams: number;
  lambingIntervalMonths: number;
  twinningRate: number;
  lambMortalityRate: number;    // نسبة النفوق (0% عند الإلغاء)
  conceptionRate?: number;      // نسبة نجاح التلقيح والحمل (100% = 0% فشل تلقيح)
  dailyFeedCostPerHead: number; // in USD
  sellingWeightKg: number;
  pricePerKgLive: number;       // in USD
  replacementRate: number;
  breedingStrategy: BreedingStrategy;
  customFemaleRetentionPct?: number; // 0 to 100
  enableEwesCap?: boolean;      // خيار إيقاف التوسع عند بلوغ سقف النعاج الوالدة
  maxEwesCap?: number;          // سقف عدد النعاج الوالدة (مثلاً: 600، 800، 1000 رأس)
  ewePurchasePrice?: number;    // سعر شراء النعجة التأسيسية بالدولار ($)
  ramPurchasePrice?: number;    // سعر شراء الفحل/الكبش التأسيسي بالدولار ($)
  initialWorkingCapital?: number; // سيولة نقدية احتياطية أولية للتشغيل ($)
  landPurchaseCost?: number;      // تكلفة شراء الأرض ($)
  vehiclesMachineryCost?: number; // تكلفة شراء سيارات وآليات ($)
  monthlyLaborCost?: number;      // تكلفة العمالة الشهرية ($)
}

export interface MonthlyFlockProgress {
  month: number;
  day: number;
  matureEwes: number;
  lactatingEwes: number;
  flushingEwes: number;
  pregnantEwes: number;
  sucklingLambs: number;
  growingWeaners: number;
  firstTimePregnant: number;
  fatteningMales: number;
  fatteningFemales: number;
  breedingRams: number;
  totalFlock: number;
  lambsBornThisMonth: number;
  lambsSoldThisMonth: number;
  revenueThisMonth: number;
  feedCostThisMonth: number;
  netCashFlowThisMonth: number;
  cumulativeRevenue: number;         // الإيرادات التراكمية حتى هذا الشهر ($)
  cumulativeExpenses: number;        // التكاليف التشغيلية التراكمية ($)
  cumulativeNetProfit: number;       // صافي الربح النقدي التراكمي ($)
  biologicalCapitalThisMonth: number;// رأس المال الحيوي للأصول الحية في هذا الشهر ($)
  totalProjectValueThisMonth: number;// القيمة الكلية للمشروع ($)
  isLambingMonth: boolean;
  isCapReached: boolean;
  eventNotes: string;
}

export interface EweReproductivePhases {
  lactatingEwes: number;   // 1. مرحلة الإرضاع (شهران / 60 يوماً) بعد الولادة
  flushingEwes: number;    // 2. مرحلة الدفع الغذائي والتلقيح (شهر واحد / 30 يوماً)
  pregnantEwes: number;    // 3. فئة النعاج الحاملة (5 أشهر / 150 يوماً)
  intervalMonths: number;  // ملخص: الفترة بين الولادة والأخرى هي 8 أشهر (2 + 1 + 5)
}

export interface CohortCategoryBreakdown {
  sucklingLambs: number;         // 1- الحملان الرضيعة (0-60) يوم بعد الولادة
  growingWeaners: number;        // 2- الفطائم النامية (2-11) شهر من العمر
  firstTimePregnant: number;     // 3- فطائم حاملة لأول مرة (11-16) شهر من العمر
  matureEwes: number;            // 4- نعاج والدة (بعد الولادة الأولى + النعاج التأسيسية)
  fatteningMales: number;        // 5- خراف التسمين (2-7) شهر من العمر للذكور
  fatteningFemales: number;      // 6- فطائم التسمين (2-7) شهر من العمر للإناث
  breedingRams: number;          // فحول وكباش التلقيح المعتمدة (1:25)
  totalFlock: number;            // إجمالي القطيع الفعلي
  ewePhases?: EweReproductivePhases; // تفصيل المراحل التناسلية الثلاث للنعاج الوالدة
}

export interface CycleSummary {
  cycleNumber: number;
  startDay: number;
  activeEwes: number;
  activeRams: number;
  lambsBorn: number;
  femaleLambsBorn: number;
  maleLambsBorn: number;
  sucklingLambs: number;         // الحملان الرضيعة (0-60 يوم)
  growingWeaners: number;        // الفطائم النامية (2-11 شهر)
  firstTimePregnant: number;     // فطائم حاملة لأول مرة (11-16 شهر)
  matureEwes: number;            // نعاج والدة
  fatteningMales: number;        // خراف التسمين (2-7 شهر ذكور)
  fatteningFemales: number;      // فطائم التسمين (2-7 شهر إناث)
  retainedFemales: number;
  graduatedToMatureEwes: number; // إناث تخرجت وانضمت للنعاج الوالدة
  lambsSold: number;
  totalLiveWeightKg: number;
  revenue: number;
  endFlockSize: number;
  categoryBreakdown: CohortCategoryBreakdown;
}

export interface ExpenseItem {
  id: string;
  category: string;
  description: string;
  amount: number;
  percentage: number;
}

export interface FlockCategoryAudit {
  id: string;
  categoryNameAr: string;
  categoryNameEn: string;
  ageSpan: string;
  bookCount: number;
  scannedRfidCount: number;
  variance: number;
  icon: string;
  description: string;
  badgeColor: string;
}

export interface MultiYearSimulationResult {
  horizonDays: number;
  horizonMonths: number;
  breedingStrategy: BreedingStrategy;
  enableEwesCap: boolean;
  maxEwesCap: number;
  isCapReached: boolean;
  capReachedMonth?: number;
  netProfit: number;
  roiPercentage: number;
  totalRevenues: number;
  totalOperatingCosts: number;
  feedCosts: number;
  totalLambsSold: number;
  totalRetainedFemales: number;
  breakEvenPricePerKg: number;
  endFlockSize: number;
  endEwes: number;
  endRams: number;
  endRetainedFemales: number;
  endFatteningLambs: number;
  endCategories: CohortCategoryBreakdown;
  eweReproductivePhases: EweReproductivePhases;
  cycles: CycleSummary[];
  expensesBreakdown: ExpenseItem[];
  flockAuditCategories: FlockCategoryAudit[];
  monthlyProgress: MonthlyFlockProgress[];
  // Initial & Biological Capital (رأس المال الابتدائي والحيوي)
  ewePurchasePrice: number;
  ramPurchasePrice: number;
  initialLivestockCapital: number;
  landPurchaseCost: number;
  vehiclesMachineryCost: number;
  initialFixedAssetsCapital: number;
  initialWorkingCapital: number;
  totalInitialCapital: number;
  monthlyLaborCost: number;
  totalLaborCosts: number;
  currentBiologicalCapital: number;
  biologicalCapitalBreakdown: {
    matureEwesValue: number;
    ramsValue: number;
    growingWeanersValue: number;
    firstTimePregnantValue: number;
    fatteningLambsValue: number;
    sucklingLambsValue: number;
  };
  netCapitalGain: number;
  capitalGrowthPercentage: number;
  totalEnterpriseValue: number;
}

export function simulateHerdLifecycle(params: SimulationParameters): MultiYearSimulationResult {
  const horizonDays = params.horizonDays ?? ((params.horizonMonths ?? 24) * 30);
  const horizonMonths = params.horizonMonths ?? Math.max(1, Math.round(horizonDays / 30));
  const years = Math.max(0.1, horizonDays / 360);
  const cycleDays = Math.max(90, params.lambingIntervalMonths * 30);
  const numberOfCycles = Math.max(1, Math.floor((horizonDays - 1) / cycleDays) + 1);
  const cycles: CycleSummary[] = [];

  // Founding Animal Pricing & Initial Capital
  const ewePurchasePrice = params.ewePurchasePrice ?? 300;
  const ramPurchasePrice = params.ramPurchasePrice ?? 600;
  const initialWorkingCapital = Math.max(0, params.initialWorkingCapital ?? 0);
  const landPurchaseCost = Math.max(0, params.landPurchaseCost ?? 0);
  const vehiclesMachineryCost = Math.max(0, params.vehiclesMachineryCost ?? 0);
  const initialFixedAssetsCapital = landPurchaseCost + vehiclesMachineryCost;
  const initialLivestockCapital = (params.startingEwes * ewePurchasePrice) + (params.startingRams * ramPurchasePrice);
  const totalInitialCapital = initialLivestockCapital + initialFixedAssetsCapital + initialWorkingCapital;

  const enableEwesCap = Boolean(params.enableEwesCap);
  const maxEwesCap = params.maxEwesCap && params.maxEwesCap > 0 ? params.maxEwesCap : 1000;
  let isCapReached = Boolean(enableEwesCap && params.startingEwes >= maxEwesCap);
  let capReachedMonth: number | undefined = isCapReached ? 1 : undefined;

  interface Cohort {
    cycleNumber: number;
    birthDay: number;
    lambsBorn: number;
    survivingLambs: number;
    maleLambs: number;
    femaleLambs: number;
    retainedFemales: number;
    fatteningFemales: number;
    fatteningMales: number;
    soldAtDay: number;           // 210 days (7 months)
    firstMatingDay: number;      // 330 days (11 months)
    firstLambingDay: number;     // 480 days (16 months)
    graduated: boolean;
  }

  const cohorts: Cohort[] = [];
  let totalLambsSold = 0;
  let totalRetainedFemales = 0;
  let totalRevenues = 0;
  let totalLiveWeightKg = 0;
  let cumulativeBreedingEweDays = 0;
  let cumulativeGrowingDays = 0;
  let cumulativeFatteningDays = 0;

  let cumulativeGraduatedEwes = 0;

  for (let i = 1; i <= numberOfCycles; i++) {
    const cycleStartDay = (i - 1) * cycleDays;

    // 1. Check for heifers graduating from previous cohorts to Mature Ewes (Age >= 16 months / 480 days)
    let newGraduates = 0;
    for (const c of cohorts) {
      if (!c.graduated && cycleStartDay >= c.firstLambingDay) {
        if (enableEwesCap) {
          const room = Math.max(0, maxEwesCap - (params.startingEwes + cumulativeGraduatedEwes));
          const admitted = Math.min(c.retainedFemales, room);
          newGraduates += admitted;
          const surplus = c.retainedFemales - admitted;
          if (surplus > 0) {
            totalLambsSold += surplus;
            const surplusWeight = surplus * params.sellingWeightKg;
            const surplusRev = surplusWeight * params.pricePerKgLive;
            totalLiveWeightKg += surplusWeight;
            totalRevenues += surplusRev;
          }
        } else {
          newGraduates += c.retainedFemales;
        }
        c.graduated = true;
      }
    }
    cumulativeGraduatedEwes += newGraduates;

    // 2. Active breeding ewes in this cycle:
    // Starts at startingEwes (400) and NEVER decreases in any cycle; it only increases as heifers graduate.
    let currentMatureEwes = params.startingEwes + cumulativeGraduatedEwes;
    if (enableEwesCap && currentMatureEwes >= maxEwesCap) {
      currentMatureEwes = maxEwesCap;
      if (!isCapReached) {
        isCapReached = true;
        capReachedMonth = Math.max(1, Math.round(cycleStartDay / 30));
      }
    }
    const activeEwes = currentMatureEwes;
    const currentRams = Math.max(params.startingRams, Math.ceil(activeEwes / 25));

    // 3. Conception & Lambing:
    // Number of lambs born NEVER drops below the number of ewes (each ewe gives at least 1 lamb)
    const conceptionRate = params.conceptionRate !== undefined ? params.conceptionRate : 1.0; // 0% failure
    const pregnantEwesCount = Math.max(activeEwes, Math.round(activeEwes * Math.max(0, Math.min(1, conceptionRate))));
    const calculatedLambs = Math.round(pregnantEwesCount * (1 + Math.max(0, params.twinningRate)));
    const lambsBorn = Math.max(activeEwes, calculatedLambs);

    const mortalityRate = Math.max(0, params.lambMortalityRate ?? 0);
    const surviving = Math.max(activeEwes, Math.round(lambsBorn * (1 - mortalityRate)));
    const femaleLambs = Math.round(surviving * 0.5);
    const maleLambs = surviving - femaleLambs;

    // 4. Breeding Strategy / Retention of Females (with Ewes Cap support)
    let desiredRetained = 0;
    switch (params.breedingStrategy) {
      case 'RETAIN_ALL_FEMALES':
        desiredRetained = femaleLambs;
        break;
      case 'RETAIN_HALF_FEMALES':
        desiredRetained = Math.round(femaleLambs * 0.5);
        break;
      case 'REPLACEMENT_ONLY':
        desiredRetained = Math.round(femaleLambs * 0.15);
        break;
      case 'CUSTOM':
      default: {
        const pct = Math.max(0, Math.min(100, params.customFemaleRetentionPct ?? 50));
        desiredRetained = Math.round(femaleLambs * (pct / 100));
        break;
      }
    }

    let retainedFemales = desiredRetained;
    if (enableEwesCap) {
      // Check pipeline of heifers already growing towards graduation
      const pipelineHeifers = cohorts
        .filter(c => !c.graduated)
        .reduce((sum, c) => sum + c.retainedFemales, 0);
      const roomLeft = Math.max(0, maxEwesCap - currentMatureEwes - pipelineHeifers);
      retainedFemales = Math.min(desiredRetained, roomLeft);
    }

    const fatteningFemales = femaleLambs - retainedFemales;
    const fatteningMales = maleLambs;
    const cohortLambsSold = fatteningMales + fatteningFemales;
    const weightKg = cohortLambsSold * params.sellingWeightKg;
    const revenueMeat = weightKg * params.pricePerKgLive;
    const cycleRevenue = revenueMeat;

    totalLambsSold += cohortLambsSold;
    totalRetainedFemales += retainedFemales;
    totalLiveWeightKg += weightKg;
    totalRevenues += cycleRevenue;

    cohorts.push({
      cycleNumber: i,
      birthDay: cycleStartDay,
      lambsBorn,
      survivingLambs: surviving,
      maleLambs,
      femaleLambs,
      retainedFemales,
      fatteningFemales,
      fatteningMales,
      soldAtDay: cycleStartDay + 210, // 7 months = 210 days
      firstMatingDay: cycleStartDay + 330, // 11 months = 330 days
      firstLambingDay: cycleStartDay + 480, // 16 months = 480 days
      graduated: false,
    });

    cumulativeBreedingEweDays += (activeEwes + currentRams) * cycleDays;
    cumulativeGrowingDays += retainedFemales * 270; // 9 months growth
    cumulativeFatteningDays += cohortLambsSold * 150; // 5 months intensive fattening (days 60 to 210)

    // Snapshot at cycle end
    const cycleSnapshotBreakdown: CohortCategoryBreakdown = {
      sucklingLambs: surviving,
      growingWeaners: retainedFemales,
      firstTimePregnant: newGraduates > 0 ? Math.round(newGraduates * 0.8) : 0,
      matureEwes: activeEwes,
      fatteningMales,
      fatteningFemales,
      breedingRams: currentRams,
      totalFlock: activeEwes + currentRams + surviving + retainedFemales + cohortLambsSold,
    };

    cycles.push({
      cycleNumber: i,
      startDay: cycleStartDay,
      activeEwes,
      activeRams: currentRams,
      lambsBorn,
      femaleLambsBorn: femaleLambs,
      maleLambsBorn: maleLambs,
      sucklingLambs: surviving,
      growingWeaners: retainedFemales,
      firstTimePregnant: cycleSnapshotBreakdown.firstTimePregnant,
      matureEwes: activeEwes,
      fatteningMales,
      fatteningFemales,
      retainedFemales,
      graduatedToMatureEwes: newGraduates,
      lambsSold: cohortLambsSold,
      totalLiveWeightKg: weightKg,
      revenue: Math.round(cycleRevenue),
      endFlockSize: activeEwes + currentRams + surviving + retainedFemales + Math.round(cohortLambsSold * 0.4),
      categoryBreakdown: cycleSnapshotBreakdown,
    });
  }

  // Exact Animal Category Distribution at the Horizon Endpoint (horizonDays)
  let endSucklingLambs = 0;
  let endGrowingWeaners = 0;
  let endFirstTimePregnant = 0;
  let endFatteningMales = 0;
  let endFatteningFemales = 0;

  for (const c of cohorts) {
    const ageDays = horizonDays - c.birthDay;
    if (ageDays < 0) continue;

    // 1- الحملان الرضيعة (0-60 يوم بعد الولادة)
    if (ageDays < 60) {
      endSucklingLambs += c.survivingLambs;
    }

    // 5- خراف التسمين (2-7 شهر من العمر للذكور) [60 إلى 210 يوم]
    if (ageDays >= 60 && ageDays < 210) {
      endFatteningMales += c.fatteningMales;
      // 6- فطائم التسمين (2-7 شهر من العمر للإناث) [60 إلى 210 يوم]
      endFatteningFemales += c.fatteningFemales;
    }

    // 2- الفطائم النامية (2-11 شهر من العمر) للإناث المستبقاة [60 إلى 330 يوم]
    if (ageDays >= 60 && ageDays < 330) {
      endGrowingWeaners += c.retainedFemales;
    }

    // 3- فطائم حاملة لأول مرة (11-16 شهر من العمر) للإناث المستبقاة [330 إلى 480 يوم]
    if (ageDays >= 330 && ageDays < 480) {
      endFirstTimePregnant += c.retainedFemales;
    }
  }

  // 4- نعاج والدة (بعد الولادة الأولى + النعاج التأسيسية):
  let totalGraduatedHeifers = 0;
  for (const c of cohorts) {
    const ageDays = horizonDays - c.birthDay;
    if (ageDays >= 480) {
      totalGraduatedHeifers += c.retainedFemales;
    }
  }

  let endMatureEwes = params.startingEwes + totalGraduatedHeifers;
  if (enableEwesCap && endMatureEwes > maxEwesCap) {
    endMatureEwes = maxEwesCap;
  }
  const endBreedingRams = Math.max(
    params.startingRams,
    Math.ceil((endMatureEwes + endFirstTimePregnant) / 25)
  );

  const endTotalFlock =
    endSucklingLambs +
    endGrowingWeaners +
    endFirstTimePregnant +
    endMatureEwes +
    endFatteningMales +
    endFatteningFemales +
    endBreedingRams;

  // 8-Month Accelerated Lambing Cycle Breakdown:
  const lactatingEwes = Math.round(endMatureEwes * (2 / 8));
  const flushingEwes = Math.round(endMatureEwes * (1 / 8));
  const pregnantEwes = Math.max(0, endMatureEwes - lactatingEwes - flushingEwes);

  const eweReproductivePhases: EweReproductivePhases = {
    lactatingEwes,
    flushingEwes,
    pregnantEwes,
    intervalMonths: 8,
  };

  const endCategories: CohortCategoryBreakdown = {
    sucklingLambs: endSucklingLambs,
    growingWeaners: endGrowingWeaners,
    firstTimePregnant: endFirstTimePregnant,
    matureEwes: endMatureEwes,
    fatteningMales: endFatteningMales,
    fatteningFemales: endFatteningFemales,
    breedingRams: endBreedingRams,
    totalFlock: endTotalFlock,
    ewePhases: eweReproductivePhases,
  };

  // Cost estimates with itemized line items
  const breedingFeedCosts = Math.round(cumulativeBreedingEweDays * params.dailyFeedCostPerHead);
  const growingFeedCosts = Math.round(cumulativeGrowingDays * (params.dailyFeedCostPerHead * 0.75));
  const fatteningFeedCosts = Math.round(cumulativeFatteningDays * (params.dailyFeedCostPerHead * 1.15));
  const totalFeedCosts = breedingFeedCosts + growingFeedCosts + fatteningFeedCosts;

  const avgFlockSize = (params.startingEwes + endMatureEwes) / 2 + (params.startingRams + endBreedingRams) / 2;
  const vetMedCosts = Math.round(avgFlockSize * 8 * years + totalLambsSold * 3.5);
  const hasDynamicMonthlyLabor = params.monthlyLaborCost !== undefined;
  const effectiveMonthlyLabor = Math.max(0, params.monthlyLaborCost ?? Math.round((avgFlockSize * 18) / 12));
  const laborCosts = hasDynamicMonthlyLabor
    ? Math.round(effectiveMonthlyLabor * horizonMonths)
    : Math.round(avgFlockSize * 18 * years);
  const resolvedMonthlyLaborCost = hasDynamicMonthlyLabor
    ? effectiveMonthlyLabor
    : Math.round(laborCosts / Math.max(1, horizonMonths));
  const waterEnergyCosts = Math.round(avgFlockSize * 7 * years);
  const maintenanceOverheadCosts = Math.round(avgFlockSize * 9 * years);

  const totalOperatingCosts =
    totalFeedCosts + vetMedCosts + laborCosts + waterEnergyCosts + maintenanceOverheadCosts;
  const netProfit = totalRevenues - totalOperatingCosts;
  const roiPercentage = totalOperatingCosts > 0 ? (netProfit / totalOperatingCosts) * 100 : 0;
  const breakEvenPricePerKg = totalLiveWeightKg > 0 ? totalOperatingCosts / totalLiveWeightKg : 0;

  // Generate Month-by-Month Growth Progression
  const monthlyProgress: MonthlyFlockProgress[] = [];
  const monthlyOverhead = Math.round(
    (vetMedCosts + laborCosts + waterEnergyCosts + maintenanceOverheadCosts) / Math.max(1, horizonMonths)
  );

  let cumRevenue = 0;
  let cumExpenses = 0;

  for (let m = 1; m <= horizonMonths; m++) {
    const monthDay = m * 30;

    // Check graduated heifers up to this month
    let mGraduates = 0;
    for (const c of cohorts) {
      if (monthDay >= c.firstLambingDay) {
        mGraduates += c.retainedFemales;
      }
    }
    let mEwes = params.startingEwes + mGraduates;
    if (enableEwesCap && mEwes > maxEwesCap) {
      mEwes = maxEwesCap;
    }
    const mRams = Math.max(params.startingRams, Math.ceil(mEwes / 25));

    let mSuckling = 0;
    let mGrowing = 0;
    let mFirstPregnant = 0;
    let mFatteningMales = 0;
    let mFatteningFemales = 0;
    let mLambsBorn = 0;
    let mLambsSold = 0;
    let mRevenue = 0;
    let mIsLambing = false;
    const notes: string[] = [];

    for (const c of cohorts) {
      const ageDays = monthDay - c.birthDay;
      if (ageDays < 0) continue;

      // Was this cohort born in this current month window?
      if (ageDays >= 0 && ageDays < 30) {
        mLambsBorn += c.lambsBorn;
        mIsLambing = true;
      }

      // Suckling (0-60d)
      if (ageDays >= 0 && ageDays < 60) {
        mSuckling += c.survivingLambs;
      }

      // Fattening (60-210d)
      if (ageDays >= 60 && ageDays < 210) {
        mFatteningMales += c.fatteningMales;
        mFatteningFemales += c.fatteningFemales;
      }

      // Sold at 210 days (7 months)
      if (ageDays >= 210 && ageDays < 240) {
        const sold = c.fatteningMales + c.fatteningFemales;
        mLambsSold += sold;
        mRevenue += Math.round(sold * params.sellingWeightKg * params.pricePerKgLive);
      }

      // Growing weaners (60-330d)
      if (ageDays >= 60 && ageDays < 330) {
        mGrowing += c.retainedFemales;
      }

      // First time pregnant (330-480d)
      if (ageDays >= 330 && ageDays < 480) {
        mFirstPregnant += c.retainedFemales;
      }
    }

    // 8-Month Cycle Reproductive Sub-Phases for Mature Ewes
    const cycleMonthOffset = (m - 1) % 8;
    let mLactating = 0;
    let mFlushing = 0;
    let mPregnant = 0;

    if (cycleMonthOffset < 2) {
      mLactating = mEwes;
    } else if (cycleMonthOffset === 2) {
      mFlushing = mEwes;
    } else {
      mPregnant = mEwes;
    }

    // Monthly feed costs
    const eweFeed = mEwes * params.dailyFeedCostPerHead * 30;
    const ramFeed = mRams * params.dailyFeedCostPerHead * 30;
    const growingFeed = mGrowing * (params.dailyFeedCostPerHead * 0.75) * 30;
    const firstPregFeed = mFirstPregnant * params.dailyFeedCostPerHead * 30;
    const fatteningFeed = (mFatteningMales + mFatteningFemales) * (params.dailyFeedCostPerHead * 1.15) * 30;
    const mFeedCost = Math.round(eweFeed + ramFeed + growingFeed + firstPregFeed + fatteningFeed);

    const mNetCashFlow = mRevenue - mFeedCost - monthlyOverhead;
    const totalFlockMonth = mEwes + mRams + mSuckling + mGrowing + mFirstPregnant + mFatteningMales + mFatteningFemales;

    cumRevenue += mRevenue;
    cumExpenses += (mFeedCost + monthlyOverhead);
    const cumNetProfit = cumRevenue - cumExpenses;

    // Monthly biological asset capital valuation (IAS 41 Agriculture)
    const bioCapThisMonth =
      (mEwes * ewePurchasePrice) +
      (mRams * ramPurchasePrice) +
      (mGrowing * Math.round(ewePurchasePrice * 0.65)) +
      (mFirstPregnant * Math.round(ewePurchasePrice * 0.90)) +
      ((mFatteningMales + mFatteningFemales) * Math.round(params.sellingWeightKg * 0.85 * params.pricePerKgLive)) +
      (mSuckling * Math.round(ewePurchasePrice * 0.25));

    const totalProjectValThisMonth = bioCapThisMonth + initialFixedAssetsCapital + cumNetProfit;

    const mIsCap = Boolean(enableEwesCap && mEwes >= maxEwesCap);
    if (mIsCap && (!capReachedMonth || m === capReachedMonth)) {
      notes.push(`تم بلوغ سقف الأمهات المستهدف (${maxEwesCap} رأس)`);
    }
    if (mIsLambing) {
      notes.push(`ولادة دفعة جديدة (${mLambsBorn} حمل) • رضاعة طبيعية`);
    }
    if (mLambsSold > 0) {
      notes.push(`بيع دفعة خراف التسمين (${mLambsSold} رأس بمبلغ $${mRevenue.toLocaleString()})`);
    }
    if (cycleMonthOffset === 2) {
      notes.push(`فطام مواليد وفصل ذكور للتسمين • دفع غذائي وتلقيح`);
    } else if (cycleMonthOffset === 3) {
      notes.push(`بداية شهور الحمل (5 أشهر)`);
    }
    if (mGraduates > 0 && cycleMonthOffset === 0 && m > 1) {
      notes.push(`تخريج إناث جديدة وانضمامها لقطيع الأمهات الوالدة`);
    }

    monthlyProgress.push({
      month: m,
      day: monthDay,
      matureEwes: mEwes,
      lactatingEwes: mLactating,
      flushingEwes: mFlushing,
      pregnantEwes: mPregnant,
      sucklingLambs: mSuckling,
      growingWeaners: mGrowing,
      firstTimePregnant: mFirstPregnant,
      fatteningMales: mFatteningMales,
      fatteningFemales: mFatteningFemales,
      breedingRams: mRams,
      totalFlock: totalFlockMonth,
      lambsBornThisMonth: mLambsBorn,
      lambsSoldThisMonth: mLambsSold,
      revenueThisMonth: mRevenue,
      feedCostThisMonth: mFeedCost,
      netCashFlowThisMonth: mNetCashFlow,
      cumulativeRevenue: cumRevenue,
      cumulativeExpenses: cumExpenses,
      cumulativeNetProfit: cumNetProfit,
      biologicalCapitalThisMonth: bioCapThisMonth,
      totalProjectValueThisMonth: totalProjectValThisMonth,
      isLambingMonth: mIsLambing,
      isCapReached: mIsCap,
      eventNotes: notes.join(' • ') || 'تغذية متوازنة ورعاية بيطرية بالحظائر',
    });
  }

  const expensesBreakdown: ExpenseItem[] = [
    {
      id: 'feed-breeding',
      category: 'أعلاف النعاج الوالدة والفحول (Breeding Feed)',
      description: `تغذية يومية للأمهات البالغة (${params.startingEwes} إلى ${endMatureEwes} أم) والكباش (${endBreedingRams} كبش) على مدار ${horizonDays} يوم`,
      amount: breedingFeedCosts,
      percentage: totalOperatingCosts > 0 ? Number(((breedingFeedCosts / totalOperatingCosts) * 100).toFixed(1)) : 0,
    },
    {
      id: 'feed-growing',
      category: 'أعلاف الفطائم النامية ورخال الإحلال (Growing Ration)',
      description: `عليقة متوازنة لـ ${totalRetainedFemales} أنثى مستبقاة من عمر شهرين حتى البلوغ والحمل الأول (16 شهراً)`,
      amount: growingFeedCosts,
      percentage: totalOperatingCosts > 0 ? Number(((growingFeedCosts / totalOperatingCosts) * 100).toFixed(1)) : 0,
    },
    {
      id: 'feed-fattening',
      category: 'أعلاف طليان وخراف التسمين المركز (Fattening Feed)',
      description: `عليقة مركزة لطليان التسمين (${totalLambsSold} رأس ذكور وإناث) لمدة 5 أشهر حتى وزن ${params.sellingWeightKg} كجم`,
      amount: fatteningFeedCosts,
      percentage: totalOperatingCosts > 0 ? Number(((fatteningFeedCosts / totalOperatingCosts) * 100).toFixed(1)) : 0,
    },
    {
      id: 'veterinary',
      category: 'الرعاية البيطرية والتحصينات (Veterinary & Vaccines)',
      description: 'لقاحات التسمم الدموي والمعوي والجدري وفحوصات السونار والتناسل والعلاجات الوقائية',
      amount: vetMedCosts,
      percentage: totalOperatingCosts > 0 ? Number(((vetMedCosts / totalOperatingCosts) * 100).toFixed(1)) : 0,
    },
    {
      id: 'labor',
      category: 'العمالة وإدارة الحظائر الميدانية (Labor & Operations)',
      description: hasDynamicMonthlyLabor
        ? `رواتب الرعاة والعمالة الميدانية بمعدل $${effectiveMonthlyLabor.toLocaleString()} شهرياً × ${horizonMonths} شهر`
        : 'رواتب الرعاة الميدانيين، أخصائي التغذية، فنيي التلقيح والولادات والمتابعة اليومية',
      amount: laborCosts,
      percentage: totalOperatingCosts > 0 ? Number(((laborCosts / totalOperatingCosts) * 100).toFixed(1)) : 0,
    },
    {
      id: 'utilities',
      category: 'المياه والطاقة والتحكم البيئي (Water & Energy)',
      description: 'مياه الشرب اليومية، تشغيل مراوح التبريد، أنظمة الضباب، والإنارة في العنابر',
      amount: waterEnergyCosts,
      percentage: totalOperatingCosts > 0 ? Number(((waterEnergyCosts / totalOperatingCosts) * 100).toFixed(1)) : 0,
    },
    {
      id: 'maintenance',
      category: 'الصيانة والاستهلاك الإداري (Maintenance & Depreciation)',
      description: 'صيانة المعالف والمساقي الآلية، صيانة الخلاطات، اللوازم الحقلية والأمن الحيوي',
      amount: maintenanceOverheadCosts,
      percentage: totalOperatingCosts > 0 ? Number(((maintenanceOverheadCosts / totalOperatingCosts) * 100).toFixed(1)) : 0,
    },
  ];

  // Specific per-category audit data for the 6 defined categories + Breeding Rams
  const flockAuditCategories: FlockCategoryAudit[] = [
    {
      id: 'audit-suckling',
      categoryNameAr: 'الحملان الرضيعة',
      categoryNameEn: 'Suckling Lambs (0-60d)',
      ageSpan: '0 - 60 يوم بعد الولادة',
      bookCount: endSucklingLambs,
      scannedRfidCount: endSucklingLambs,
      variance: 0,
      icon: '🍼',
      description: 'المواليد الجدد (ذكور وإناث) في مرحلة الرضاعة والتغذية التأسيسية حتى سن الفطام (60 يوماً)',
      badgeColor: 'pink',
    },
    {
      id: 'audit-growing-weaners',
      categoryNameAr: 'الفطائم النامية للإناث',
      categoryNameEn: 'Growing Ewe Lambs (2-11m)',
      ageSpan: '2 - 11 شهر من العمر',
      bookCount: endGrowingWeaners,
      scannedRfidCount: endGrowingWeaners,
      variance: 0,
      icon: '🌾',
      description: 'إناث الإحلال المستبقاة في مرحلة النمو والتأسيس الهيكلي بعد الفطام وحتى عمر البلوغ والتلقيح',
      badgeColor: 'emerald',
    },
    {
      id: 'audit-first-pregnancy',
      categoryNameAr: 'فطائم حاملة لأول مرة',
      categoryNameEn: 'First-Time Pregnant (11-16m)',
      ageSpan: '11 - 16 شهر من العمر',
      bookCount: endFirstTimePregnant,
      scannedRfidCount: endFirstTimePregnant,
      variance: 0,
      icon: '🌸',
      description: 'الرخال الملقحة الحامل لأول مرة (فترة حمل 5 أشهر) حتى الولادة الأولى',
      badgeColor: 'purple',
    },
    {
      id: 'audit-mature-ewes',
      categoryNameAr: 'نعاج والدة',
      categoryNameEn: 'Multiparous Mature Ewes',
      ageSpan: 'دورة 8 أشهر (إرضاع 2ش + دفع غذائي 1ش + حمل 5ش)',
      bookCount: endMatureEwes,
      scannedRfidCount: endMatureEwes,
      variance: 0,
      icon: '🐑',
      description: 'أمهات القطيع الإنتاجية الدائمة (دورة 8 أشهر: شهرين إرضاع + شهر دفع غذائي وتلقيح + 5 أشهر حمل حتى موعد الولادة التالية)',
      badgeColor: 'indigo',
    },
    {
      id: 'audit-fattening-males',
      categoryNameAr: 'خراف التسمين (ذكور)',
      categoryNameEn: 'Fattening Ram Lambs (2-7m)',
      ageSpan: '2 - 7 شهر من العمر للذكور',
      bookCount: endFatteningMales,
      scannedRfidCount: endFatteningMales,
      variance: 0,
      icon: '🥩',
      description: 'ذكور المواليد المحولة للتسمين بعد الفطام بعليقة مركزة لمدة 5 أشهر للبيع بوزن 55 كجم',
      badgeColor: 'amber',
    },
    {
      id: 'audit-fattening-females',
      categoryNameAr: 'فطائم التسمين (إناث)',
      categoryNameEn: 'Fattening Ewe Lambs (2-7m)',
      ageSpan: '2 - 7 شهر من العمر للإناث',
      bookCount: endFatteningFemales,
      scannedRfidCount: endFatteningFemales,
      variance: 0,
      icon: '🏷️',
      description: 'إناث الفائض غير المستبقاة المحولة للتسمين بعد الفطام للبيع كفطائم لحم عند بلوغ 7 أشهر',
      badgeColor: 'orange',
    },
    {
      id: 'audit-rams',
      categoryNameAr: 'فحول وكباش التلقيح المعتمدة',
      categoryNameEn: 'Breeding Rams',
      ageSpan: 'كباش بالغة معتمدة',
      bookCount: endBreedingRams,
      scannedRfidCount: endBreedingRams,
      variance: 0,
      icon: '🐏',
      description: 'كباش التلقيح المفحوصة سريرياً للمحافظة على النسبة الذهبية للتلقيح الطبيعي (1:25)',
      badgeColor: 'sky',
    },
  ];

  // Biological Asset Valuation (IAS 41 Agriculture)
  const matureEwesValue = endMatureEwes * ewePurchasePrice;
  const ramsValue = endBreedingRams * ramPurchasePrice;
  const growingWeanersValue = endGrowingWeaners * Math.round(ewePurchasePrice * 0.65);
  const firstTimePregnantValue = endFirstTimePregnant * Math.round(ewePurchasePrice * 0.90);
  const fatteningLambsValue = (endFatteningMales + endFatteningFemales) * Math.round(params.sellingWeightKg * 0.85 * params.pricePerKgLive);
  const sucklingLambsValue = endSucklingLambs * Math.round(ewePurchasePrice * 0.25);

  const currentBiologicalCapital =
    matureEwesValue +
    ramsValue +
    growingWeanersValue +
    firstTimePregnantValue +
    fatteningLambsValue +
    sucklingLambsValue;

  const netCapitalGain = currentBiologicalCapital - initialLivestockCapital;
  const capitalGrowthPercentage = initialLivestockCapital > 0
    ? Number(((netCapitalGain / initialLivestockCapital) * 100).toFixed(1))
    : 0;
  const totalEnterpriseValue = currentBiologicalCapital + initialFixedAssetsCapital + netProfit;

  return {
    horizonDays,
    horizonMonths,
    breedingStrategy: params.breedingStrategy,
    enableEwesCap,
    maxEwesCap,
    isCapReached,
    capReachedMonth,
    netProfit,
    roiPercentage,
    totalRevenues,
    totalOperatingCosts,
    feedCosts: totalFeedCosts,
    totalLambsSold,
    totalRetainedFemales,
    breakEvenPricePerKg,
    endFlockSize: endTotalFlock,
    endEwes: endMatureEwes,
    endRams: endBreedingRams,
    endRetainedFemales: endGrowingWeaners + endFirstTimePregnant,
    endFatteningLambs: endFatteningMales + endFatteningFemales,
    endCategories,
    eweReproductivePhases,
    cycles,
    expensesBreakdown,
    flockAuditCategories,
    monthlyProgress,
    // Initial Capital & Biological Valuation
    ewePurchasePrice,
    ramPurchasePrice,
    initialLivestockCapital,
    landPurchaseCost,
    vehiclesMachineryCost,
    initialFixedAssetsCapital,
    initialWorkingCapital,
    totalInitialCapital,
    monthlyLaborCost: resolvedMonthlyLaborCost,
    totalLaborCosts: laborCosts,
    currentBiologicalCapital,
    biologicalCapitalBreakdown: {
      matureEwesValue,
      ramsValue,
      growingWeanersValue,
      firstTimePregnantValue,
      fatteningLambsValue,
      sucklingLambsValue,
    },
    netCapitalGain,
    capitalGrowthPercentage,
    totalEnterpriseValue,
  };
}
