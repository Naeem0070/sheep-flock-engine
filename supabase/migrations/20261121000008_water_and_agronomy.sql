-- ============================================================================
-- Sprint 11 & 12 Migration: Water Engineering, Alfalfa Plots & Hay Mass Balance
-- ============================================================================

-- Ensure update trigger function exists (Self-contained & Idempotent)
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 1. عدادات وشبكات المياه (Water Meters)
CREATE TABLE IF NOT EXISTS public.water_meters (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    farm_id UUID NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
    meter_code VARCHAR(50) NOT NULL,
    location_name VARCHAR(100) NOT NULL,
    meter_type VARCHAR(30) NOT NULL CHECK (meter_type IN ('WELL_EXTRACTION', 'BARN_CONSUMPTION', 'IRRIGATION_FIELD', 'DESALINATION_RO')),
    barn_id UUID REFERENCES public.barns(id) ON DELETE SET NULL,
    last_reading_m3 NUMERIC(10,2) NOT NULL DEFAULT 0.00,
    flow_rate_lpm NUMERIC(6,2) DEFAULT 0.00,
    tds_salinity_ppm NUMERIC(6,1) DEFAULT 1200.0, -- Normal groundwater 800 - 2500 ppm
    is_active BOOLEAN DEFAULT TRUE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    CONSTRAINT uq_farm_water_meter UNIQUE (farm_id, meter_code)
);

-- 2. سجل قراءات واستهلاك المياه اليومي (Water Logs)
CREATE TABLE IF NOT EXISTS public.water_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    meter_id UUID NOT NULL REFERENCES public.water_meters(id) ON DELETE CASCADE,
    farm_id UUID NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
    log_date DATE NOT NULL DEFAULT CURRENT_DATE,
    reading_m3 NUMERIC(10,2) NOT NULL,
    daily_consumption_m3 NUMERIC(8,2) NOT NULL,
    daily_liters_per_head NUMERIC(5,1),
    tds_reading_ppm NUMERIC(6,1),
    leak_detected BOOLEAN DEFAULT FALSE,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 3. حقول الفصة المعمرة والري المحوري (Field Plots)
CREATE TABLE IF NOT EXISTS public.field_plots (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    farm_id UUID NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
    plot_code VARCHAR(50) NOT NULL,
    name VARCHAR(100) NOT NULL,
    crop_type VARCHAR(50) NOT NULL DEFAULT 'ALFALFA_PERENNIAL' CHECK (crop_type IN ('ALFALFA_PERENNIAL', 'RHODES_GRASS', 'BARLEY_GREEN_FORAGE', 'CORN_SILAGE')),
    area_hectares NUMERIC(6,2) NOT NULL,
    irrigation_system VARCHAR(40) NOT NULL DEFAULT 'CENTER_PIVOT' CHECK (irrigation_system IN ('CENTER_PIVOT', 'DRIP_SUB_SURFACE', 'SOLID_SET_SPRINKLER')),
    planting_date DATE NOT NULL,
    expected_cuttings_per_year INT DEFAULT 9,
    status VARCHAR(30) DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'DORMANT', 'RENOVATION')),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    CONSTRAINT uq_farm_field_plot UNIQUE (farm_id, plot_code)
);

-- 4. وقائع حشات البرسيم وتوريد البالات (Cutting Events & Hay Bales)
CREATE TABLE IF NOT EXISTS public.cutting_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    farm_id UUID NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
    plot_id UUID NOT NULL REFERENCES public.field_plots(id) ON DELETE RESTRICT,
    cutting_number INT NOT NULL,
    cutting_date DATE NOT NULL,
    baling_date DATE NOT NULL,
    bales_count INT NOT NULL CHECK (bales_count > 0),
    avg_bale_weight_kg NUMERIC(5,2) NOT NULL DEFAULT 22.00,
    total_yield_tons NUMERIC(6,2) NOT NULL,
    moisture_pct NUMERIC(4,1) NOT NULL, -- Benchmark < 16% for safe storage without spontaneous heating
    crude_protein_pct NUMERIC(4,1) DEFAULT 18.5,
    destination_warehouse VARCHAR(50) DEFAULT 'BARN-HAY-SILO-01',
    status VARCHAR(30) DEFAULT 'STORED_IN_SHED' CHECK (status IN ('DRYING_IN_FIELD', 'BALING', 'STORED_IN_SHED', 'CONSUMED')),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 5. سجل الإجهاد الحراري ومحطة الأرصاد (Weather & Heat Stress Logs)
