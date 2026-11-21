-- ============================================================================
-- Sprint 9 & 10 Migration: Nutrition, Feeding Rations, Acidosis Risk & Weighing
-- ============================================================================

-- Ensure update trigger function exists (Self-contained & Idempotent)
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 1. جدول المواد العلفية الأولية وقيمها الغذائية (Feed Items)
CREATE TABLE IF NOT EXISTS public.feed_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(50) NOT NULL UNIQUE,
    name_ar VARCHAR(100) NOT NULL,
    name_en VARCHAR(100),
    feed_type VARCHAR(50) NOT NULL CHECK (feed_type IN (
        'CONCENTRATE',          -- أعلاف مركزة (شعير، ذرة، صويا)
        'FORAGE_ROUGHAGE',      -- أعلاف مالئة (برسيم، رودس، تبن)
        'MINERAL_PREMIX',       -- أملاح معدنية وفيتامينات
        'BYPASS_PROTEIN_FAT'    -- بروتين ودهن محمي
    )),
    dry_matter_pct NUMERIC(5,2) NOT NULL DEFAULT 89.00,
    crude_protein_pct NUMERIC(5,2) NOT NULL, -- CP %
    metabolizable_energy_mj_kg NUMERIC(5,2) NOT NULL, -- ME MJ/kg DM
    effective_ndf_pct NUMERIC(5,2) NOT NULL DEFAULT 25.00, -- eNDF % (ألياف فعالة للكرش)
    current_cost_per_kg NUMERIC(6,3) NOT NULL,
    current_stock_kg NUMERIC(10,2) NOT NULL DEFAULT 0.00,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 2. جدول خلطات وتراكيب العلائق القياسية (Ration Recipes)
CREATE TABLE IF NOT EXISTS public.ration_recipes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    farm_id UUID NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
    code VARCHAR(50) NOT NULL,
    name VARCHAR(150) NOT NULL,
    target_category VARCHAR(50) NOT NULL CHECK (target_category IN (
        'FATTENING_GROWTH',        -- تسمين مرحلة أولى نمو (بروتين 16-18%)
        'FATTENING_FINISHING',     -- تسمين إنهاء (طاقة عالية 12 MJ، بروتين 14%)
        'FLUSHING_MATING',         -- دفع غذائي وتجهيز تلقيح
        'LATE_GESTATION',          -- أواخر الحمل
        'LACTATION_NURSING',       -- حليب ورضاعة
        'CREEP_FEED_WEANING'       -- بادئ فطام للحملان
    )),
    calculated_cp_pct NUMERIC(5,2) NOT NULL,
    calculated_me_mj_kg NUMERIC(5,2) NOT NULL,
    calculated_endf_pct NUMERIC(5,2) NOT NULL,
    cost_per_ton NUMERIC(8,2) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE NOT NULL,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    CONSTRAINT uq_farm_recipe_code UNIQUE (farm_id, code)
);

-- 3. مكونات الخلطة والنسب المئوية (Ration Recipe Items)
CREATE TABLE IF NOT EXISTS public.ration_recipe_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    recipe_id UUID NOT NULL REFERENCES public.ration_recipes(id) ON DELETE CASCADE,
    feed_item_id UUID NOT NULL REFERENCES public.feed_items(id) ON DELETE RESTRICT,
    inclusion_pct NUMERIC(5,2) NOT NULL CHECK (inclusion_pct > 0 AND inclusion_pct <= 100),
    kg_per_ton NUMERIC(6,2) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 4. أوامر التغذية اليومية للحظائر ومؤشر حموضة الكرش (Daily Feeding Orders)
CREATE TABLE IF NOT EXISTS public.daily_feeding_orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    farm_id UUID NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
    pen_id UUID NOT NULL REFERENCES public.pens(id) ON DELETE CASCADE,
    recipe_id UUID NOT NULL REFERENCES public.ration_recipes(id) ON DELETE RESTRICT,
    order_date DATE NOT NULL DEFAULT CURRENT_DATE,
    head_count INT NOT NULL CHECK (head_count > 0),
    allocated_kg_per_head NUMERIC(5,2) NOT NULL,
    total_batch_kg NUMERIC(8,2) NOT NULL,
    transition_day INT DEFAULT 0, -- 1 to 14 if in step-up transition
    acidosis_risk_level VARCHAR(20) NOT NULL DEFAULT 'LOW_SAFE' CHECK (acidosis_risk_level IN ('LOW_SAFE', 'MODERATE', 'HIGH_DANGEROUS')),
    buffer_added_sodium_bicarbonate_kg NUMERIC(5,2) DEFAULT 0,
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'MIXED', 'DELIVERED_TO_PEN', 'COMPLETED')),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 5. جلسات التوزين الذكية (Weighing Sessions)
CREATE TABLE IF NOT EXISTS public.weighing_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    farm_id UUID NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
    batch_id UUID REFERENCES public.batches(id) ON DELETE SET NULL,
    pen_id UUID REFERENCES public.pens(id) ON DELETE SET NULL,
    session_name VARCHAR(150) NOT NULL,
    session_date DATE NOT NULL DEFAULT CURRENT_DATE,
    scale_bluetooth_id VARCHAR(100),
    operator_user_id UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    total_heads_weighed INT DEFAULT 0,
    avg_weight_kg NUMERIC(6,2) DEFAULT 0,
    avg_adg_grams NUMERIC(6,1) DEFAULT 0,
    status VARCHAR(30) NOT NULL DEFAULT 'IN_PROGRESS' CHECK (status IN ('IN_PROGRESS', 'COMPLETED', 'CANCELLED')),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 6. سجلات التوزين الفردية ومعدل التحويل (Weighing Records)
