/**
 * Multi-Year Flock Technical & Financial Predictive Simulation Engine
 *
 * Simulates herd biological lifecycle, feed intake, mortality, replacement,
 * meat yield, revenues, and operating cash flows over 360, 720, and 1080 days.
 */

import { SimulationProjection } from '@/types/financial';

export interface SimulationInputParams {
  starting_ewes: number;
  starting_rams: number;
  breeding_cycle: 'ANNUAL' | 'ACCELERATED_8_MONTH';
  conception_rate_pct: number; // e.g. 90%
  twinning_rate_pct: number;   // e.g. 18%
  pre_weaning_mortality_pct: number; // e.g. 4.5%
  culling_rate_annual_pct: number;   // e.g. 15%
  avg_finishing_weight_kg: number;   // e.g. 48.0 kg
  feed_cost_per_kg: number;          // e.g. 1.45 SAR
  live_meat_price_per_kg: number;    // e.g. 28.5 SAR
  labor_vet_overhead_per_head_year: number; // e.g. 220 SAR
}

export function runMultiYearSimulation(
  params: SimulationInputParams,
  horizonDays: 360 | 720 | 1080
): SimulationProjection {
  const years = horizonDays / 360;
  // Cycles per year: 1 for Annual, 1.5 for Accelerated 8-Month
  const cycles = params.breeding_cycle === 'ACCELERATED_8_MONTH' ? years * 1.5 : years;

  // 1. Lambings and births calculation
  const totalEweExposures = params.starting_ewes * cycles;
  const pregnantEwes = totalEweExposures * (params.conception_rate_pct / 100);
  const totalLambsBorn = Math.round(
    pregnantEwes * (1 + params.twinning_rate_pct / 100)
  );
  const lambsSurviving = Math.round(
    totalLambsBorn * (1 - params.pre_weaning_mortality_pct / 100)
  );

  // 2. Replacement ewes retained vs fattening lambs sold
  const ewesCullCount = Math.round(
    params.starting_ewes * (params.culling_rate_annual_pct / 100) * years
  );
  const femaleLambsRetainedForReplacement = ewesCullCount;
  const fatteningLambsSold = Math.max(0, lambsSurviving - femaleLambsRetainedForReplacement);

  // 3. Biomass and Meat Output
  const totalMeatKgSold = Math.round(fatteningLambsSold * params.avg_finishing_weight_kg);
  const meatRevenue = totalMeatKgSold * params.live_meat_price_per_kg;
  const culledEweRevenue = ewesCullCount * 850; // Culled ewe salvage price
  const grossRevenue = Math.round(meatRevenue + culledEweRevenue);

  // 4. Feed Expenses
  // Finishing lambs feed ~ 180 kg total per lamb
  const lambsFeedTotalKg = fatteningLambsSold * 180;
  // Breeding flock feed ~ 1.5 kg/day per ewe
  const eweFeedTotalKg = params.starting_ewes * 1.5 * horizonDays;
  const totalFeedKg = lambsFeedTotalKg + eweFeedTotalKg;
  const totalFeedExpenses = Math.round(totalFeedKg * params.feed_cost_per_kg);

  // 5. Labor, Veterinary, Overhead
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
    scenario_name: `محاكاة ${years} سنوات (${params.breeding_cycle === 'ACCELERATED_8_MONTH' ? 'دورة 8 أشهر مكثفة' : 'دورة سنوية'})`,
    starting_ewes: params.starting_ewes,
    starting_rams: params.starting_rams,
    projected_end_ewes: params.starting_ewes,
    projected_end_rams: params.starting_rams,
    projected_end_fattening: Math.round(fatteningLambsSold / (years * 2)),
    total_flock_end: params.starting_ewes + params.starting_rams + Math.round(fatteningLambsSold / (years * 2)),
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

export interface SimulationParameters {
  horizonDays: 360 | 720 | 1080;
  startingEwes: number;
  startingRams: number;
  lambingIntervalMonths: number;
  twinningRate: number;
  lambMortalityRate: number;
  dailyFeedCostPerHead: number;
  sellingWeightKg: number;
  pricePerKgLive: number;
  replacementRate: number;
}

export interface CycleSummary {
  cycleNumber: number;
  startDay: number;
  lambsBorn: number;
  lambsSold: number;
  totalLiveWeightKg: number;
  revenue: number;
  endFlockSize: number;
}

export interface MultiYearSimulationResult {
  horizonDays: number;
  netProfit: number;
  roiPercentage: number;
  totalRevenues: number;
  totalOperatingCosts: number;
  feedCosts: number;
  totalLambsSold: number;
  breakEvenPricePerKg: number;
  cycles: CycleSummary[];
}

export function simulateHerdLifecycle(params: SimulationParameters): MultiYearSimulationResult {
  const years = params.horizonDays / 360;
  const numberOfCycles = Math.round((params.horizonDays / (params.lambingIntervalMonths * 30)));
  const cycles: CycleSummary[] = [];

  let currentEwes = params.startingEwes;
  let totalLambsSold = 0;
  let totalRevenues = 0;
  let totalLiveWeightKg = 0;

  for (let i = 1; i <= numberOfCycles; i++) {
    const lambsBorn = Math.round(currentEwes * (1 + params.twinningRate));
    const surviving = Math.round(lambsBorn * (1 - params.lambMortalityRate));
    const replacements = Math.round(currentEwes * (params.replacementRate / numberOfCycles));
    const sold = Math.max(0, surviving - replacements);
    const weightKg = sold * params.sellingWeightKg;
    const rev = weightKg * params.pricePerKgLive;

    totalLambsSold += sold;
    totalLiveWeightKg += weightKg;
    totalRevenues += rev;
    currentEwes = currentEwes - replacements + replacements; // constant replacement

    cycles.push({
      cycleNumber: i,
      startDay: (i - 1) * params.lambingIntervalMonths * 30,
      lambsBorn,
      lambsSold: sold,
      totalLiveWeightKg: weightKg,
      revenue: Math.round(rev),
      endFlockSize: currentEwes + params.startingRams + sold,
    });
  }

  // Cost estimates
  const totalFlockDays = (params.startingEwes + params.startingRams) * params.horizonDays;
  const lambsFeedDays = totalLambsSold * 120; // 120 days fattening period
  const feedCosts = Math.round((totalFlockDays + lambsFeedDays) * params.dailyFeedCostPerHead);
  const otherOperatingCosts = Math.round(feedCosts * 0.35); // 35% overhead, vet, labor
  const totalOperatingCosts = feedCosts + otherOperatingCosts;
  const netProfit = totalRevenues - totalOperatingCosts;
  const roiPercentage = totalOperatingCosts > 0 ? (netProfit / totalOperatingCosts) * 100 : 0;
  const breakEvenPricePerKg = totalLiveWeightKg > 0 ? totalOperatingCosts / totalLiveWeightKg : 0;

  return {
    horizonDays: params.horizonDays,
    netProfit,
    roiPercentage,
    totalRevenues,
    totalOperatingCosts,
    feedCosts,
    totalLambsSold,
    breakEvenPricePerKg,
    cycles,
  };
}
