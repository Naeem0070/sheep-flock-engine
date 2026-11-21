-- ============================================================================
-- Sprint 5 Migration: Mating Groups, Accelerated Breeding, and Ram BSE Tests
-- ============================================================================

-- Ensure update trigger function exists (Self-contained & Idempotent)
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 1. مجموعات ومواسم التلقيح (Mating Groups)
CREATE TABLE IF NOT EXISTS public.mating_groups (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    farm_id UUID NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
    code VARCHAR(50) NOT NULL,
    name VARCHAR(150) NOT NULL,
    ram_id UUID NOT NULL REFERENCES public.animals(id) ON DELETE RESTRICT,
    pen_id UUID REFERENCES public.pens(id) ON DELETE SET NULL,
    mating_type VARCHAR(50) NOT NULL DEFAULT 'NATURAL_CONTROLLED' CHECK (mating_type IN (
        'NATURAL_CONTROLLED',
        'NATURAL_PASTURE',
        'AI_ARTIFICIAL_INSEMINATION'
    )),
    cycle_system VARCHAR(50) NOT NULL DEFAULT 'ACCELERATED_8_MONTH' CHECK (cycle_system IN (
        'ANNUAL_365_DAY',
        'ACCELERATED_8_MONTH',
        'ACCELERATED_7_MONTH'
    )),
    sync_protocol VARCHAR(50) NOT NULL DEFAULT 'NATURAL_CYCLING' CHECK (sync_protocol IN (
        'NATURAL_CYCLING',
        'CIDR_SPONGE_HORMONAL',
        'PGF2A_DOUBLE_INJECTION',
        'RAM_EFFECT_TEASER'
    )),
    start_date DATE NOT NULL DEFAULT CURRENT_DATE,
    expected_end_date DATE NOT NULL,
    target_lambing_start DATE,
    target_lambing_end DATE,
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('PLANNED', 'ACTIVE', 'COMPLETED', 'CANCELLED')),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    CONSTRAINT uq_farm_mating_group_code UNIQUE (farm_id, code)
);

-- 2. إناث مجموعة التلقيح (Mating Group Ewes)
CREATE TABLE IF NOT EXISTS public.mating_group_ewes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    mating_group_id UUID NOT NULL REFERENCES public.mating_groups(id) ON DELETE CASCADE,
    ewe_id UUID NOT NULL REFERENCES public.animals(id) ON DELETE CASCADE,
    joined_date DATE NOT NULL DEFAULT CURRENT_DATE,
    estrus_detected_date DATE,
    is_conceived BOOLEAN DEFAULT NULL, -- Updated after ultrasound scan
    conception_scan_id UUID,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    CONSTRAINT uq_group_ewe UNIQUE (mating_group_id, ewe_id)
);

