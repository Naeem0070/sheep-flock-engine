/**
 * FAMACHA© & Fecal Egg Count (FEC) McMaster Anemia Evaluation Engine
 *
 * Targeted Selective Treatment (TST) protocol for combating Haemonchus contortus
 * and preventing anthelmintic resistance in sheep flocks.
 */

export interface FamachaGuideline {
  score: 1 | 2 | 3 | 4 | 5;
  color_code: string;
  color_name_ar: string;
  hematocrit_pct: string;
  clinical_status_ar: string;
  action_ar: string;
  treatment_required: boolean;
}

export const FAMACHA_GUIDELINES: FamachaGuideline[] = [
  {
    score: 1,
    color_code: '#dc2626', // Deep blood red
    color_name_ar: 'أحمر قاني ناصع',
    hematocrit_pct: '> 28%',
    clinical_status_ar: 'سليم وممتاز (لا توجد علامات فقر دم طفيلي)',
    action_ar: 'لا يُعطى أي علاج طارد ديدان للمحافظة على ملاذات الطفيليات الحساسة (Refugia).',
    treatment_required: false,
  },
  {
    score: 2,
    color_code: '#f87171', // Pink-red
    color_name_ar: 'أحمر وردي طبيعي',
    hematocrit_pct: '23% - 27%',
    clinical_status_ar: 'مقبول وضمن الحدود الآمنة',
    action_ar: 'لا يُعالج، مع إعادة الفحص الدوري خلال 3-4 أسابيع.',
    treatment_required: false,
  },
  {
    score: 3,
    color_code: '#fca5a5', // Borderline pink
    color_name_ar: 'وردي باهت (حرج)',
    hematocrit_pct: '18% - 22%',
    clinical_status_ar: 'بداية فقر دم متوسط',
    action_ar: 'علاج انتقائي (TST): يُجرّع فقط الحملان النامية أو النعاج في أواخر الحمل أو إذا كان فحص الـ FEC يتجاوز 1,000 بيضة/غرام.',
    treatment_required: true,
  },
  {
    score: 4,
    color_code: '#fed7d7', // Pale
    color_name_ar: 'وردي شاحب جداً',
    hematocrit_pct: '13% - 17%',
    clinical_status_ar: 'فقر دم خطير (إصابة طفيلية ديدانية مؤكدة)',
    action_ar: 'تجريع إلزامي فوري بمركبين طاردين مختلفين مع فيتامينات ومقويات حديد.',
    treatment_required: true,
  },
  {
    score: 5,
    color_code: '#ffffff', // Completely white
    color_name_ar: 'أبيض طباشيري (خطر نفوق)',
    hematocrit_pct: '< 12%',
    clinical_status_ar: 'انهيار مناعي وهيموجلوبين قاتل (حالة إسعافية)',
    action_ar: 'إنقاذ حياة فوري: تجريع عاجل، حقن حديد، محاليل وريدية وعزل في عنبر الرعاية الفائقة لمنع الصدمة.',
    treatment_required: true,
  },
];

export function evaluateFamachaAndFEC(
  score: 1 | 2 | 3 | 4 | 5,
  fecCountEpg?: number
): {
  guideline: FamachaGuideline;
  final_action_ar: string;
  is_urgent: boolean;
} {
  const guide = FAMACHA_GUIDELINES.find((g) => g.score === score) || FAMACHA_GUIDELINES[0];

  let finalAction = guide.action_ar;
  let isUrgent = score >= 4;

  if (fecCountEpg !== undefined && fecCountEpg > 2000) {
    finalAction += ` | تنبيه: فحص بيوض الديدان مرتفع جداً (${fecCountEpg} EPG)! يُوصى بتطهير حظائر المبيت لتفادي إعادة العدوى.`;
    isUrgent = true;
  }

  return {
    guideline: guide,
    final_action_ar: finalAction,
    is_urgent: isUrgent,
  };
}
