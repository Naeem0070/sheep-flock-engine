/**
 * Wright's Coefficient of Inbreeding (F) Calculator
 *
 * Formula: F_X = \sum (1/2)^(n1 + n2 + 1) * (1 + F_A)
 * Where:
 * - n1: Number of generations from sire to common ancestor
 * - n2: Number of generations from dam to common ancestor
 * - F_A: Inbreeding coefficient of the common ancestor (assumed 0 if unknown)
 *
 * Thresholds (as per BRD v3.0.0):
 * - F < 0.03125 (< 3.125%): Safe / Green
 * - 0.03125 <= F < 0.0625 (3.125% - 6.25%): Moderate / Yellow
 * - 0.0625 <= F < 0.125 (6.25% - 12.5%): High / Orange (Warning & requires supervisor approval)
 * - F >= 0.125 (>= 12.5%): Critical / Red (Automated Mating Lockout)
 */

import { InbreedingEvaluation, Animal } from '@/types/livestock';

export interface AncestorPath {
  animalId: string;
  tagId: string;
  pathLength: number; // Generations from root
  pathHistory: string[];
}

export interface AncestorLookupMap {
  [animalId: string]: {
    id: string;
    tag_id: string;
    name?: string;
    sire_id?: string;
    dam_id?: string;
    inbreeding_coefficient_f?: number;
  };
}

/**
 * Traverses ancestors up to maxGenerations (default: 4)
 */
export function getAncestorsWithPaths(
  rootAnimalId: string,
  ancestorMap: AncestorLookupMap,
  maxGenerations: number = 4
): Map<string, AncestorPath[]> {
  const ancestorPaths = new Map<string, AncestorPath[]>();

  function traverse(currentId: string, currentDepth: number, currentPath: string[]) {
    if (currentDepth > maxGenerations) return;

    const animal = ancestorMap[currentId];
    if (!animal) return;

    // Record this ancestor (skip root itself)
    if (currentDepth > 0) {
      const existing = ancestorPaths.get(currentId) || [];
      existing.push({
        animalId: currentId,
        tagId: animal.tag_id,
        pathLength: currentDepth,
        pathHistory: [...currentPath, animal.tag_id],
      });
      ancestorPaths.set(currentId, existing);
    }

    // Traverse Sire
    if (animal.sire_id && animal.sire_id !== currentId) {
      traverse(animal.sire_id, currentDepth + 1, [...currentPath, animal.tag_id]);
    }

    // Traverse Dam
    if (animal.dam_id && animal.dam_id !== currentId) {
      traverse(animal.dam_id, currentDepth + 1, [...currentPath, animal.tag_id]);
    }
  }

  traverse(rootAnimalId, 0, []);
  return ancestorPaths;
}

/**
 * Calculates Wright's Inbreeding Coefficient for a proposed mating between sire and dam
 */
