/**
 * Sheep Breeding Cycle Planner & Ram BSE Evaluation Engine
 *
 * Implements Society for Theriogenology & Australian Sheep BSE Guidelines
 * with middle-eastern breed calibrations (Awassi, Najdi, Harri).
 */

import { BreedingCycleSystem, SyncProtocol, BSEClassification } from '@/types/breeding';

export interface CycleTimeline {
  system: BreedingCycleSystem;
  mating_duration_days: number;
  gestation_days: number;
  nursing_weaning_days: number;
  rest_flushing_days: number;
  total_cycle_days: number;
  expected_lambings_per_two_years: number;
  lambing_start_date: string;
  lambing_end_date: string;
}

export function calculateBreedingTimeline(
  startDateStr: string,
  matingDurationDays: number = 35,
  system: BreedingCycleSystem = 'ACCELERATED_8_MONTH'
): CycleTimeline {
  const start = new Date(startDateStr);
  const gestationDays = 150;

  let nursingDays = 45;
  let restDays = 80;
  let totalDays = 275;
  let lambingsPerTwoYears = 3;

  if (system === 'ANNUAL_365_DAY') {
    nursingDays = 90;
    restDays = 125;
    totalDays = 365;
    lambingsPerTwoYears = 2;
  } else if (system === 'ACCELERATED_7_MONTH') {
    nursingDays = 35;
    restDays = 55;
    totalDays = 240;
    lambingsPerTwoYears = 3.4;
  }

  // Lambing start = Mating start + 147 days (early term Awassi)
  const lambingStart = new Date(start.getTime() + 147 * 24 * 60 * 60 * 1000);
  // Lambing end = Mating end + 153 days (late term)
  const matingEnd = new Date(start.getTime() + matingDurationDays * 24 * 60 * 60 * 1000);
  const lambingEnd = new Date(matingEnd.getTime() + 153 * 24 * 60 * 60 * 1000);

  return {
    system,
    mating_duration_days: matingDurationDays,
    gestation_days: gestationDays,
    nursing_weaning_days: nursingDays,
    rest_flushing_days: restDays,
    total_cycle_days: totalDays,
    expected_lambings_per_two_years: lambingsPerTwoYears,
    lambing_start_date: lambingStart.toISOString().substring(0, 10),
    lambing_end_date: lambingEnd.toISOString().substring(0, 10),
  };
}

export interface RamRatioCheck {
  ram_tag: string;
  ewe_count: number;
  sync_protocol: SyncProtocol;
  recommended_max_ewes: number;
  is_within_limits: boolean;
  warning_ar?: string;
}

export function validateRamEweRatio(
  ramAgeMonths: number,
  eweCount: number,
  protocol: SyncProtocol,
  ramTag: string = 'RAM'
): RamRatioCheck {
  let maxEwes = 35;

  if (ramAgeMonths < 14) {
    maxEwes = 20; // Young ram lamb
  } else if (ramAgeMonths > 60) {
    maxEwes = 25; // Senior ram
  } else {
    maxEwes = 40; // Prime mature ram
  }

  // If hormonally synchronized, all ewes cycle within 48h! Ram needs lighter load
  if (protocol === 'CIDR_SPONGE_HORMONAL' || protocol === 'PGF2A_DOUBLE_INJECTION') {
    maxEwes = Math.floor(maxEwes * 0.45); // Max 12 - 18 ewes per ram!
  }

  const isWithin = eweCount <= maxEwes;
  let warning: string | undefined = undefined;

  if (!isWithin) {
    warning =
      protocol === 'CIDR_SPONGE_HORMONAL'
        ? `تحذير إجهاد فحل حرج: في بروتوكولات المزامنة الهرمونية (CIDR)، تطلب جميع النعاج الفحل خلال 48 ساعة فقط! تخصيص ${eweCount} نعجة لفحل واحد يتجاوز السقف الآمن (${maxEwes} نعجة) وسيؤدي لانخفاض نسب الإخصاب وإجهاد الفحل.`
        : `تنبيه كثافة: الفحل مخصص له ${eweCount} نعجة بينما الحد الأقصى الموصى به لسلامة الخصوبة هو ${maxEwes} نعجة.`;
  }

  return {
    ram_tag: ramTag,
    ewe_count: eweCount,
    sync_protocol: protocol,
    recommended_max_ewes: maxEwes,
    is_within_limits: isWithin,
    warning_ar: warning,
  };
}

