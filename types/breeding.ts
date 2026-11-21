export type MatingType = 'NATURAL_CONTROLLED' | 'NATURAL_PASTURE' | 'AI_ARTIFICIAL_INSEMINATION';
export type BreedingCycleSystem = 'ANNUAL_365_DAY' | 'ACCELERATED_8_MONTH' | 'ACCELERATED_7_MONTH';
export type SyncProtocol = 'NATURAL_CYCLING' | 'CIDR_SPONGE_HORMONAL' | 'PGF2A_DOUBLE_INJECTION' | 'RAM_EFFECT_TEASER';
export type MatingGroupStatus = 'PLANNED' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED';

export type BSEClassification = 'SATISFACTORY' | 'QUESTIONABLE_RETEST' | 'UNSATISFACTORY_CULLED';

export interface MatingGroup {
  id: string;
  farm_id: string;
  code: string;
  name: string;
  ram_id: string;
  ram_tag?: string;
  ram_name?: string;
  pen_id?: string;
  pen_code?: string;
  mating_type: MatingType;
  cycle_system: BreedingCycleSystem;
  sync_protocol: SyncProtocol;
  start_date: string;
  expected_end_date: string;
  target_lambing_start?: string;
  target_lambing_end?: string;
  status: MatingGroupStatus;
  ewe_count?: number;
  conceived_count?: number;
  notes?: string;
  created_at?: string;
  updated_at?: string;
}

export interface MatingGroupEwe {
  id: string;
  mating_group_id: string;
  ewe_id: string;
  ewe_tag: string;
  ewe_name?: string;
  joined_date: string;
  estrus_detected_date?: string;
  is_conceived?: boolean;
  notes?: string;
}

export interface RamBSETest {
  id: string;
  farm_id: string;
  ram_id: string;
  ram_tag: string;
  ram_name?: string;
  test_date: string;
  evaluator_name?: string;
  age_months?: number;
  body_weight_kg?: number;
  bcs_score?: number;
  scrotal_circumference_cm: number;
  testicular_tone: 'FIRM_ELASTIC' | 'SOFT_FLACCID' | 'HARD_INDURATED';
  epididymis_abnormality: boolean;
  penis_prepuce_lesions: boolean;
  feet_legs_soundness: 'EXCELLENT' | 'ACCEPTABLE' | 'LAME_POOR';
  motility_progressive_pct: number;
  morphology_normal_pct: number;
  concentration_grade: 'VERY_HIGH' | 'HIGH' | 'MEDIUM' | 'POOR';
  libido_score: 'EXCELLENT' | 'SATISFACTORY' | 'POOR';
  mounting_dexterity: boolean;
  bse_classification: BSEClassification;
  retest_date?: string;
  notes?: string;
  created_at?: string;
}
