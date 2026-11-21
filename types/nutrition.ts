export type FeedType = 'CONCENTRATE' | 'FORAGE_ROUGHAGE' | 'MINERAL_PREMIX' | 'BYPASS_PROTEIN_FAT';

export type TargetRationCategory =
  | 'FATTENING_GROWTH'
  | 'FATTENING_FINISHING'
  | 'FLUSHING_MATING'
  | 'LATE_GESTATION'
  | 'LACTATION_NURSING'
  | 'CREEP_FEED_WEANING';

export type AcidosisRiskLevel = 'LOW_SAFE' | 'MODERATE' | 'HIGH_DANGEROUS';

export interface FeedItem {
  id: string;
  code: string;
  name_ar: string;
  feed_type: FeedType;
  dry_matter_pct: number;
  crude_protein_pct: number;
  metabolizable_energy_mj_kg: number;
  effective_ndf_pct: number;
  current_cost_per_kg: number;
  current_stock_kg: number;
}

export interface RationRecipeItem {
  id: string;
  recipe_id: string;
  feed_item_id: string;
  feed_item?: FeedItem;
  inclusion_pct: number;
  kg_per_ton: number;
}

export interface RationRecipe {
  id: string;
  farm_id: string;
  code: string;
  name: string;
  target_category: TargetRationCategory;
  calculated_cp_pct: number;
  calculated_me_mj_kg: number;
  calculated_endf_pct: number;
  cost_per_ton: number;
  is_active: boolean;
  items?: RationRecipeItem[];
  notes?: string;
}

export interface DailyFeedingOrder {
  id: string;
  farm_id: string;
  pen_id: string;
  pen_code?: string;
  recipe_id: string;
  recipe_name?: string;
  order_date: string;
  head_count: number;
  allocated_kg_per_head: number;
  total_batch_kg: number;
  transition_day: number;
  acidosis_risk_level: AcidosisRiskLevel;
  buffer_added_sodium_bicarbonate_kg: number;
  status: 'PENDING' | 'MIXED' | 'DELIVERED_TO_PEN' | 'COMPLETED';
}

export interface WeighingSession {
  id: string;
  farm_id: string;
  batch_id?: string;
  batch_code?: string;
  pen_id?: string;
  pen_code?: string;
  session_name: string;
  session_date: string;
  total_heads_weighed: number;
  avg_weight_kg: number;
  avg_adg_grams: number;
  status: 'IN_PROGRESS' | 'COMPLETED';
}

export interface WeighingRecord {
  id: string;
  session_id: string;
  farm_id: string;
  animal_id: string;
  animal_tag: string;
  animal_name?: string;
  current_weight_kg: number;
  previous_weight_kg?: number;
  days_elapsed: number;
  adg_grams_per_day?: number;
  calculated_fcr?: number;
  is_economic_sale_point: boolean;
}