export interface BSEVerdict {
  classification: BSEClassification;
  score_pct: number;
  reasons_ar: string[];
  recommendation_ar: string;
}

export function evaluateRamBSE(params: {
  age_months: number;
  scrotal_circumference_cm: number;
  motility_pct: number;
  morphology_pct: number;
  testicular_tone: 'FIRM_ELASTIC' | 'SOFT_FLACCID' | 'HARD_INDURATED';
  has_epididymitis: boolean;
  has_penis_lesions: boolean;
  feet_legs_soundness: 'EXCELLENT' | 'ACCEPTABLE' | 'LAME_POOR';
  libido_score: 'EXCELLENT' | 'SATISFACTORY' | 'POOR';
}): BSEVerdict {
  const reasons: string[] = [];
  let isDisqualified = false;
  let isDoubtful = false;

  // 1. Physical disqualifiers
  if (params.has_epididymitis) {
    reasons.push('التهاب بربخ محسوس (اشتباه بروسيلا كباش Brucella ovis) - استبعاد قطعي.');
    isDisqualified = true;
  }
  if (params.testicular_tone === 'HARD_INDURATED') {
    reasons.push('تصلب وتليف في نسيج الخصية - يمنع إنتاج الحيوانات المنوية.');
    isDisqualified = true;
  }
  if (params.feet_legs_soundness === 'LAME_POOR') {
    reasons.push('عرج أو تشوه في القوائم الخلفية يعيق الوثب الطبيعي.');
    isDoubtful = true;
  }

  // 2. Scrotal Circumference
  const minScrotal = params.age_months < 14 ? 30.0 : 33.0;
  if (params.scrotal_circumference_cm < minScrotal) {
    reasons.push(
      `محيط كيس الصفن (${params.scrotal_circumference_cm} سم) أقل من المعيار الأدنى المعتمد (${minScrotal} سم).`
    );
    if (params.scrotal_circumference_cm < minScrotal - 3) {
      isDisqualified = true;
    } else {
      isDoubtful = true;
    }
  }

  // 3. Semen Quality
  if (params.motility_pct < 70) {
    reasons.push(`الحركة التقدمية للحيوانات المنوية (${params.motility_pct}%) دون المعدل القياسي (70%).`);
    isDoubtful = true;
  }
  if (params.morphology_pct < 80) {
    reasons.push(`نسبة الأشكال الطبيعية (${params.morphology_pct}%) دون المعدل القياسي (80%).`);
    isDoubtful = true;
  }

  if (params.libido_score === 'POOR') {
    reasons.push('ضعف الرغبة الجنسية وعزوف عن محاولة الوثب.');
    isDoubtful = true;
  }

  if (isDisqualified) {
    return {
      classification: 'UNSATISFACTORY_CULLED',
      score_pct: 35,
      reasons_ar: reasons,
      recommendation_ar: 'غير صالح للتلقيح (مستبعد): الفحل يعاني من عيوب حيوية تمنعه من الإخصاب، يُوصى باستبعاده عن القطيع الإنتاجي فوراً.',
    };
  }

  if (isDoubtful) {
    return {
      classification: 'QUESTIONABLE_RETEST',
      score_pct: 65,
      reasons_ar: reasons,
      recommendation_ar: 'مشكوك في كفاءته (إعادة تقييم): لا يُسمح بإدخاله في موسم التلقيح الحالي بمفرده؛ يجب إعادة الفحص بعد 30 إلى 45 يوماً مع برنامج دعم فيتاميني زنك وسيلينيوم.',
    };
  }

  return {
    classification: 'SATISFACTORY',
    score_pct: 95,
    reasons_ar: ['جميع المعايير التشريحية والسائل المنوي والمحيط مطابقة للأعلى من المعيار العالمي.'],
    recommendation_ar: 'فحل معتمد وممتاز (Satisfactory Potential Breeder): مؤهل تماماً لإدارة مجموعة تلقيح حتى 40 نعجة في الدورات الطبيعية.',
  };
}
