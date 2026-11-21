export type EmployeeJobTitle =
  | 'FARM_MANAGER'
  | 'VETERINARIAN'
  | 'NUTRITIONIST'
  | 'FEEDLOT_SUPERVISOR'
  | 'HERDSMAN_SHEPHERD'
  | 'AGRONOMY_OPERATOR'
  | 'EQUIPMENT_MECHANIC'
  | 'SECURITY_GATE';

export type MachineType =
  | 'TRACTOR'
  | 'FEED_MIXER_WAGON'
  | 'BALER_HAY'
  | 'WATER_TANKER_TRUCK'
  | 'FRONT_LOADER_BOBCAT'
  | 'BACKUP_GENERATOR';

export interface Employee {
  id: string;
  farm_id: string;
  code: string;
  full_name: string;
  job_title: EmployeeJobTitle;
  nationality: string;
  iqama_national_id: string;
  iqama_expiry_date: string;
  health_card_expiry_date?: string;
  phone?: string;
  monthly_salary_sar: number;
  is_active: boolean;
  days_until_iqama_expiry: number;
  days_until_health_card_expiry?: number;
}

export interface MachineryAsset {
  id: string;
  farm_id: string;
  code: string;
  name_ar: string;
  machine_type: MachineType;
  brand_model?: string;
  operating_hours: number;
  maintenance_interval_hours: number;
  last_maintenance_hours: number;
  status: 'OPERATIONAL' | 'UNDER_MAINTENANCE' | 'DECOMMISSIONED';
  hours_until_next_service: number;
}

export interface BiosecurityVisitorLog {
  id: string;
  farm_id: string;
  visit_timestamp: string;
  visitor_name: string;
  visitor_company?: string;
  phone?: string;
  vehicle_plate?: string;
  visit_purpose: string;
  tire_bath_disinfection: boolean;
  protective_boot_covers: boolean;
  notes?: string;
}
