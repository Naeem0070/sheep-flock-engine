export type MedicationCategory =
  | 'ANTIBIOTIC'
  | 'ANTHELMINTIC_DEWORMER'
  | 'ANTI_INFLAMMATORY_NSAID'
  | 'VACCINE'
  | 'VITAMIN_MINERAL'
  | 'ECTOPARASITICIDE_DIP';

export type AdministrationRoute = 'IM' | 'SC' | 'IV' | 'ORAL' | 'TOPICAL' | 'INTRAMAMMARY';

export type TicketStatus = 'OPEN' | 'IN_TREATMENT' | 'RESOLVED' | 'ISOLATED_QUARANTINE' | 'EMERGENCY_CULLED';

export interface Medication {
  id: string;
  code: string;
  name_ar: string;
  active_ingredient: string;
  category: MedicationCategory;
  withdrawal_meat_days: number;
  withdrawal_milk_days: number;
  administration_route: AdministrationRoute;
  standard_dosage?: string;
  notes?: string;
}

export interface HealthTicket {
  id: string;
  farm_id: string;
  animal_id: string;
  animal_tag: string;
  animal_name?: string;
  status: TicketStatus;
  symptoms_observed: string;
  clinical_diagnosis?: string;
  temperature_celsius?: number;
  heart_rate_bpm?: number;
  respiratory_rate_bpm?: number;
  isolation_pen_id?: string;
  isolation_pen_code?: string;
  reported_by_name?: string;
  attending_vet_name?: string;
  created_at: string;
  resolution_date?: string;
}

export interface MedicationAdministration {
  id: string;
  farm_id: string;
  animal_id: string;
  animal_tag: string;
  ticket_id?: string;
  medication_id: string;
  medication_name: string;
  dose_administered: string;
  administration_date: string;
  calculated_meat_withdrawal_end: string;
  calculated_milk_withdrawal_end?: string;
  administered_by_name?: string;
  is_active_lockout: boolean;
  days_remaining: number;
  notes?: string;
}

export interface FamachaRecord {
  id: string;
  farm_id: string;
  animal_id: string;
  animal_tag: string;
  examination_date: string;
  famacha_score: 1 | 2 | 3 | 4 | 5;
  mucosa_color_label: string;
  fec_epg_count?: number;
  treatment_action: 'NO_TREATMENT_HEALTHY' | 'TARGETED_SELECTIVE_TREATMENT' | 'EMERGENCY_DEWORM_ISOLATE';
  dewormer_administered?: string;
  examiner_name?: string;
  notes?: string;
}
