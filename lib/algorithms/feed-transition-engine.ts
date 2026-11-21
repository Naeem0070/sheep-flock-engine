/**
 * Rumen Acidosis Risk Index & 14-Day Step-Up Transition Engine
 *
 * Implements NRC Small Ruminant (2007) guidelines for preventing
 * Subacute Rumen Acidosis (SARA) and Acute Lactic Acidosis in feedlot lambs.
 */

import { AcidosisRiskLevel } from '@/types/nutrition';

export interface TransitionStep {
  day_range: string;
  roughage_pct: number;
  concentrate_pct: number;
  feed_per_head_kg: number;
  recommended_buffer_g_head: number;
  rumen_flora_status_ar: string;
}

export const FOURTEEN_DAY_STEP_UP_SCHEDULE: TransitionStep[] = [
  {
    day_range: 'الأيام 1 - 3',
    roughage_pct: 75,
    concentrate_pct: 25,
    feed_per_head_kg: 1.1,
    recommended_buffer_g_head: 0,
    rumen_flora_status_ar: 'تأقلم أولي لميكروبات الكرش على الحبوب، سيادة بكتيريا هضم الألياف (Cellulolytic).',
  },
  {
    day_range: 'الأيام 4 - 6',
    roughage_pct: 60,
    concentrate_pct: 40,
    feed_per_head_kg: 1.3,
    recommended_buffer_g_head: 8,
    rumen_flora_status_ar: 'تكاثر بكتيريا هضم النشا المعتدلة، استقرار درجة حموضة الكرش pH بين 6.2 و 6.6.',
  },
  {
    day_range: 'الأيام 7 - 9',
    roughage_pct: 45,
    concentrate_pct: 55,
    feed_per_head_kg: 1.5,
    recommended_buffer_g_head: 12,
    rumen_flora_status_ar: 'مرحلة التحول الحرج؛ بدء زيادة إفراز حمض البروبيونيك المعزز للنمو اليومي.',
  },
  {
    day_range: 'الأيام 10 - 12',
    roughage_pct: 30,
    concentrate_pct: 70,
    feed_per_head_kg: 1.7,
    recommended_buffer_g_head: 15,
    rumen_flora_status_ar: 'عليقة تسمين متقدمة؛ يجب توفير بيكربونات الصوديوم وماء شرب نقي ومستمر.',
  },
  {
    day_range: 'الأيام 13 - 14 وما بعدها',
    roughage_pct: 15,
    concentrate_pct: 85,
    feed_per_head_kg: 1.9,
    recommended_buffer_g_head: 15,
    rumen_flora_status_ar: 'عليقة التسمين والإنهاء القصوى الكاملة، نمو يومي مستهدف يتجاوز 350 غرام/يوم.',
  },
];

export function calculateAcidosisRisk(
  endfPct: number,
  concentratePct: number
): {
  risk_level: AcidosisRiskLevel;
  rumen_ph_expected: string;
  verdict_ar: string;
  recommended_buffer_kg_per_ton: number;
} {
  if (endfPct < 18 || concentratePct > 80) {
    return {
      risk_level: 'HIGH_DANGEROUS',
      rumen_ph_expected: '5.2 - 5.5 (حموضة كرش حادة خطيرة)',
      verdict_ar: 'خطر حموضة كرش مرتفع جداً (SARA / Lactic Acidosis): الألياف الفعالة غير كافية لتحفيز الاجترار وإفراز اللعاب المنظم للحموضة! يُلزم خلط 15-20 كغ بيكربونات صوديوم/طن وزيادة العلف الخشن فوراً.',
      recommended_buffer_kg_per_ton: 18.0,
    };
  } else if (endfPct < 24 || concentratePct >= 65) {
    return {
      risk_level: 'MODERATE',
      rumen_ph_expected: '5.8 - 6.2 (حموضة كرش تحت الحادة)',
      verdict_ar: 'خطر حموضة متوسط: يتطلب إضافة بيكربونات صوديوم (10 كغ/طن) ومراقبة براز الخراف بحثاً عن أي إسهال أو حبوب غير مهضومة.',
      recommended_buffer_kg_per_ton: 10.0,
    };
  } else {
    return {
      risk_level: 'LOW_SAFE',
      rumen_ph_expected: '6.4 - 6.8 (بيئة كرش مثالية متوازنة)',
      verdict_ar: 'نسبة الألياف الفعالة ممتازة؛ بيئة الكرش متوازنة بيولوجياً مع اجترار طبيعي ونشاط ميكروبي صحي.',
      recommended_buffer_kg_per_ton: 0.0,
    };
  }
}

export function evaluateEconomicSalePoint(
  currentWeightKg: number,
  recentAdgGrams: number,
  recentFcr: number,
  liveMeatPricePerKg: number = 28.0,
  feedCostPerKg: number = 1.45
): {
  is_past_optimal_point: boolean;
  marginal_revenue_per_day: number;
  marginal_feed_cost_per_day: number;
  daily_net_profit_sar: number;
  recommendation_ar: string;
} {
  // Daily Gain in kg
  const gainKgPerDay = recentAdgGrams / 1000.0;
  // Daily Feed consumption in kg = Gain * FCR
  const feedKgPerDay = gainKgPerDay * recentFcr;

  const marginalRev = Number((gainKgPerDay * liveMeatPricePerKg).toFixed(2));
  const marginalCost = Number((feedKgPerDay * feedCostPerKg).toFixed(2));
  const netDaily = Number((marginalRev - marginalCost).toFixed(2));

  const isPastOptimal = currentWeightKg >= 48.0 && (recentFcr > 7.5 || netDaily <= 0.5);

  let rec = '';
  if (isPastOptimal) {
    rec = `نقطة البيع الاقتصادية المثلى (قانون تناقص الغلة): الرأس وصل لوزن ${currentWeightKg} كغ مع تدهور معامل التحويل إلى ${recentFcr.toFixed(1)} كغ علف/كغ وزن. تكلفة العلف اليومية (${marginalCost} ريال) تبتلع العائد (${marginalRev} ريال). يُوصى بتسويق وبيع هذا الرأس فوراً!`;
  } else if (currentWeightKg >= 44.0) {
    rec = `مرحلة الاستعداد للتسويق: الوزن ممتاز (${currentWeightKg} كغ)، يتبقى ما بين 7 إلى 10 أيام للوصول لقمة الوزن الاقتصادي قبل تحول الزيادة إلى شحم عالي التكلفة.`;
  } else {
    rec = `مرحلة نمو وتسمين تصاعدية ممتازة: كفاءة التحويل الغذائي مربحة (${recentFcr.toFixed(1)}) مع زيادة يومية قوية (${recentAdgGrams} غ/يوم). استمر في التسمين.`;
  }

  return {
    is_past_optimal_point: isPastOptimal,
    marginal_revenue_per_day: marginalRev,
    marginal_feed_cost_per_day: marginalCost,
    daily_net_profit_sar: netDaily,
    recommendation_ar: rec,
  };
}
