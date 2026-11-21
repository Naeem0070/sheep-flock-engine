-- ============================================================================
-- Sprint 2 Migration: Livestock, Breeds, Batches, and Pedigree System
-- ============================================================================

-- Ensure update trigger function exists (Self-contained & Idempotent)
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 1. سلالات الأغنام (Breeds)
CREATE TABLE IF NOT EXISTS public.breeds (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(50) NOT NULL UNIQUE,
    name_ar VARCHAR(100) NOT NULL,
    name_en VARCHAR(100),
    origin_country VARCHAR(100) DEFAULT 'SA',
    avg_birth_weight NUMERIC(5,2) DEFAULT 3.80,
    avg_weaning_weight NUMERIC(5,2) DEFAULT 22.00,
    avg_mature_weight_ram NUMERIC(5,2) DEFAULT 80.00,
    avg_mature_weight_ewe NUMERIC(5,2) DEFAULT 55.00,
    twinning_rate_pct NUMERIC(5,2) DEFAULT 15.00,
    estrus_cycle_days INTEGER DEFAULT 17,
    gestation_days INTEGER DEFAULT 150,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. دفعات وأفواج التسمين والإنتاج (Batches)
CREATE TABLE IF NOT EXISTS public.batches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    farm_id UUID NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
    code VARCHAR(50) NOT NULL,
    name VARCHAR(150) NOT NULL,
    batch_type VARCHAR(50) NOT NULL CHECK (batch_type IN ('FATTENING', 'BREEDING', 'NURSERY', 'QUARANTINE', 'REPLACEMENT')),
    status VARCHAR(50) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'COMPLETED', 'ARCHIVED')),
    pen_id UUID REFERENCES public.pens(id) ON DELETE SET NULL,
    start_date DATE NOT NULL DEFAULT CURRENT_DATE,
    target_end_date DATE,
    initial_head_count INTEGER DEFAULT 0,
    current_head_count INTEGER DEFAULT 0,
    target_avg_weight NUMERIC(6,2),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT uq_farm_batch_code UNIQUE (farm_id, code)
);

-- 3. سجل الأصول الحية والقطيع (Animals)
CREATE TABLE IF NOT EXISTS public.animals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    farm_id UUID NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
    tag_id VARCHAR(50) NOT NULL,
    rfid_code VARCHAR(100),
    name VARCHAR(100),
    sex VARCHAR(10) NOT NULL CHECK (sex IN ('MALE', 'FEMALE')),
    breed_id UUID REFERENCES public.breeds(id) ON DELETE RESTRICT,
    sire_id UUID REFERENCES public.animals(id) ON DELETE SET NULL,
    dam_id UUID REFERENCES public.animals(id) ON DELETE SET NULL,
    birth_date DATE,
    birth_weight_kg NUMERIC(5,2),
    current_weight_kg NUMERIC(6,2),
    birth_type VARCHAR(20) DEFAULT 'SINGLE' CHECK (birth_type IN ('SINGLE', 'TWIN', 'TRIPLET', 'QUAD')),
    current_pen_id UUID REFERENCES public.pens(id) ON DELETE SET NULL,
    batch_id UUID REFERENCES public.batches(id) ON DELETE SET NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'QUARANTINE', 'SOLD', 'DECEASED', 'CULLED')),
    health_status VARCHAR(40) NOT NULL DEFAULT 'HEALTHY' CHECK (health_status IN ('HEALTHY', 'SICK', 'TREATING', 'WITHDRAWAL_RESTRICTED')),
    inbreeding_coefficient_f NUMERIC(6,4) DEFAULT 0.0000,
    is_quarantine BOOLEAN DEFAULT FALSE,
    passport_data JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT uq_farm_tag_id UNIQUE (farm_id, tag_id),
    CONSTRAINT uq_farm_rfid_code UNIQUE (farm_id, rfid_code),
    CONSTRAINT chk_different_parents CHECK (sire_id IS DISTINCT FROM id AND dam_id IS DISTINCT FROM id)
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_animals_farm_id ON public.animals(farm_id);
CREATE INDEX IF NOT EXISTS idx_animals_tag_id ON public.animals(tag_id);
CREATE INDEX IF NOT EXISTS idx_animals_rfid_code ON public.animals(rfid_code);
CREATE INDEX IF NOT EXISTS idx_animals_current_pen ON public.animals(current_pen_id);
CREATE INDEX IF NOT EXISTS idx_animals_batch_id ON public.animals(batch_id);
CREATE INDEX IF NOT EXISTS idx_animals_pedigree ON public.animals(sire_id, dam_id);
CREATE INDEX IF NOT EXISTS idx_animals_status ON public.animals(farm_id, status);
CREATE INDEX IF NOT EXISTS idx_batches_farm ON public.batches(farm_id, status);

-- Triggers for updated_at (with safety DROP IF EXISTS)
DROP TRIGGER IF EXISTS trg_breeds_updated_at ON public.breeds;
CREATE TRIGGER trg_breeds_updated_at BEFORE UPDATE ON public.breeds
FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_batches_updated_at ON public.batches;
CREATE TRIGGER trg_batches_updated_at BEFORE UPDATE ON public.batches
FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_animals_updated_at ON public.animals;
CREATE TRIGGER trg_animals_updated_at BEFORE UPDATE ON public.animals
FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Enable RLS
ALTER TABLE public.breeds ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.animals ENABLE ROW LEVEL SECURITY;

-- Breeds policy: readable by all authenticated users
DROP POLICY IF EXISTS breeds_read_all ON public.breeds;
CREATE POLICY breeds_read_all ON public.breeds
    FOR SELECT TO authenticated USING (true);

-- Batches policy (Tenant Isolation via user_profiles.id = auth.uid())
DROP POLICY IF EXISTS batches_tenant_isolation ON public.batches;
CREATE POLICY batches_tenant_isolation ON public.batches
    FOR ALL TO authenticated
    USING (farm_id IN (SELECT farm_id FROM public.user_profiles WHERE id = auth.uid()))
    WITH CHECK (farm_id IN (SELECT farm_id FROM public.user_profiles WHERE id = auth.uid()));

-- Animals policy (Tenant Isolation via user_profiles.id = auth.uid())
DROP POLICY IF EXISTS animals_tenant_isolation ON public.animals;
CREATE POLICY animals_tenant_isolation ON public.animals
    FOR ALL TO authenticated
    USING (farm_id IN (SELECT farm_id FROM public.user_profiles WHERE id = auth.uid()))
    WITH CHECK (farm_id IN (SELECT farm_id FROM public.user_profiles WHERE id = auth.uid()));
