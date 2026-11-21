/**
 * Sheep Body Condition Scoring (BCS) & Dynamic Nutritional Engine
 *
 * Implements Russell (1984) and Australian/UK Sheep Industry Standards
 * calibrated for Middle Eastern breeds (Awassi/Naeemi, Najdi, Harri).
 */

import { PhysiologicalStage, BCSGuideline } from '@/types/movements';

export const BCS_STANDARDS: BCSGuideline[] = [
  {
    score: 1.0,
    label_ar: 'هزال شديد (Emaciated)',
    label_en: 'Emaciated',
    description_ar: 'الفقرات القطنية وعظام الظهر بارزة وحادة جداً كالشفرة، مع انعدام تام للدهن تحت الجلد وضمر شديد بعضلات الظهر.',
    spine_feel: 'الفقرات الشوكية حادة وبارزة، يمكن تحسس كل فقرة بمفردها بسهولة دون ضغط.',
    loin_muscle: 'عضلة الظهر ضامرة ومقعرة تماماً.',
    fat_cover: 'انعدام تام للطبقة الدهنية.',
    risk_level: 'DANGER_LOW',
  },
  {
    score: 2.0,
    label_ar: 'نحيف / دون المتوسط (Thin)',
    label_en: 'Thin',
    description_ar: 'الفقرات الشوكية بارزة مع بعض النعومة في أطرافها. يمكن تمرير الأصابع تحت الحواف المستعرضة بضغط خفيف.',
    spine_feel: 'النتوءات الشوكية واضحة ومستمرة كحافة بارزة، نتوءات الأضلاع بارزة قليلاً.',
    loin_muscle: 'عضلة الظهر متوسطة الامتلاء مع ميل للاستواء.',
    fat_cover: 'طبقة دهنية رقيقة جداً تكاد لا تلمس.',
    risk_level: 'WARNING_LOW',
  },
  {
    score: 3.0,
    label_ar: 'متوسط ومثالي (Ideal / Moderate)',
    label_en: 'Ideal / Moderate',
    description_ar: 'العمود الفقري مغطى جيداً، والنتوءات الشوكية مدورة تشعر بها فقط بضغط لطيف. النتوءات المستعرضة ملساء ومستوية.',
    spine_feel: 'النتوءات الشوكية مدورة وسلسة، تحتاج ضغطاً معتدلاً للإحساس بالحواف.',
    loin_muscle: 'عضلة الظهر ممتلئة تماماً ومستوية أو محدبة قليلاً.',
    fat_cover: 'طبقة دهنية متوازنة تحمي الهيكل العظمي وتوفر طاقة احتياطية.',
    risk_level: 'OPTIMAL',
  },
  {
    score: 4.0,
    label_ar: 'سمين (Fat)',
    label_en: 'Fat',
    description_ar: 'الفقرات الشوكية لا يمكن تحسسها إلا بضغط شديد على هيئة خط صلب. النتوءات المستعرضة مغطاة بطبقة شحم سميكة.',
    spine_feel: 'العمود الفقري مغطى بالكامل بشحم، الإحساس بالنتوءات يتطلب ضغطاً قوياً جداً.',
    loin_muscle: 'عضلات الظهر محدبة بشكل كبير وممتلئة شحماً.',
    fat_cover: 'طبقة دهنية سميكة وملموسة بوضوح عند قاعدة الذيل والخاصرة.',
    risk_level: 'WARNING_HIGH',
  },
  {
    score: 5.0,
    label_ar: 'سمنة مفرطة (Obese)',
    label_en: 'Obese',
    description_ar: 'استحالة تحسس الفقرات الشوكية أو المستعرضة، مع ترسب كتل دهنية واضحة فوق الكفل والأضلاع وقاعدة الذيل.',
    spine_feel: 'الفقرات الشوكية غائرة ضمن طبقة شحمية سميكة، تشكل أخدوداً على طول الظهر.',
    loin_muscle: 'عضلة الظهر مغمورة تماماً بالدهن الإضافي.',
    fat_cover: 'رواسب دهنية مفرطة تعيق الحركة الطبيعية والولادة وتضعف وظائف الكبد.',
    risk_level: 'DANGER_HIGH',
  },
];

export interface FeedRecommendation {
  score: number;
  stage: PhysiologicalStage;
  target_bcs: number;
  energy_adjustment_pct: number;
  protein_adjustment_pct: number;
  recommendation_ar: string;
  ration_action: 'INCREASE_CONCENTRATE' | 'MAINTAIN_BALANCED' | 'REDUCE_ENERGY_INCREASE_ROUGHAGE' | 'CRITICAL_INTERVENTION';
  clinical_risk_warning?: string;
}

