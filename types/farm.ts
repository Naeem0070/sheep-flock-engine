import { Database } from './database';

export type Farm = Database['public']['Tables']['farms']['Row'];
export type Barn = Database['public']['Tables']['barns']['Row'];
export type Pen = Database['public']['Tables']['pens']['Row'];
export type Role = Database['public']['Tables']['roles']['Row'];
export type UserProfile = Database['public']['Tables']['user_profiles']['Row'];
export type AuditLog = Database['public']['Tables']['audit_trail_logs']['Row'];

export interface BarnWithPens extends Barn {
  pens: Pen[];
  total_occupancy: number;
  occupancy_rate: number;
}

export interface FarmSummary {
  farm: Farm;
  barn_count: number;
  pen_count: number;
  total_capacity: number;
  total_occupancy: number;
  occupancy_rate: number;
}
