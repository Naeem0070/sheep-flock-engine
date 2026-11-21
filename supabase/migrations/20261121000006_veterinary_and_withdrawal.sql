-- ============================================================================
-- Sprint 7 Migration: Veterinary Care, Drug Withdrawal Guard, and FAMACHA
-- ============================================================================

-- Ensure update trigger function exists (Self-contained & Idempotent)
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 1. دليل الأدوية واللقاحات وفترات التحريم (Medications)
CREATE TABLE IF NOT EXISTS public.medications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(50) NOT NULL UNIQUE,
    name_ar VARCHAR(150) NOT NULL,
    active_ingredient VARCHAR(150) NOT NULL,
    category VARCHAR(50) NOT NULL CHECK (category IN (
        'ANTIBIOTIC',
        'ANTHELMINTIC_DEWORMER',
        'ANTI_INFLAMMATORY_NSAID',
        'VACCINE',
        'VITAMIN_MINERAL',
        'ECTOPARASITICIDE_DIP'
    )),
    withdrawal_meat_days INT NOT NULL DEFAULT 0,
    withdrawal_milk_days INT NOT NULL DEFAULT 0,
    administration_route VARCHAR(20) NOT NULL CHECK (administration_route IN ('IM', 'SC', 'IV', 'ORAL', 'TOPICAL', 'INTRAMAMMARY')),
    standard_dosage TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 2. تذاكر الحالات المرضية والفحص العيادي (Health Tickets)
CREATE TABLE IF NOT EXISTS public.health_tickets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    farm_id UUID NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
    animal_id UUID NOT NULL REFERENCES public.animals(id) ON DELETE CASCADE,
    reported_by_user_id UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    attending_vet_id UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'OPEN' CHECK (status IN (
        'OPEN',
        'IN_TREATMENT',
        'RESOLVED',
        'ISOLATED_QUARANTINE',
        'EMERGENCY_CULLED'
    )),
    symptoms_observed TEXT NOT NULL,
    clinical_diagnosis TEXT,
    temperature_celsius NUMERIC(4,1), -- Normal sheep 38.5 - 39.8 °C
    heart_rate_bpm INT,
    respiratory_rate_bpm INT,
    isolation_pen_id UUID REFERENCES public.pens(id) ON DELETE SET NULL,
    resolution_date DATE,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 3. سجل إعطاء الجرعات الدوائية وقفل فترة التحريم (Medication Administrations)
CREATE TABLE IF NOT EXISTS public.medication_administrations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    farm_id UUID NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
    animal_id UUID NOT NULL REFERENCES public.animals(id) ON DELETE CASCADE,
    ticket_id UUID REFERENCES public.health_tickets(id) ON DELETE SET NULL,
    medication_id UUID NOT NULL REFERENCES public.medications(id) ON DELETE RESTRICT,
    dose_administered VARCHAR(50) NOT NULL,
    administration_date TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    calculated_meat_withdrawal_end DATE NOT NULL,
    calculated_milk_withdrawal_end DATE,
    administered_by_user_id UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 4. سجل مكافحة الطفيليات وفحص فقر الدم فاماشا (FAMACHA & FEC Logs)
CREATE TABLE IF NOT EXISTS public.famacha_fec_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    farm_id UUID NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
    animal_id UUID NOT NULL REFERENCES public.animals(id) ON DELETE CASCADE,
    examination_date DATE NOT NULL DEFAULT CURRENT_DATE,
    examiner_user_id UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    famacha_score INT NOT NULL CHECK (famacha_score BETWEEN 1 AND 5), -- 1: Red (Optimal) to 5: White (Fatal)
    mucosa_color_label VARCHAR(30) NOT NULL,
    fec_epg_count INT, -- Eggs Per Gram (McMaster Technique)
    treatment_action VARCHAR(50) NOT NULL CHECK (treatment_action IN (
        'NO_TREATMENT_HEALTHY',
        'TARGETED_SELECTIVE_TREATMENT',
        'EMERGENCY_DEWORM_ISOLATE'
    )),
    dewormer_administered_id UUID REFERENCES public.medications(id) ON DELETE SET NULL,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_health_tickets_animal ON public.health_tickets(animal_id, status);
CREATE INDEX IF NOT EXISTS idx_med_admin_animal ON public.medication_administrations(animal_id, administration_date DESC);
CREATE INDEX IF NOT EXISTS idx_famacha_animal ON public.famacha_fec_logs(animal_id, examination_date DESC);

-- Trigger Function: Enforce Mandatory Drug Withdrawal Lockout on Animal
CREATE OR REPLACE FUNCTION public.handle_medication_withdrawal_guard()
RETURNS TRIGGER AS $$
BEGIN
    -- Update the animal's status and passport withdrawal date
    UPDATE public.animals
    SET health_status = 'WITHDRAWAL_RESTRICTED',
        passport_data = jsonb_set(
            jsonb_set(
                COALESCE(passport_data, '{}'::jsonb),
                '{withdrawal_end_date}',
                to_jsonb(NEW.calculated_meat_withdrawal_end::TEXT)
            ),
            '{active_treatment_ticket_id}',
            to_jsonb(COALESCE(NEW.ticket_id::TEXT, ''))
        ),
        updated_at = NOW()
    WHERE id = NEW.animal_id;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_medication_withdrawal_guard ON public.medication_administrations;
CREATE TRIGGER trg_medication_withdrawal_guard
    AFTER INSERT ON public.medication_administrations
    FOR EACH ROW EXECUTE FUNCTION public.handle_medication_withdrawal_guard();

-- Triggers for updated_at
DROP TRIGGER IF EXISTS trg_medications_updated_at ON public.medications;
CREATE TRIGGER trg_medications_updated_at BEFORE UPDATE ON public.medications
FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_health_tickets_updated_at ON public.health_tickets;
CREATE TRIGGER trg_health_tickets_updated_at BEFORE UPDATE ON public.health_tickets
FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Enable RLS
ALTER TABLE public.medications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.health_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medication_administrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.famacha_fec_logs ENABLE ROW LEVEL SECURITY;

-- RLS Policies
DROP POLICY IF EXISTS medications_read ON public.medications;
CREATE POLICY medications_read ON public.medications
    FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS health_tickets_isolation ON public.health_tickets;
CREATE POLICY health_tickets_isolation ON public.health_tickets
    FOR ALL TO authenticated
    USING (farm_id IN (SELECT farm_id FROM public.user_profiles WHERE id = auth.uid()))
    WITH CHECK (farm_id IN (SELECT farm_id FROM public.user_profiles WHERE id = auth.uid()));

DROP POLICY IF EXISTS med_admin_isolation ON public.medication_administrations;
CREATE POLICY med_admin_isolation ON public.medication_administrations
    FOR ALL TO authenticated
    USING (farm_id IN (SELECT farm_id FROM public.user_profiles WHERE id = auth.uid()))
    WITH CHECK (farm_id IN (SELECT farm_id FROM public.user_profiles WHERE id = auth.uid()));

DROP POLICY IF EXISTS famacha_isolation ON public.famacha_fec_logs;
CREATE POLICY famacha_isolation ON public.famacha_fec_logs
    FOR ALL TO authenticated
    USING (farm_id IN (SELECT farm_id FROM public.user_profiles WHERE id = auth.uid()))
    WITH CHECK (farm_id IN (SELECT farm_id FROM public.user_profiles WHERE id = auth.uid()));