export function evaluateBCSAndNutrition(
  score: number,
  stage: PhysiologicalStage
): FeedRecommendation {
  let targetBCS = 3.25;
  let energyAdjustment = 0;
  let proteinAdjustment = 0;
  let action: FeedRecommendation['ration_action'] = 'MAINTAIN_BALANCED';
  let recommendationAr = '';
  let riskWarning: string | undefined = undefined;

  switch (stage) {
    case 'FLUSHING':
      targetBCS = 3.5;
      if (score < 2.5) {
        energyAdjustment = +25;
        proteinAdjustment = +15;
        action = 'INCREASE_CONCENTRATE';
        recommendationAr = 'دفع غذائي مكثف: إضافة 250-350 غرام من الحبوب المركزة (شعير/ذرة مدروشة) يومياً لرفع معدل التبويض والتوائم قبل إدخال الفحول بـ 3 أسابيع.';
        riskWarning = 'انخفاض الـ BCS عن 2.5 في موسم التلقيح يخفض معدل التوائم بنسبة تتجاوز 40% ويرفع نسبة النعاج الحائل.';
      } else if (score <= 3.5) {
        energyAdjustment = +10;
        action = 'MAINTAIN_BALANCED';
        recommendationAr = 'دفع غذائي قياسي: زيادة خفيفة في طاقة العليقة (+10%) مع توفير أملاح وفيتامينات AD3E والسيلينيوم.';
      } else {
        energyAdjustment = -10;
        action = 'REDUCE_ENERGY_INCREASE_ROUGHAGE';
        recommendationAr = 'سمنة مفرطة: الاكتفاء بالعلف الخشن الجيد (تبن/رودس) وتجنب زيادة الحبوب لتفادي التكيس المبيضي وموت الأجنة المبكر.';
      }
      break;

    case 'LATE_GESTATION':
      targetBCS = 3.25;
      if (score < 2.5) {
        energyAdjustment = +30;
        proteinAdjustment = +20;
        action = 'INCREASE_CONCENTRATE';
        recommendationAr = 'عليقة طاقة مركزة محمية (Bypass Fat) مع بروتين عالي الجودة؛ لتفادي ولادة حملان ضعيفة أو تدني جودة اللبأ.';
        riskWarning = 'تحذير حرج: النعاج الهزيلة في أواخر الحمل معرضة لانخفاض حاد في إنتاج الحليب ونفوق المواليد في أول 48 ساعة.';
      } else if (score > 3.75) {
        energyAdjustment = -15;
        action = 'REDUCE_ENERGY_INCREASE_ROUGHAGE';
        recommendationAr = 'حمية وقائية صارمة: زيادة الألياف العلفية وتجنب الحبوب المركزة المفرطة للوقاية من تسمم الحمل وعسر الولادة.';
        riskWarning = 'خطر بيطري وشيك (تسمم الحمل / Pregnancy Toxemia): السمنة في أواخر الحمل تؤدي لتشحم الكبد وتراكم الكيتونات عند أدنى إجهاد!';
      } else {
        action = 'MAINTAIN_BALANCED';
        recommendationAr = 'حالة جسمانية ممتازة: استمرار عليقة أواخر الحمل المتوازنة (طاقة 11.5 ميجاجول، بروتين خام 14%).';
      }
      break;

    case 'RAM_PRE_MATING':
      targetBCS = 3.75;
      if (score < 3.0) {
        energyAdjustment = +25;
        proteinAdjustment = +15;
        action = 'INCREASE_CONCENTRATE';
        recommendationAr = 'إعادة تأهيل الفحل: تغذية مركزة غنية بالزنك وفيتامين E قبل موسم التلقيح بـ 60 يوماً لدعم تكوين الحيوانات المنوية.';
        riskWarning = 'الفحول تفقد من 10-15% من وزنها أثناء موسم التلقيح؛ دخول الفحل بحالة < 3.0 يؤدي لتوقفه عن الوثب وضعف الخصوبة مبكراً.';
      } else {
        action = 'MAINTAIN_BALANCED';
        recommendationAr = 'جاهزية تناسلية مثالية: الفحل في لياقة ممتازة لخدمة مجموعة التلقيح (1:30 أو 1:40).';
      }
      break;

    default: // MAINTENANCE / GROWING
      if (score < 2.5) {
        energyAdjustment = +15;
        action = 'INCREASE_CONCENTRATE';
        recommendationAr = 'رفع مستوى التغذية التكميلية لتحسين الحالة الجسمانية والوصول لمستوى الصيانة المستهدف (3.0).';
      } else if (score > 4.0) {
        energyAdjustment = -20;
        action = 'REDUCE_ENERGY_INCREASE_ROUGHAGE';
        recommendationAr = 'تقنين العليقة المركزة والاعتماد على الأعلاف المالئة وتأمين التريض اليومي.';
      } else {
        action = 'MAINTAIN_BALANCED';
        recommendationAr = 'حالة متوازنة ومستقرة: عليقة الصيانة تلبي الاحتياجات الحيوية الأساسية بنجاح.';
      }
      break;
  }

  return {
    score,
    stage,
    target_bcs: targetBCS,
    energy_adjustment_pct: energyAdjustment,
    protein_adjustment_pct: proteinAdjustment,
    recommendation_ar: recommendationAr,
    ration_action: action,
    clinical_risk_warning: riskWarning,
  };
}