CREATE TABLE IF NOT EXISTS public.weather_heat_stress_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    farm_id UUID NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
    recorded_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    ambient_temp_celsius NUMERIC(4,1) NOT NULL,
    relative_humidity_pct NUMERIC(4,1) NOT NULL,
    calculated_thi NUMERIC(4,1) NOT NULL, -- Temperature-Humidity Index
    heat_stress_category VARCHAR(30) NOT NULL CHECK (heat_stress_category IN ('NORMAL_COMFORT', 'ALERT', 'DANGER', 'EMERGENCY')),
    cooling_activated BOOLEAN DEFAULT FALSE,
    notes TEXT
);

-- Performance Indexes
CREATE INDEX IF NOT EXISTS idx_water_meters_farm ON public.water_meters(farm_id);
CREATE INDEX IF NOT EXISTS idx_water_logs_meter ON public.water_logs(meter_id, log_date DESC);
CREATE INDEX IF NOT EXISTS idx_field_plots_farm ON public.field_plots(farm_id);
CREATE INDEX IF NOT EXISTS idx_cutting_events_plot ON public.cutting_events(plot_id, cutting_date DESC);
CREATE INDEX IF NOT EXISTS idx_weather_thi ON public.weather_heat_stress_logs(farm_id, recorded_at DESC);

-- Triggers for updated_at
DROP TRIGGER IF EXISTS trg_water_meters_updated_at ON public.water_meters;
CREATE TRIGGER trg_water_meters_updated_at BEFORE UPDATE ON public.water_meters
FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_field_plots_updated_at ON public.field_plots;
CREATE TRIGGER trg_field_plots_updated_at BEFORE UPDATE ON public.field_plots
FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Enable RLS
ALTER TABLE public.water_meters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.water_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.field_plots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cutting_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.weather_heat_stress_logs ENABLE ROW LEVEL SECURITY;

-- RLS Policies
DROP POLICY IF EXISTS water_meters_isolation ON public.water_meters;
CREATE POLICY water_meters_isolation ON public.water_meters
    FOR ALL TO authenticated
    USING (farm_id IN (SELECT farm_id FROM public.user_profiles WHERE id = auth.uid()))
    WITH CHECK (farm_id IN (SELECT farm_id FROM public.user_profiles WHERE id = auth.uid()));

DROP POLICY IF EXISTS water_logs_isolation ON public.water_logs;
CREATE POLICY water_logs_isolation ON public.water_logs
    FOR ALL TO authenticated
    USING (farm_id IN (SELECT farm_id FROM public.user_profiles WHERE id = auth.uid()))
    WITH CHECK (farm_id IN (SELECT farm_id FROM public.user_profiles WHERE id = auth.uid()));

DROP POLICY IF EXISTS field_plots_isolation ON public.field_plots;
CREATE POLICY field_plots_isolation ON public.field_plots
    FOR ALL TO authenticated
    USING (farm_id IN (SELECT farm_id FROM public.user_profiles WHERE id = auth.uid()))
    WITH CHECK (farm_id IN (SELECT farm_id FROM public.user_profiles WHERE id = auth.uid()));

DROP POLICY IF EXISTS cutting_events_isolation ON public.cutting_events;
CREATE POLICY cutting_events_isolation ON public.cutting_events
    FOR ALL TO authenticated
    USING (farm_id IN (SELECT farm_id FROM public.user_profiles WHERE id = auth.uid()))
    WITH CHECK (farm_id IN (SELECT farm_id FROM public.user_profiles WHERE id = auth.uid()));

DROP POLICY IF EXISTS weather_logs_isolation ON public.weather_heat_stress_logs;
CREATE POLICY weather_logs_isolation ON public.weather_heat_stress_logs
    FOR ALL TO authenticated
    USING (farm_id IN (SELECT farm_id FROM public.user_profiles WHERE id = auth.uid()))
    WITH CHECK (farm_id IN (SELECT farm_id FROM public.user_profiles WHERE id = auth.uid()));
