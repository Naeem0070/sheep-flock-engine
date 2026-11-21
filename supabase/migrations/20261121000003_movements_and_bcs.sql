-- ============================================================================
-- Sprint 3 Migration: Animal Movements, Occupancy Triggers, and BCS Records
-- ============================================================================

-- Ensure update trigger function exists (Self-contained & Idempotent)
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 1. جدول حركات النقل الداخلي (Animal Movements)
CREATE TABLE IF NOT EXISTS public.animal_movements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    farm_id UUID NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
    animal_id UUID NOT NULL REFERENCES public.animals(id) ON DELETE CASCADE,
    from_pen_id UUID REFERENCES public.pens(id) ON DELETE SET NULL,
    to_pen_id UUID NOT NULL REFERENCES public.pens(id) ON DELETE RESTRICT,
    reason VARCHAR(50) NOT NULL CHECK (reason IN (
        'WEANING',
        'BREEDING_GROUP',
        'FATTENING_SORT',
        'QUARANTINE_ISOLATION',
        'SICK_TREATMENT',
        'ROUTINE_TRANSFER',
        'MATERNITY_ENTRY',
        'RETURN_TO_FLOCK'
    )),
    moved_by_user_id UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    movement_date TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 2. جدول سجلات تقييم الحالة الجسمانية (BCS Records)
CREATE TABLE IF NOT EXISTS public.bcs_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    farm_id UUID NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
    animal_id UUID NOT NULL REFERENCES public.animals(id) ON DELETE CASCADE,
    score NUMERIC(3,2) NOT NULL CHECK (score >= 1.0 AND score <= 5.0),
    evaluation_date DATE DEFAULT CURRENT_DATE NOT NULL,
    evaluator_user_id UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    physiological_stage VARCHAR(50) NOT NULL CHECK (physiological_stage IN (
        'MAINTENANCE',
        'FLUSHING',
        'EARLY_GESTATION',
        'LATE_GESTATION',
        'LACTATION',
        'RAM_PRE_MATING',
        'GROWING_FATTENING'
    )),
    feed_adjustment_recommendation TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Performance Indexes
CREATE INDEX IF NOT EXISTS idx_movements_farm_id ON public.animal_movements(farm_id);
CREATE INDEX IF NOT EXISTS idx_movements_animal_id ON public.animal_movements(animal_id);
CREATE INDEX IF NOT EXISTS idx_movements_date ON public.animal_movements(movement_date DESC);
CREATE INDEX IF NOT EXISTS idx_movements_pens ON public.animal_movements(from_pen_id, to_pen_id);
CREATE INDEX IF NOT EXISTS idx_bcs_animal ON public.bcs_records(animal_id, evaluation_date DESC);
CREATE INDEX IF NOT EXISTS idx_bcs_farm ON public.bcs_records(farm_id);

-- 3. Trigger Function: Update Pen Occupancies and Animal's Current Pen Automatically
CREATE OR REPLACE FUNCTION public.handle_animal_movement()
RETURNS TRIGGER AS $$
BEGIN
    -- 1. Decrement occupancy in the source pen (if exists)
    IF NEW.from_pen_id IS NOT NULL THEN
        UPDATE public.pens
        SET current_occupancy = GREATEST(0, current_occupancy - 1),
            updated_at = NOW()
        WHERE id = NEW.from_pen_id;
    END IF;

    -- 2. Increment occupancy in the destination pen
    UPDATE public.pens
    SET current_occupancy = current_occupancy + 1,
        updated_at = NOW()
    WHERE id = NEW.to_pen_id;

    -- 3. Update current_pen_id on the animal record
    UPDATE public.animals
    SET current_pen_id = NEW.to_pen_id,
        updated_at = NOW()
    WHERE id = NEW.animal_id;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Attach movement trigger
DROP TRIGGER IF EXISTS trg_animal_movement_occupancy ON public.animal_movements;
CREATE TRIGGER trg_animal_movement_occupancy
    AFTER INSERT ON public.animal_movements
    FOR EACH ROW EXECUTE FUNCTION public.handle_animal_movement();

-- 4. Trigger Function: Update animal's passport with latest BCS score
CREATE OR REPLACE FUNCTION public.handle_bcs_evaluation()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE public.animals
    SET passport_data = jsonb_set(
            COALESCE(passport_data, '{}'::jsonb),
            '{bcs_score}',
            to_jsonb(NEW.score)
        ),
        updated_at = NOW()
    WHERE id = NEW.animal_id;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_bcs_evaluation_passport ON public.bcs_records;
CREATE TRIGGER trg_bcs_evaluation_passport
    AFTER INSERT ON public.bcs_records
    FOR EACH ROW EXECUTE FUNCTION public.handle_bcs_evaluation();

-- Enable RLS
ALTER TABLE public.animal_movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bcs_records ENABLE ROW LEVEL SECURITY;

-- RLS Policies
DROP POLICY IF EXISTS movements_tenant_isolation ON public.animal_movements;
CREATE POLICY movements_tenant_isolation ON public.animal_movements
    FOR ALL TO authenticated
    USING (farm_id IN (SELECT farm_id FROM public.user_profiles WHERE id = auth.uid()))
    WITH CHECK (farm_id IN (SELECT farm_id FROM public.user_profiles WHERE id = auth.uid()));

DROP POLICY IF EXISTS bcs_tenant_isolation ON public.bcs_records;
CREATE POLICY bcs_tenant_isolation ON public.bcs_records
    FOR ALL TO authenticated
    USING (farm_id IN (SELECT farm_id FROM public.user_profiles WHERE id = auth.uid()))
    WITH CHECK (farm_id IN (SELECT farm_id FROM public.user_profiles WHERE id = auth.uid()));
