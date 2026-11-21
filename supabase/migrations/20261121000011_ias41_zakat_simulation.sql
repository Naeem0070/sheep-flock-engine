-- ============================================================================
-- Sprint 17 - 20 Migration: IAS 41 Valuation, Islamic Zakat & 3-Year Simulation
-- ============================================================================

-- Ensure update trigger function exists (Self-contained & Idempotent)
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 1. تقييم الأصول البيولوجية وفق المعيار المحاسبي الدولي (IAS 41 Agriculture)
CREATE TABLE IF NOT EXISTS public.biological_asset_valuations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    farm_id UUID NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
    valuation_date DATE NOT NULL DEFAULT CURRENT_DATE,
    asset_category VARCHAR(50) NOT NULL CHECK (asset_category IN (
        'BREEDING_EWES',        -- أمهات التكاثر
        'BREEDING_RAMS',        -- فحول التلقيح المنتخبة
        'FATTENING_LAMBS',      -- خراف التسمين الجاهزة للتسويق
        'NURSING_WEANERS'       -- مواليد وفطام نامي
    )),
    head_count INT NOT NULL CHECK (head_count >= 0),
    total_biomass_kg NUMERIC(10,2) NOT NULL,
    active_market_price_per_kg NUMERIC(6,2) NOT NULL,
    estimated_point_of_sale_costs NUMERIC(8,2) NOT NULL DEFAULT 0.00, -- تكاليف النقل والعمولة
    net_fair_value_sar NUMERIC(12,2) NOT NULL, -- القيمة العادلة مخصوماً منها تكاليف النقل
    carrying_amount_prior_sar NUMERIC(12,2) NOT NULL DEFAULT 0.00,
    fair_value_gain_loss_sar NUMERIC(12,2) NOT NULL DEFAULT 0.00,
    certified_auditor_name VARCHAR(100),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 2. محرك زكاة الأنعام الشرعي ومحاضر الإخراج (Livestock Zakat Records)
CREATE TABLE IF NOT EXISTS public.zakat_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    farm_id UUID NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
    hijri_year INT NOT NULL DEFAULT 1448,
    hawl_completion_date DATE NOT NULL,
    total_flock_count INT NOT NULL,
    saimah_count INT NOT NULL, -- عدد الأغنام السائمة التي ترعى أكثر الحول
    is_nisab_reached BOOLEAN NOT NULL DEFAULT TRUE, -- النصاب = 40 رأس
    obligatory_zakat_ewes INT NOT NULL DEFAULT 0, -- عدد الشياه الواجبة شرعاً
    cash_valuation_per_ewe_sar NUMERIC(8,2) DEFAULT 1200.00,
    total_zakat_due_sar NUMERIC(10,2) NOT NULL,
    fulfillment_method VARCHAR(30) DEFAULT 'IN_KIND_LIVESTOCK' CHECK (fulfillment_method IN ('IN_KIND_LIVESTOCK', 'CASH_EQUIVALENT', 'COMBINED')),
    distributor_charity_name VARCHAR(150),
    official_fatwa_reference TEXT,
    status VARCHAR(30) DEFAULT 'PAID_FULFILLED' CHECK (status IN ('CALCULATED', 'PAID_FULFILLED', 'DISBURSED')),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 3. محرك المحاكاة التنبؤية لـ 3 سنوات (Multi-Year Simulation Runs)
CREATE TABLE IF NOT EXISTS public.simulation_runs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    farm_id UUID NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
    run_timestamp TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    horizon_days INT NOT NULL CHECK (horizon_days IN (360, 720, 1080)),
    scenario_name VARCHAR(150) NOT NULL,
    starting_ewe_count INT NOT NULL,
    starting_ram_count INT NOT NULL,
    end_total_flock_projected INT NOT NULL,
    total_lambs_born_projected INT NOT NULL,
    total_meat_sold_kg_projected NUMERIC(10,2) NOT NULL,
    total_gross_revenue_sar NUMERIC(12,2) NOT NULL,
    total_feed_expenses_sar NUMERIC(12,2) NOT NULL,
    total_vet_labor_expenses_sar NUMERIC(12,2) NOT NULL,
    net_operating_profit_sar NUMERIC(12,2) NOT NULL,
    projected_roi_pct NUMERIC(6,2) NOT NULL,
    sensitivity_config JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 4. جلسات المطابقة الجردية الصفرية الشاملة (Physical Inventory Audit)
CREATE TABLE IF NOT EXISTS public.inventory_audit_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    farm_id UUID NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
    audit_date DATE NOT NULL DEFAULT CURRENT_DATE,
    session_title VARCHAR(150) NOT NULL,
    book_flock_count INT NOT NULL,
    physical_rfid_scan_count INT NOT NULL,
    discrepancy_heads INT NOT NULL DEFAULT 0,
    variance_percentage NUMERIC(5,2) NOT NULL DEFAULT 0.00,
    reconciliation_status VARCHAR(30) DEFAULT 'RECONCILED_ZERO_VARIANCE' CHECK (reconciliation_status IN (
        'RECONCILED_ZERO_VARIANCE',
        'VARIANCE_RESOLVED',
        'UNDER_INVESTIGATION'
    )),
    lead_auditor_name VARCHAR(100),
    signoff_notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_ias41_farm_date ON public.biological_asset_valuations(farm_id, valuation_date DESC);
CREATE INDEX IF NOT EXISTS idx_zakat_farm_year ON public.zakat_records(farm_id, hijri_year DESC);
CREATE INDEX IF NOT EXISTS idx_simulation_farm ON public.simulation_runs(farm_id, run_timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_audit_sessions_farm ON public.inventory_audit_sessions(farm_id, audit_date DESC);

-- Enable RLS
ALTER TABLE public.biological_asset_valuations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.zakat_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.simulation_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory_audit_sessions ENABLE ROW LEVEL SECURITY;

-- RLS Policies
DROP POLICY IF EXISTS ias41_isolation ON public.biological_asset_valuations;
CREATE POLICY ias41_isolation ON public.biological_asset_valuations
    FOR ALL TO authenticated
    USING (farm_id IN (SELECT farm_id FROM public.user_profiles WHERE id = auth.uid()))
    WITH CHECK (farm_id IN (SELECT farm_id FROM public.user_profiles WHERE id = auth.uid()));

DROP POLICY IF EXISTS zakat_isolation ON public.zakat_records;
CREATE POLICY zakat_isolation ON public.zakat_records
    FOR ALL TO authenticated
    USING (farm_id IN (SELECT farm_id FROM public.user_profiles WHERE id = auth.uid()))
    WITH CHECK (farm_id IN (SELECT farm_id FROM public.user_profiles WHERE id = auth.uid()));

DROP POLICY IF EXISTS simulation_isolation ON public.simulation_runs;
CREATE POLICY simulation_isolation ON public.simulation_runs
    FOR ALL TO authenticated
    USING (farm_id IN (SELECT farm_id FROM public.user_profiles WHERE id = auth.uid()))
    WITH CHECK (farm_id IN (SELECT farm_id FROM public.user_profiles WHERE id = auth.uid()));

DROP POLICY IF EXISTS inventory_audit_isolation ON public.inventory_audit_sessions;
CREATE POLICY inventory_audit_isolation ON public.inventory_audit_sessions
    FOR ALL TO authenticated
    USING (farm_id IN (SELECT farm_id FROM public.user_profiles WHERE id = auth.uid()))
    WITH CHECK (farm_id IN (SELECT farm_id FROM public.user_profiles WHERE id = auth.uid()));