-- 3. فحص كفاءة وخصوبة الفحول (Ram Breeding Soundness Examination - BSE)
CREATE TABLE IF NOT EXISTS public.ram_bse_tests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    farm_id UUID NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
    ram_id UUID NOT NULL REFERENCES public.animals(id) ON DELETE CASCADE,
    test_date DATE NOT NULL DEFAULT CURRENT_DATE,
    evaluator_user_id UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    evaluator_name VARCHAR(100),
    age_months INT,
    body_weight_kg NUMERIC(6,2),
    bcs_score NUMERIC(3,2),
    
    -- فحص الأعضاء التناسلية الموضعي
    scrotal_circumference_cm NUMERIC(4,1) NOT NULL, -- Benchmark >= 32-34cm for mature rams
    testicular_tone VARCHAR(30) NOT NULL DEFAULT 'FIRM_ELASTIC' CHECK (testicular_tone IN ('FIRM_ELASTIC', 'SOFT_FLACCID', 'HARD_INDURATED')),
    epididymis_abnormality BOOLEAN DEFAULT FALSE,
    penis_prepuce_lesions BOOLEAN DEFAULT FALSE,
    feet_legs_soundness VARCHAR(30) DEFAULT 'EXCELLENT' CHECK (feet_legs_soundness IN ('EXCELLENT', 'ACCEPTABLE', 'LAME_POOR')),
    
    -- فحص السائل المنوي (Semen Evaluation)
    motility_progressive_pct NUMERIC(4,1) NOT NULL, -- >= 70% passing
    morphology_normal_pct NUMERIC(4,1) NOT NULL,  -- >= 80% passing
    concentration_grade VARCHAR(20) DEFAULT 'VERY_HIGH' CHECK (concentration_grade IN ('VERY_HIGH', 'HIGH', 'MEDIUM', 'POOR')),
    
    -- الرغبة الجنسية والوثب (Libido & Mating Dexterity)
    libido_score VARCHAR(20) DEFAULT 'EXCELLENT' CHECK (libido_score IN ('EXCELLENT', 'SATISFACTORY', 'POOR')),
    mounting_dexterity BOOLEAN DEFAULT TRUE,
    
    -- القرار والتقييم النهائي
    bse_classification VARCHAR(30) NOT NULL CHECK (bse_classification IN (
        'SATISFACTORY',              -- معتمد للتلقيح
        'QUESTIONABLE_RETEST',       -- مشكوك به (إعادة فحص بعد 30 يوم)
        'UNSATISFACTORY_CULLED'      -- غير مؤهل ويُوصى باستبعاده
    )),
    retest_date DATE,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Performance Indexes
CREATE INDEX IF NOT EXISTS idx_mating_groups_farm ON public.mating_groups(farm_id, status);
CREATE INDEX IF NOT EXISTS idx_mating_groups_ram ON public.mating_groups(ram_id);
CREATE INDEX IF NOT EXISTS idx_mating_ewes_group ON public.mating_group_ewes(mating_group_id);
CREATE INDEX IF NOT EXISTS idx_mating_ewes_ewe ON public.mating_group_ewes(ewe_id);
CREATE INDEX IF NOT EXISTS idx_ram_bse_ram ON public.ram_bse_tests(ram_id, test_date DESC);
CREATE INDEX IF NOT EXISTS idx_ram_bse_farm ON public.ram_bse_tests(farm_id);

-- Triggers for updated_at
DROP TRIGGER IF EXISTS trg_mating_groups_updated_at ON public.mating_groups;
CREATE TRIGGER trg_mating_groups_updated_at BEFORE UPDATE ON public.mating_groups
FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Enable RLS
ALTER TABLE public.mating_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mating_group_ewes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ram_bse_tests ENABLE ROW LEVEL SECURITY;

-- RLS Policies
DROP POLICY IF EXISTS mating_groups_isolation ON public.mating_groups;
CREATE POLICY mating_groups_isolation ON public.mating_groups
    FOR ALL TO authenticated
    USING (farm_id IN (SELECT farm_id FROM public.user_profiles WHERE id = auth.uid()))
    WITH CHECK (farm_id IN (SELECT farm_id FROM public.user_profiles WHERE id = auth.uid()));

DROP POLICY IF EXISTS mating_ewes_isolation ON public.mating_group_ewes;
CREATE POLICY mating_ewes_isolation ON public.mating_group_ewes
    FOR ALL TO authenticated
    USING (mating_group_id IN (
        SELECT mg.id FROM public.mating_groups mg
        JOIN public.user_profiles p ON p.farm_id = mg.farm_id
        WHERE p.id = auth.uid()
    ));

DROP POLICY IF EXISTS ram_bse_isolation ON public.ram_bse_tests;
CREATE POLICY ram_bse_isolation ON public.ram_bse_tests
    FOR ALL TO authenticated
    USING (farm_id IN (SELECT farm_id FROM public.user_profiles WHERE id = auth.uid()))
    WITH CHECK (farm_id IN (SELECT farm_id FROM public.user_profiles WHERE id = auth.uid()));
