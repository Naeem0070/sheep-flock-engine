export type WaterMeterType = 'WELL_EXTRACTION' | 'BARN_CONSUMPTION' | 'IRRIGATION_FIELD' | 'DESALINATION_RO';
export type CropType = 'ALFALFA_PERENNIAL' | 'RHODES_GRASS' | 'BARLEY_GREEN_FORAGE' | 'CORN_SILAGE';
export type HeatStressCategory = 'NORMAL_COMFORT' | 'ALERT' | 'DANGER' | 'EMERGENCY';

export interface WaterMeter {
  id: string;
  farm_id: string;
  meter_code: string;
  location_name: string;
  meter_type: WaterMeterType;
  barn_id?: string;
  last_reading_m3: number;
  flow_rate_lpm: number;
  tds_salinity_ppm: number;
  is_active: boolean;
}

export interface WaterLog {
  id: string;
  meter_id: string;
  meter_code?: string;
  farm_id: string;
  log_date: string;
  reading_m3: number;
  daily_consumption_m3: number;
  daily_liters_per_head?: number;
  tds_reading_ppm?: number;
  leak_detected: boolean;
}

export interface FieldPlot {
  id: string;
  farm_id: string;
  plot_code: string;
  name: string;
  crop_type: CropType;
  area_hectares: number;
  irrigation_system: string;
  planting_date: string;
  expected_cuttings_per_year: number;
  status: 'ACTIVE' | 'DORMANT' | 'RENOVATION';
}

export interface CuttingEvent {
  id: string;
  farm_id: string;
  plot_id: string;
  plot_code?: string;
  cutting_number: number;
  cutting_date: string;
  baling_date: string;
  bales_count: number;
  avg_bale_weight_kg: number;
  total_yield_tons: number;
  moisture_pct: number;
  crude_protein_pct: number;
  destination_warehouse: string;
  status: 'DRYING_IN_FIELD' | 'BALING' | 'STORED_IN_SHED' | 'CONSUMED';
}

export interface WeatherTHILog {
  id: string;
  farm_id: string;
  recorded_at: string;
  ambient_temp_celsius: number;
  relative_humidity_pct: number;
  calculated_thi: number;
  heat_stress_category: HeatStressCategory;
  cooling_activated: boolean;
}

/**
 * Calculates Temperature-Humidity Index (THI) for sheep
 * THI = (1.8 * T + 32) - (0.55 - 0.0055 * RH) * (1.8 * T - 26)
 */
export function calculateSheepTHI(tempC: number, rhPct: number): {
  thi: number;
  category: HeatStressCategory;
  label_ar: string;
  action_ar: string;
} {
  const thi = Math.round(
    ((1.8 * tempC + 32) - (0.55 - 0.0055 * rhPct) * (1.8 * tempC - 26)) * 10
  ) / 10;

  if (thi >= 84.0) {
    return {
      thi,
      category: 'EMERGENCY',
      label_ar: 'إجهاد حراري طارئ وحرج (خطر نفوق)',
      action_ar: 'تشغيل مراوح التهوئة وضباب التبريد (Foggers) بأقصى طاقة، تقديم ماء بارد مظلل، وإيقاف التغذية بالنهار.',
    };
  } else if (thi >= 79.0) {
    return {
      thi,
      category: 'DANGER',
      label_ar: 'إجهاد حراري خطير',
      action_ar: 'تشغيل مراوح التبريد فوراً، تقديم العليقة ليلاً، ومراقبة سرعة تنفس الأغنام (Panting).',
    };
  } else if (thi >= 72.0) {
    return {
      thi,
      category: 'ALERT',
      label_ar: 'تنبيه إجهاد حراري معتدل',
      action_ar: 'التأكد من توفر مظلات كافية ومصادر مياه نقية غير ساخنة.',
    };
  } else {
    return {
      thi,
      category: 'NORMAL_COMFORT',
      label_ar: 'راحة حرارية طبيعية (Comfort Zone)',
      action_ar: 'الأجواء المناخية مثالية للنمو والاجترار الطبيعي دون حاجة للتبريد الإضافي.',
    };
  }
}
