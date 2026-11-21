export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      farms: {
        Row: {
          id: string;
          name: string;
          code: string;
          commercial_reg_no: string | null;
          vat_number: string | null;
          location_name: string | null;
          latitude: number | null;
          longitude: number | null;
          total_area_hectares: number;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['farms']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['farms']['Insert']>;
      };
      barns: {
        Row: {
          id: string;
          farm_id: string;
          name: string;
          barn_code: string;
          barn_type: 'BREEDING' | 'MATERNITY' | 'FATTENING' | 'QUARANTINE';
          area_sqm: number;
          max_capacity_heads: number;
          has_cooling_fans: boolean;
          has_foggers: boolean;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['barns']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['barns']['Insert']>;
      };
      pens: {
        Row: {
          id: string;
          barn_id: string;
          pen_code: string;
          target_category: string;
          area_sqm: number;
          capacity_heads: number;
          current_occupancy: number;
          is_quarantine: boolean;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['pens']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['pens']['Insert']>;
      };
      roles: {
        Row: {
          id: string;
          role_code: string;
          title_ar: string;
          description: string | null;
          permissions_json: Json;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['roles']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['roles']['Insert']>;
      };
      user_profiles: {
        Row: {
          id: string;
          farm_id: string | null;
          role_id: string | null;
          full_name: string;
          phone_number: string | null;
          quick_pin_hash: string | null;
          job_title: string | null;
          is_active: boolean;
          last_login_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['user_profiles']['Row'], 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['user_profiles']['Insert']>;
      };
      audit_trail_logs: {
        Row: {
          id: number;
          timestamp_utc: string;
          user_id: string | null;
          farm_id: string | null;
          entity_name: string;
          record_id: string;
          action_type: string;
          previous_record_hash: string;
          current_record_hash: string;
          changes_json: Json;
        };
        Insert: Omit<Database['public']['Tables']['audit_trail_logs']['Row'], 'id' | 'timestamp_utc'>;
        Update: Partial<Database['public']['Tables']['audit_trail_logs']['Insert']>;
      };
    };
  };
}