CREATE TABLE IF NOT EXISTS public.weighing_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES public.weighing_sessions(id) ON DELETE CASCADE,
    farm_id UUID NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
    animal_id UUID NOT NULL REFERENCES public.animals(id) ON DELETE CASCADE,
    current_weight_kg NUMERIC(6,2) NOT NULL CHECK (current_weight_kg > 0),
    previous_weight_kg NUMERIC(6,2),
    days_elapsed INT DEFAULT 0,
    adg_grams_per_day NUMERIC(6,1), -- Average Daily Gain
    period_feed_consumed_kg NUMERIC(6,2),
    calculated_fcr NUMERIC(5,2), -- Feed Conversion Ratio
    is_economic_sale_point BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Performance Indexes
CREATE INDEX IF NOT EXISTS idx_feed_items_type ON public.feed_items(feed_type);
CREATE INDEX IF NOT EXISTS idx_ration_recipes_farm ON public.ration_recipes(farm_id, is_active);
CREATE INDEX IF NOT EXISTS idx_feeding_orders_pen_date ON public.daily_feeding_orders(pen_id, order_date);
CREATE INDEX IF NOT EXISTS idx_weighing_sessions_farm ON public.weighing_sessions(farm_id, session_date DESC);
CREATE INDEX IF NOT EXISTS idx_weighing_records_animal ON public.weighing_records(animal_id, created_at DESC);

-- Trigger: Update animal's current weight on new weighing record
CREATE OR REPLACE FUNCTION public.handle_new_weight_record()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE public.animals
    SET current_weight_kg = NEW.current_weight_kg,
        passport_data = jsonb_set(
            COALESCE(passport_data, '{}'::jsonb),
            '{last_weighing_date}',
            to_jsonb(CURRENT_DATE::TEXT)
        ),
        updated_at = NOW()
    WHERE id = NEW.animal_id;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_update_animal_weight ON public.weighing_records;
CREATE TRIGGER trg_update_animal_weight
    AFTER INSERT ON public.weighing_records
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_weight_record();

-- Triggers for updated_at
DROP TRIGGER IF EXISTS trg_feed_items_updated_at ON public.feed_items;
CREATE TRIGGER trg_feed_items_updated_at BEFORE UPDATE ON public.feed_items
FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_ration_recipes_updated_at ON public.ration_recipes;
CREATE TRIGGER trg_ration_recipes_updated_at BEFORE UPDATE ON public.ration_recipes
FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_weighing_sessions_updated_at ON public.weighing_sessions;
CREATE TRIGGER trg_weighing_sessions_updated_at BEFORE UPDATE ON public.weighing_sessions
FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Enable RLS
ALTER TABLE public.feed_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ration_recipes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ration_recipe_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_feeding_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.weighing_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.weighing_records ENABLE ROW LEVEL SECURITY;

-- RLS Policies
DROP POLICY IF EXISTS feed_items_read ON public.feed_items;
CREATE POLICY feed_items_read ON public.feed_items
    FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS recipes_isolation ON public.ration_recipes;
CREATE POLICY recipes_isolation ON public.ration_recipes
    FOR ALL TO authenticated
    USING (farm_id IN (SELECT farm_id FROM public.user_profiles WHERE id = auth.uid()))
    WITH CHECK (farm_id IN (SELECT farm_id FROM public.user_profiles WHERE id = auth.uid()));

DROP POLICY IF EXISTS feeding_orders_isolation ON public.daily_feeding_orders;
CREATE POLICY feeding_orders_isolation ON public.daily_feeding_orders
    FOR ALL TO authenticated
    USING (farm_id IN (SELECT farm_id FROM public.user_profiles WHERE id = auth.uid()))
    WITH CHECK (farm_id IN (SELECT farm_id FROM public.user_profiles WHERE id = auth.uid()));

DROP POLICY IF EXISTS weighing_sessions_isolation ON public.weighing_sessions;
CREATE POLICY weighing_sessions_isolation ON public.weighing_sessions
    FOR ALL TO authenticated
    USING (farm_id IN (SELECT farm_id FROM public.user_profiles WHERE id = auth.uid()))
    WITH CHECK (farm_id IN (SELECT farm_id FROM public.user_profiles WHERE id = auth.uid()));

DROP POLICY IF EXISTS weighing_records_isolation ON public.weighing_records;
CREATE POLICY weighing_records_isolation ON public.weighing_records
    FOR ALL TO authenticated
    USING (farm_id IN (SELECT farm_id FROM public.user_profiles WHERE id = auth.uid()))
    WITH CHECK (farm_id IN (SELECT farm_id FROM public.user_profiles WHERE id = auth.uid()));