export function calculateInbreedingCoefficient(
  sireId: string,
  damId: string,
  ancestorMap: AncestorLookupMap,
  maxGenerations: number = 4
): InbreedingEvaluation {
  const sire = ancestorMap[sireId];
  const dam = ancestorMap[damId];

  const sireTag = sire?.tag_id || sireId;
  const damTag = dam?.tag_id || damId;

  // Case 1: Direct parent-offspring or same animal
  if (sireId === damId) {
    return {
      sire_tag_id: sireTag,
      dam_tag_id: damTag,
      inbreeding_coefficient: 1.0,
      risk_level: 'CRITICAL',
      common_ancestors: [],
      recommendation_ar: 'حظر قطعي: لا يمكن تلقيح الحيوان مع نفسه!',
      is_permitted: false,
    };
  }

  // Case 2: Parent-Offspring mating
  if (dam?.sire_id === sireId || sire?.dam_id === damId) {
    return {
      sire_tag_id: sireTag,
      dam_tag_id: damTag,
      inbreeding_coefficient: 0.25,
      risk_level: 'CRITICAL',
      common_ancestors: [
        {
          ancestor_id: sireId,
          ancestor_tag: sireTag,
          generation_path: 'تزاوج مباشر (أب - ابنة / أم - ابن)',
          individual_contribution: 0.25,
        },
      ],
      recommendation_ar: 'حظر حرج: تزاوج من الدرجة الأولى (أب مع ابنته أو أم مع ابنها) يؤدي لمعامل قرابة 25%. محظور برمجياً.',
      is_permitted: false,
    };
  }

  // Get Sire and Dam ancestral trees
  const sireAncestors = getAncestorsWithPaths(sireId, ancestorMap, maxGenerations);
  const damAncestors = getAncestorsWithPaths(damId, ancestorMap, maxGenerations);

  let totalF = 0;
  const commonAncestorDetails: InbreedingEvaluation['common_ancestors'] = [];

  // Find intersection of ancestors
  for (const [ancestorId, sirePaths] of sireAncestors.entries()) {
    const damPaths = damAncestors.get(ancestorId);
    if (!damPaths || damPaths.length === 0) continue;

    const ancestorRecord = ancestorMap[ancestorId];
    const ancestorF = ancestorRecord?.inbreeding_coefficient_f || 0;

    for (const sp of sirePaths) {
      for (const dp of damPaths) {
        // n1 = sp.pathLength - 1 (edges from sire to ancestor)
        // n2 = dp.pathLength - 1 (edges from dam to ancestor)
        // Formula: (0.5)^(n1 + n2 + 1) * (1 + ancestorF)
        const n1 = sp.pathLength;
        const n2 = dp.pathLength;
        const contribution = Math.pow(0.5, n1 + n2 - 1) * (1 + ancestorF);

        totalF += contribution;

        commonAncestorDetails.push({
          ancestor_id: ancestorId,
          ancestor_tag: sp.tagId,
          generation_path: `الأب: جيل ${n1} | الأم: جيل ${n2}`,
          individual_contribution: Math.round(contribution * 10000) / 10000,
        });
      }
    }
  }

  // Round to 4 decimal places
  const finalF = Math.min(1.0, Math.round(totalF * 10000) / 10000);

  let riskLevel: InbreedingEvaluation['risk_level'] = 'SAFE';
  let recommendationAr = 'توافق وراثي ممتاز: لا توجد مؤشرات قرابة قريبة، التلقيح آمن بيولوجياً.';
  let isPermitted = true;

  if (finalF >= 0.125) {
    riskLevel = 'CRITICAL';
    recommendationAr = `خطر وراثي حرج (F = ${(finalF * 100).toFixed(2)}%): تجاوز السقف الحرج (12.5%). محظور تماماً لتجنب ظهور التشوهات الخلقية وهبوط الخصوبة والوزن.`;
    isPermitted = false;
  } else if (finalF >= 0.0625) {
    riskLevel = 'HIGH';
    recommendationAr = `تحذير قرابة مرتفع (F = ${(finalF * 100).toFixed(2)}%): تجاوز السقف الآمن (6.25%). يتطلب موافقة طبيب بيطري ومبرر وراثي مكتوب.`;
    isPermitted = false;
  } else if (finalF >= 0.03125) {
    riskLevel = 'MODERATE';
    recommendationAr = `قرابة متوسطة (F = ${(finalF * 100).toFixed(2)}%): يُفضل اختيار فحل بديل إلا في حال برامج تثبيت الصفات المنتخبة.`;
    isPermitted = true;
  } else if (finalF > 0) {
    riskLevel = 'LOW';
    recommendationAr = `قرابة منخفضة مقبولة (F = ${(finalF * 100).toFixed(2)}%): ضمن الحدود الآمنة للقطعان الإنتاجية.`;
    isPermitted = true;
  }

  return {
    sire_tag_id: sireTag,
    dam_tag_id: damTag,
    inbreeding_coefficient: finalF,
    risk_level: riskLevel,
    common_ancestors: commonAncestorDetails,
    recommendation_ar: recommendationAr,
    is_permitted: isPermitted,
  };
}
