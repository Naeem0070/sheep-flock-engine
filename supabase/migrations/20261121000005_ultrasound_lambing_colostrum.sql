-- ============================================================================
-- Sprint 6 Migration: Ultrasound Scans, Lambing Events, and Colostrum Bank
-- ============================================================================

-- Ensure update trigger function exists (Self-contained & Idempotent)
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 1. فحوصات السونار والتأكيد المبكر للحمل (Ultrasound Scans)
CREATE TABLE IF NOT EXISTS public.ultrasound_scans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    farm_id UUID NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
    mating_group_id UUID REFERENCES public.mating_groups(id) ON DELETE SET NULL,
    ewe_id UUID NOT NULL REFERENCES public.animals(id) ON DELETE CASCADE,
    scan_date DATE NOT NULL DEFAULT CURRENT_DATE,
    scan_operator VARCHAR(100),
    scan_result VARCHAR(30) NOT NULL CHECK (scan_result IN (
        'PREGNANT_SINGLE',
        'PREGNANT_TWINS',
        'PREGNANT_TRIPLETS',
        'BARREN_OPEN'
    )),
    fetus_count INT NOT NULL DEFAULT 0,
    gestation_days_estimated INT,
    expected_lambing_date DATE,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 2. وقائع وأحداث الولادات الحية (Lambing Events)
CREATE TABLE IF NOT EXISTS public.lambing_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    farm_id UUID NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
    ewe_id UUID NOT NULL REFERENCES public.animals(id) ON DELETE RESTRICT,
    mating_group_id UUID REFERENCES public.mating_groups(id) ON DELETE SET NULL,
    pen_id UUID REFERENCES public.pens(id) ON DELETE SET NULL,
    event_timestamp TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    delivery_type VARCHAR(30) NOT NULL DEFAULT 'NATURAL' CHECK (delivery_type IN (
        'NATURAL',
        'ASSISTED_DYSTOCIA',
        'CAESAREAN'
    )),
    born_alive_count INT NOT NULL DEFAULT 1,
    born_dead_count INT NOT NULL DEFAULT 0,
    colostrum_brix_pct NUMERIC(4,1), -- Brix % (Benchmark >= 22% for High Quality IgG)
    colostrum_volume_ml INT DEFAULT 0,
    colostrum_banked_ml INT DEFAULT 0,
    attending_herdsman VARCHAR(100),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 3. بنك اللبأ المجمد لحالات الطوارئ والتوائم (Colostrum Bank)
CREATE TABLE IF NOT EXISTS public.colostrum_bank (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    farm_id UUID NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
    donor_ewe_id UUID REFERENCES public.animals(id) ON DELETE SET NULL,
    bottle_code VARCHAR(50) NOT NULL,
    collection_date DATE NOT NULL DEFAULT CURRENT_DATE,
    expiry_date DATE NOT NULL,
    volume_ml INT NOT NULL CHECK (volume_ml > 0),
    brix_pct NUMERIC(4,1) NOT NULL,
    freezer_unit VARCHAR(50) DEFAULT 'FREEZER-MAIN-01',
    status VARCHAR(30) NOT NULL DEFAULT 'AVAILABLE' CHECK (status IN (
        'AVAILABLE',
        'RESERVED',
        'CONSUMED',
        'DISCARDED_EXPIRED'
    )),
    consumer_lamb_tag VARCHAR(50),
    consumed_date TIMESTAMPTZ,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    CONSTRAINT uq_farm_bottle_code UNIQUE (farm_id, bottle_code)
);

-- Performance Indexes
CREATE INDEX IF NOT EXISTS idx_scans_ewe ON public.ultrasound_scans(ewe_id, scan_date DESC);
CREATE INDEX IF NOT EXISTS idx_scans_mating ON public.ultrasound_scans(mating_group_id);
CREATE INDEX IF NOT EXISTS idx_lambing_ewe ON public.lambing_events(ewe_id);
CREATE INDEX IF NOT EXISTS idx_lambing_date ON public.lambing_events(event_timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_colostrum_status ON public.colostrum_bank(farm_id, status);

-- Trigger: Automatically update ewe conception status after ultrasound scan
CREATE OR REPLACE FUNCTION public.handle_ultrasound_result()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.mating_group_id IS NOT NULL THEN
        UPDATE public.mating_group_ewes
        SET is_conceived = (NEW.scan_result != 'BARREN_OPEN'),
            conception_scan_id = NEW.id
        WHERE mating_group_id = NEW.mating_group_id AND ewe_id = NEW.ewe_id;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_ultrasound_conception ON public.ultrasound_scans;
CREATE TRIGGER trg_ultrasound_conception
    AFTER INSERT ON public.ultrasound_scans
    FOR EACH ROW EXECUTE FUNCTION public.handle_ultrasound_result();

-- Triggers for updated_at
DROP TRIGGER IF EXISTS trg_colostrum_updated_at ON public.colostrum_bank;
CREATE TRIGGER trg_colostrum_updated_at BEFORE UPDATE ON public.colostrum_bank
FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Enable RLS
ALTER TABLE public.ultrasound_scans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lambing_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.colostrum_bank ENABLE ROW LEVEL SECURITY;

-- RLS Policies
DROP POLICY IF EXISTS scans_isolation ON public.ultrasound_scans;
CREATE POLICY scans_isolation ON public.ultrasound_scans
    FOR ALL TO authenticated
    USING (farm_id IN (SELECT farm_id FROM public.user_profiles WHERE id = auth.uid()))
    WITH CHECK (farm_id IN (SELECT farm_id FROM public.user_profiles WHERE id = auth.uid()));

DROP POLICY IF EXISTS lambing_isolation ON public.lambing_events;
CREATE POLICY lambing_isolation ON public.lambing_events
    FOR ALL TO authenticated
    USING (farm_id IN (SELECT farm_id FROM public.user_profiles WHERE id = auth.uid()))
    WITH CHECK (farm_id IN (SELECT farm_id FROM public.user_profiles WHERE id = auth.uid()));

DROP POLICY IF EXISTS colostrum_isolation ON public.colostrum_bank;
CREATE POLICY colostrum_isolation ON public.colostrum_bank
    FOR ALL TO authenticated
    USING (farm_id IN (SELECT farm_id FROM public.user_profiles WHERE id = auth.uid()))
    WITH CHECK (farm_id IN (SELECT farm_id FROM public.user_profiles WHERE id = auth.uid()));
