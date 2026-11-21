/**
 * Islamic Livestock Zakat Calculator (زكاة بهيمة الأنعام - الأغنام والضأن)
 * & IAS 41 Agriculture Fair Value Measurement Engine
 *
 * Implements Hanbali & Jumhoor jurisprudence for Saimah (السائمة) sheep:
 * - نصاب الغنم: أربعون شاة (40).
 * - من 40 إلى 120: شاة واحدة (جذعة ضأن 6 أشهر أو ثنية معز سنة).
 * - من 121 إلى 200: شاتان.
 * - من 201 إلى 399: ثلاث شياه.
 * - من 400 إلى 499: أربع شياه.
 * - عند 500 وما زاد: في كل مائة شاة، شاة واحدة.
 * - الوقاص (Waqas): العفو بين الفريضتين المعفى من الزكاة شرعاً.
 */

import { ZakatEvaluation } from '@/types/financial';

export interface ZakatCalculationParams {
  saimahHeadCount: number;
  averageSheepMarketValue?: number;
  hawlCompleted?: boolean;
}

export interface ZakatCalculationResult {
  isNisabReached: boolean;
  dueSheepCount: number;
  dueCashValue: number;
  waqasCount: number;
  rulingTextAr: string;
}

export function calculateSheepZakat(
  saimahFlockCount: number,
  cashPerEweSar: number = 1200.0,
  hijriYear: number = 1448
): ZakatEvaluation {
  let dueEwes = 0;
  let waqas = 0;
  let rulingAr = '';

  if (saimahFlockCount < 40) {
    dueEwes = 0;
    waqas = saimahFlockCount;
    rulingAr = `دون النصاب الشرعي: عدد الأغنام السائمة (${saimahFlockCount} رأس) لم يبلغ النصاب (40 شاة). لا زكاة فيها حالياً.`;
    return {
      hijri_year: hijriYear,
      total_flock: saimahFlockCount,
      saimah_flock: saimahFlockCount,
      is_nisab_reached: false,
      obligatory_ewes_due: 0,
      waqas_heads: waqas,
      cash_equivalent_per_ewe_sar: cashPerEweSar,
      total_zakat_due_sar: 0,
      sharia_ruling_ar: rulingAr,
    };
  }

  if (saimahFlockCount >= 40 && saimahFlockCount <= 120) {
    dueEwes = 1;
    waqas = saimahFlockCount - 40;
    rulingAr = `الفريضة الأولى: شاة واحدة (جذعة من الضأن لا تقل عن 6 أشهر أو ثنية معز لا تقل عن سنة). الوقاص المعفى: ${waqas} شاة.`;
  } else if (saimahFlockCount >= 121 && saimahFlockCount <= 200) {
    dueEwes = 2;
    waqas = saimahFlockCount - 121;
    rulingAr = `الفريضة الثانية: شاتان واجبتان شرعاً عند تمام الحول. الوقاص المعفى: ${waqas} شاة.`;
  } else if (saimahFlockCount >= 201 && saimahFlockCount <= 399) {
    dueEwes = 3;
    waqas = saimahFlockCount - 201;
    rulingAr = `الفريضة الثالثة: ثلاث شياه عند تمام الحول. الوقاص المعفى: ${waqas} شاة.`;
  } else if (saimahFlockCount >= 400) {
    dueEwes = Math.floor(saimahFlockCount / 100);
    waqas = saimahFlockCount % 100;
    rulingAr = `نصاب المئات: في كل مائة شاة، شاة واحدة. الواجب: ${dueEwes} شياه شرعاً، والوقاص المعفى: ${waqas} شاة.`;
  }

  const totalCash = dueEwes * cashPerEweSar;

  return {
    hijri_year: hijriYear,
    total_flock: saimahFlockCount,
    saimah_flock: saimahFlockCount,
    is_nisab_reached: true,
    obligatory_ewes_due: dueEwes,
    waqas_heads: waqas,
    cash_equivalent_per_ewe_sar: cashPerEweSar,
    total_zakat_due_sar: totalCash,
    sharia_ruling_ar: rulingAr,
  };
}

export function calculateLivestockZakat(params: ZakatCalculationParams): ZakatCalculationResult {
  const result = calculateSheepZakat(
    params.saimahHeadCount,
    params.averageSheepMarketValue ?? 1200
  );

  return {
    isNisabReached: result.is_nisab_reached,
    dueSheepCount: result.obligatory_ewes_due,
    dueCashValue: result.total_zakat_due_sar,
    waqasCount: result.waqas_heads,
    rulingTextAr: result.sharia_ruling_ar,
  };
}

// IAS 41 Valuation Engine
export interface IAS41ValuationParams {
  breedingEwesCount: number;
  breedingRamsCount: number;
  fatteningLambsCount: number;
  averageEweMarketPrice: number;
  averageRamMarketPrice: number;
  averageLambMarketPrice: number;
  estimatedSellingCostRatio: number;
  previousNetFairValue: number;
}

export interface IAS41ValuationResult {
  breedingStockValue: number;
  fatteningStockValue: number;
  totalGrossFairValue: number;
  estimatedCostsToSell: number;
  netFairValue: number;
  unrealizedGainLoss: number;
}

export function calculateIAS41Valuation(params: IAS41ValuationParams): IAS41ValuationResult {
  const breedingStockValue = 
    params.breedingEwesCount * params.averageEweMarketPrice +
    params.breedingRamsCount * params.averageRamMarketPrice;
  const fatteningStockValue = params.fatteningLambsCount * params.averageLambMarketPrice;
  const totalGrossFairValue = breedingStockValue + fatteningStockValue;
  const estimatedCostsToSell = Math.round(totalGrossFairValue * params.estimatedSellingCostRatio);
  const netFairValue = totalGrossFairValue - estimatedCostsToSell;
  const unrealizedGainLoss = netFairValue - params.previousNetFairValue;

  return {
    breedingStockValue,
    fatteningStockValue,
    totalGrossFairValue,
    estimatedCostsToSell,
    netFairValue,
    unrealizedGainLoss,
  };
}
