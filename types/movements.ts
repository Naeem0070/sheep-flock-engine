export type MovementReason =
  | 'WEANING'
  | 'BREEDING_GROUP'
  | 'FATTENING_SORT'
  | 'QUARANTINE_ISOLATION'
  | 'SICK_TREATMENT'
  | 'ROUTINE_TRANSFER'
  | 'MATERNITY_ENTRY'
  | 'RETURN_TO_FLOCK';

export type PhysiologicalStage =
  | 'MAINTENANCE'
  | 'FLUSHING'
  | 'EARLY_GESTATION'
  | 'LATE_GESTATION'
  | 'LACTATION'
  | 'RAM_PRE_MATING'
  | 'GROWING_FATTENING';

export interface AnimalMovement {
  id: string;
  farm_id: string;
  animal_id: string;
  animal_tag?: string;
  animal_name?: string;
  from_pen_id?: string;
  from_pen_code?: string;
  to_pen_id: string;
  to_pen_code?: string;
  reason: MovementReason;
  moved_by_user_id?: string;
  moved_by_name?: string;
  movement_date: string;
  notes?: string;
  created_at?: string;
}

export interface BCSRecord {
  id: string;
  farm_id: string;
  animal_id: string;
  animal_tag?: string;
  score: number; // 1.0 to 5.0 in steps of 0.25 or 0.5
  evaluation_date: string;
  evaluator_user_id?: string;
  evaluator_name?: string;
  physiological_stage: PhysiologicalStage;
  feed_adjustment_recommendation?: string;
  notes?: string;
  created_at?: string;
  updated_at?: string;
}

export interface BCSGuideline {
  score: number;
  label_ar: string;
  label_en: string;
  description_ar: string;
  spine_feel: string;
  loin_muscle: string;
  fat_cover: string;
  risk_level: 'DANGER_LOW' | 'WARNING_LOW' | 'OPTIMAL' | 'WARNING_HIGH' | 'DANGER_HIGH';
}
