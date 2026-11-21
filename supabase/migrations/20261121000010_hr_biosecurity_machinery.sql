-- ============================================================================
-- Sprint 16 Migration: Human Resources, Biosecurity Logs & Machinery Assets
-- ============================================================================

-- Ensure update trigger function exists (Self-contained & Idempotent)
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 1. الموظفون والرعاة والكوادر البيطرية (Employees)
CREATE TABLE IF NOT EXISTS public.employees (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    farm_id UUID NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
    code VARCHAR(50) NOT NULL,
    full_name VARCHAR(150) NOT NULL,
    job_title VARCHAR(50) NOT NULL CHECK (job_title IN (
        'FARM_MANAGER',
        'VETERINARIAN',
        'NUTRITIONIST',
        'FEEDLOT_SUPERVISOR',
        'HERDSMAN_SHEPHERD',
        'AGRONOMY_OPERATOR',
        'EQUIPMENT_MECHANIC',
        'SECURITY_GATE'
    )),
    nationality VARCHAR(50) DEFAULT 'SA',
    iqama_national_id VARCHAR(30) NOT NULL,
    iqama_expiry_date DATE NOT NULL,
    health_card_expiry_date DATE, -- كرت بلدي / سلامة الأغذية
    phone VARCHAR(30),
    monthly_salary_sar NUMERIC(8,2) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE NOT NULL,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    CONSTRAINT uq_farm_employee_code UNIQUE (farm_id, code)
);

-- 2. الآلات والمعدات الزراعية ومقطورات الخلط (Machinery Assets)
CREATE TABLE IF NOT EXISTS public.machinery_assets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    farm_id UUID NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
    code VARCHAR(50) NOT NULL,
    name_ar VARCHAR(100) NOT NULL,
    machine_type VARCHAR(50) NOT NULL CHECK (machine_type IN (
        'TRACTOR',                -- جرار زراعي
        'FEED_MIXER_WAGON',       -- مقطورة خلط وتوزيع الأعلاف TMR
        'BALER_HAY',              -- حاصدة ومكابس الدريس
        'WATER_TANKER_TRUCK',     -- شاحنة صهريج مياه
        'FRONT_LOADER_BOBCAT',    -- جرافة تنظيف الحظائر والسباخ
        'BACKUP_GENERATOR'        -- مولد كهرباء احتياطي
    )),
    brand_model VARCHAR(100),
    operating_hours NUMERIC(8,1) DEFAULT 0.0,
    maintenance_interval_hours INT DEFAULT 250, -- تزييت وصيانة كل 250 ساعة
    last_maintenance_hours NUMERIC(8,1) DEFAULT 0.0,
    status VARCHAR(30) DEFAULT 'OPERATIONAL' CHECK (status IN ('OPERATIONAL', 'UNDER_MAINTENANCE', 'DECOMMISSIONED')),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    CONSTRAINT uq_farm_machine_code UNIQUE (farm_id, code)
);

-- 3. سجل صيانة الآلات وتكاليف الإصلاح (Machinery Maintenance Logs)
CREATE TABLE IF NOT EXISTS public.machinery_maintenance_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    machinery_id UUID NOT NULL REFERENCES public.machinery_assets(id) ON DELETE CASCADE,
    farm_id UUID NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
    service_date DATE NOT NULL DEFAULT CURRENT_DATE,
    service_type VARCHAR(50) NOT NULL CHECK (service_type IN ('OIL_FILTER_CHANGE', 'HYDRAULIC_REPAIR', 'TIRE_REPLACEMENT', 'AUGER_WELDING', 'ROUTINE_CHECK')),
    cost_sar NUMERIC(8,2) NOT NULL DEFAULT 0.00,
    operating_hours_at_service NUMERIC(8,1) NOT NULL,
    technician_name VARCHAR(100),
    invoice_ref VARCHAR(50),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 4. سجل الأمان الحيوي وتعقيم المركبات والزوار (Biosecurity Visitor Logs)
CREATE TABLE IF NOT EXISTS public.biosecurity_visitor_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    farm_id UUID NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
    visit_timestamp TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    visitor_name VARCHAR(150) NOT NULL,
    visitor_company VARCHAR(100),
    phone VARCHAR(30),
    vehicle_plate VARCHAR(30),
    visit_purpose VARCHAR(50) NOT NULL CHECK (visit_purpose IN (
        'FEED_DELIVERY',
        'VET_MINISTRY_INSPECTION',
        'COMMERCIAL_BUYER',
        'EQUIPMENT_SERVICE',
        'GENERAL_VISITOR'
    )),
    tire_bath_disinfection BOOLEAN DEFAULT TRUE NOT NULL, -- مغطس تعقيم الإطارات عند البوابة
    protective_boot_covers BOOLEAN DEFAULT TRUE NOT NULL,  -- واقي الأحذية القابل للتلف
    visited_barn_id UUID REFERENCES public.barns(id) ON DELETE SET NULL,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_employees_farm ON public.employees(farm_id);
CREATE INDEX IF NOT EXISTS idx_employees_expiry ON public.employees(iqama_expiry_date, health_card_expiry_date);
CREATE INDEX IF NOT EXISTS idx_machinery_farm ON public.machinery_assets(farm_id, status);
CREATE INDEX IF NOT EXISTS idx_biosecurity_farm ON public.biosecurity_visitor_logs(farm_id, visit_timestamp DESC);

-- Triggers for updated_at
DROP TRIGGER IF EXISTS trg_employees_updated_at ON public.employees;
CREATE TRIGGER trg_employees_updated_at BEFORE UPDATE ON public.employees
FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_machinery_updated_at ON public.machinery_assets;
CREATE TRIGGER trg_machinery_updated_at BEFORE UPDATE ON public.machinery_assets
FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Enable RLS
ALTER TABLE public.employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.machinery_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.machinery_maintenance_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.biosecurity_visitor_logs ENABLE ROW LEVEL SECURITY;

-- RLS Policies
DROP POLICY IF EXISTS employees_isolation ON public.employees;
CREATE POLICY employees_isolation ON public.employees
    FOR ALL TO authenticated
    USING (farm_id IN (SELECT farm_id FROM public.user_profiles WHERE id = auth.uid()))
    WITH CHECK (farm_id IN (SELECT farm_id FROM public.user_profiles WHERE id = auth.uid()));

DROP POLICY IF EXISTS machinery_isolation ON public.machinery_assets;
CREATE POLICY machinery_isolation ON public.machinery_assets
    FOR ALL TO authenticated
    USING (farm_id IN (SELECT farm_id FROM public.user_profiles WHERE id = auth.uid()))
    WITH CHECK (farm_id IN (SELECT farm_id FROM public.user_profiles WHERE id = auth.uid()));

DROP POLICY IF EXISTS biosecurity_isolation ON public.biosecurity_visitor_logs;
CREATE POLICY biosecurity_isolation ON public.biosecurity_visitor_logs
    FOR ALL TO authenticated
    USING (farm_id IN (SELECT farm_id FROM public.user_profiles WHERE id = auth.uid()))
    WITH CHECK (farm_id IN (SELECT farm_id FROM public.user_profiles WHERE id = auth.uid()));
