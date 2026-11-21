export type AnimalSex = 'MALE' | 'FEMALE';
export type AnimalStatus = 'ACTIVE' | 'QUARANTINE' | 'SOLD' | 'DECEASED' | 'CULLED';
export type AnimalHealthStatus = 'HEALTHY' | 'SICK' | 'TREATING' | 'WITHDRAWAL_RESTRICTED';
export type BirthType = 'SINGLE' | 'TWIN' | 'TRIPLET' | 'QUAD';
export type BatchType = 'FATTENING' | 'BREEDING' | 'NURSERY' | 'QUARANTINE' | 'REPLACEMENT';
export type BatchStatus = 'ACTIVE' | 'COMPLETED' | 'ARCHIVED';

export interface Breed {
  id: string;
  code: string;
  name_ar: string;
  name_en?: string;
  origin_country?: string;
  avg_birth_weight?: number;
  avg_weaning_weight?: number;
  avg_mature_weight_ram?: number;
  avg_mature_weight_ewe?: number;
  twinning_rate_pct?: number;
  estrus_cycle_days?: number;
  gestation_days?: number;
  description?: string;
  created_at?: string;
  updated_at?: string;
}

export interface Batch {
  id: string;
  farm_id: string;
  code: string;
  name: string;
  batch_type: BatchType;
  status: BatchStatus;
  pen_id?: string;
  start_date: string;
  target_end_date?: string;
  initial_head_count: number;
  current_head_count: number;
  target_avg_weight?: number;
  notes?: string;
  created_at?: string;
  updated_at?: string;
}

export interface Animal {
  id: string;
  farm_id: string;
  tag_id: string;
  rfid_code?: string;
  name?: string;
  sex: AnimalSex;
  breed_id: string;
  breed?: Breed;
  sire_id?: string;
  sire?: Animal;
  dam_id?: string;
  dam?: Animal;
  birth_date?: string;
  birth_weight_kg?: number;
  current_weight_kg?: number;
  birth_type?: BirthType;
  current_pen_id?: string;
  pen_name?: string;
  batch_id?: string;
  batch_code?: string;
  status: AnimalStatus;
  health_status: AnimalHealthStatus;
  inbreeding_coefficient_f: number;
  is_quarantine: boolean;
  passport_data?: {
    color?: string;
    distinguishing_marks?: string;
    bcs_score?: number;
    last_weighing_date?: string;
    vaccination_status?: string;
    withdrawal_end_date?: string;
  };
  created_at?: string;
  updated_at?: string;
}

export interface PedigreeNode {
  id: string;
  tag_id: string;
  name?: string;
  sex: AnimalSex;
  breed_name?: string;
  birth_date?: string;
  inbreeding_f?: number;
  sire?: PedigreeNode;
  dam?: PedigreeNode;
}

export interface InbreedingEvaluation {
  sire_tag_id: string;
  dam_tag_id: string;
  inbreeding_coefficient: number;
  risk_level: 'SAFE' | 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL';
  common_ancestors: Array<{
    ancestor_id: string;
    ancestor_tag: string;
    generation_path: string;
    individual_contribution: number;
  }>;
  recommendation_ar: string;
  is_permitted: boolean;
}
