export type ScanResult = 'PREGNANT_SINGLE' | 'PREGNANT_TWINS' | 'PREGNANT_TRIPLETS' | 'BARREN_OPEN';
export type DeliveryType = 'NATURAL' | 'ASSISTED_DYSTOCIA' | 'CAESAREAN';
export type ColostrumStatus = 'AVAILABLE' | 'RESERVED' | 'CONSUMED' | 'DISCARDED_EXPIRED';

export interface UltrasoundScan {
  id: string;
  farm_id: string;
  mating_group_id?: string;
  ewe_id: string;
  ewe_tag: string;
  ewe_name?: string;
  scan_date: string;
  scan_operator?: string;
  scan_result: ScanResult;
  fetus_count: number;
  gestation_days_estimated?: number;
  expected_lambing_date?: string;
  notes?: string;
}

export interface LambingEvent {
  id: string;
  farm_id: string;
  ewe_id: string;
  ewe_tag: string;
  ewe_name?: string;
  pen_id?: string;
  pen_code?: string;
  event_timestamp: string;
  delivery_type: DeliveryType;
  born_alive_count: number;
  born_dead_count: number;
  colostrum_brix_pct?: number;
  colostrum_volume_ml?: number;
  colostrum_banked_ml?: number;
  attending_herdsman?: string;
  notes?: string;
}

export interface ColostrumBottle {
  id: string;
  farm_id: string;
  donor_ewe_id?: string;
  donor_ewe_tag?: string;
  bottle_code: string;
  collection_date: string;
  expiry_date: string;
  volume_ml: number;
  brix_pct: number;
  quality_grade: 'EXCELLENT_IGG' | 'GOOD' | 'MODERATE' | 'POOR_REJECT';
  freezer_unit: string;
  status: ColostrumStatus;
  consumer_lamb_tag?: string;
  consumed_date?: string;
  notes?: string;
}

export function evaluateColostrumBrix(brixPct: number): {
  grade: ColostrumBottle['quality_grade'];
  label_ar: string;
  approx_igg_mg_ml: number;
  recommendation_ar: string;
} {
  if (brixPct >= 26.0) {
    return {
      grade: 'EXCELLENT_IGG',
      label_ar: 'لبأ فائق الجودة (ذهب سائل)',
      approx_igg_mg_ml: Math.round(brixPct * 3.8),
      recommendation_ar: 'مناسب جداً للتجميد في بنك اللبأ لحالات التوائم والحملان اليتيمة.',
    };
  } else if (brixPct >= 22.0) {
    return {
      grade: 'GOOD',
      label_ar: 'لبأ جيد جداً ومطابق للمواصفات',
      approx_igg_mg_ml: Math.round(brixPct * 3.4),
      recommendation_ar: 'كافٍ لمنح المناعة السلبية الكاملة للمولود في الساعات الست الأولى.',
    };
  } else if (brixPct >= 18.0) {
    return {
      grade: 'MODERATE',
      label_ar: 'لبأ متوسط الجودة',
      approx_igg_mg_ml: Math.round(brixPct * 2.8),
      recommendation_ar: 'يُفضل دعمه بحصة إضافية من بنك اللبأ المجمد عالي الجودة.',
    };
  } else {
    return {
      grade: 'POOR_REJECT',
      label_ar: 'لبأ رديء / منخفض الأجسام المضادة (خطر نفوق)',
      approx_igg_mg_ml: Math.round(brixPct * 2.1),
      recommendation_ar: 'غير كافٍ للمناعة السلبية؛ يجب إرضاع المولود فوراً من مخزون بنك اللبأ (50 مل/كغ وزن).',
    };
  }
}
