export interface IAS41Valuation {
  id: string;
  farm_id: string;
  valuation_date: string;
  asset_category: 'BREEDING_EWES' | 'BREEDING_RAMS' | 'FATTENING_LAMBS' | 'NURSING_WEANERS';
  head_count: number;
  total_biomass_kg: number;
  active_market_price_per_kg: number;
  estimated_point_of_sale_costs: number;
  net_fair_value_sar: number;
  carrying_amount_prior_sar: number;
  fair_value_gain_loss_sar: number;
  certified_auditor_name?: string;
}

export interface ZakatEvaluation {
  hijri_year: number;
  total_flock: number;
  saimah_flock: number; // السائمة
  is_nisab_reached: boolean;
  obligatory_ewes_due: number;
  waqas_heads: number; // وقاص الأغنام (العدد المعفى بين الأنصبة)
  cash_equivalent_per_ewe_sar: number;
  total_zakat_due_sar: number;
  sharia_ruling_ar: string;
}

export interface SimulationProjection {
  horizon_days: 360 | 720 | 1080;
  scenario_name: string;
  starting_ewes: number;
  starting_rams: number;
  projected_end_ewes: number;
  projected_end_rams: number;
  projected_end_fattening: number;
  total_flock_end: number;
  total_lambs_born: number;
  total_meat_sold_kg: number;
  gross_revenue_sar: number;
  feed_expenses_sar: number;
  vet_labor_expenses_sar: number;
  total_expenses_sar: number;
  net_profit_sar: number;
  roi_percentage: number;
  break_even_price_per_kg: number;
}
