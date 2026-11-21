-- ========================================================================
-- Sheep Farm ERP - Initial Core Schema Migration (Sprint 1)
-- Stack: PostgreSQL 16+ / Supabase
-- Tables: farms, barns, pens, roles, user_profiles, audit_trail_logs
-- ========================================================================

-- Enable core extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. ROLES TABLE
CREATE TABLE IF NOT EXISTS public.roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    role_code VARCHAR(30) UNIQUE NOT NULL,
    title_ar VARCHAR(100) NOT NULL,
    description TEXT,
    permissions_json JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- 2. FARMS TABLE (Multi-Site Master)
CREATE TABLE IF NOT EXISTS public.farms (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    code VARCHAR(20) UNIQUE NOT NULL,
    commercial_reg_no VARCHAR(50),
    vat_number VARCHAR(50),
    location_name VARCHAR(100),
    latitude NUMERIC(10, 7),
    longitude NUMERIC(10, 7),
    total_area_hectares NUMERIC(8, 2) DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- 3. BARNS TABLE (العنابر والحظائر الرئيسية)
CREATE TABLE IF NOT EXISTS public.barns (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    farm_id UUID NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    barn_code VARCHAR(30) NOT NULL,
    barn_type VARCHAR(50) NOT NULL, -- 'BREEDING', 'MATERNITY', 'FATTENING', 'QUARANTINE'
    area_sqm NUMERIC(8, 2) NOT NULL,
    max_capacity_heads INT NOT NULL,
    has_cooling_fans BOOLEAN DEFAULT TRUE NOT NULL,
    has_foggers BOOLEAN DEFAULT FALSE NOT NULL,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT now() NOT NULL,
    CONSTRAINT uq_farm_barn_code UNIQUE (farm_id, barn_code)
);

-- 4. PENS TABLE (البنّات والحظائر الفرعية)
CREATE TABLE IF NOT EXISTS public.pens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    barn_id UUID NOT NULL REFERENCES public.barns(id) ON DELETE CASCADE,
    pen_code VARCHAR(30) NOT NULL,
    target_category VARCHAR(50) NOT NULL, -- 'PREGNANT_LATE', 'NURSING', 'WEANED_GROWING', 'FATTENING', 'RAMS', 'QUARANTINE'
    area_sqm NUMERIC(6, 2) NOT NULL,
    capacity_heads INT NOT NULL,
    current_occupancy INT DEFAULT 0 NOT NULL,
    is_quarantine BOOLEAN DEFAULT FALSE NOT NULL,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT now() NOT NULL,
    CONSTRAINT uq_barn_pen_code UNIQUE (barn_id, pen_code),
    CONSTRAINT chk_pen_capacity CHECK (capacity_heads > 0),
    CONSTRAINT chk_pen_occupancy CHECK (current_occupancy >= 0)
);

-- 5. USER PROFILES TABLE (مرتبط بـ auth.users)
CREATE TABLE IF NOT EXISTS public.user_profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    farm_id UUID REFERENCES public.farms(id) ON DELETE SET NULL,
    role_id UUID REFERENCES public.roles(id) ON DELETE SET NULL,
    full_name VARCHAR(100) NOT NULL,
    phone_number VARCHAR(25),
    quick_pin_hash VARCHAR(64),
    job_title VARCHAR(50),
    is_active BOOLEAN DEFAULT TRUE NOT NULL,
    last_login_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- 6. AUDIT TRAIL LOGS TABLE (سجل التدقيق المشفر بتقنية Hash Chaining)
CREATE TABLE IF NOT EXISTS public.audit_trail_logs (
    id BIGSERIAL PRIMARY KEY,
    timestamp_utc TIMESTAMPTZ DEFAULT now() NOT NULL,
    user_id UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    farm_id UUID REFERENCES public.farms(id) ON DELETE CASCADE,
    entity_name VARCHAR(50) NOT NULL,
    record_id VARCHAR(50) NOT NULL,
    action_type VARCHAR(20) NOT NULL, -- 'INSERT', 'UPDATE', 'DELETE', 'AUTH', 'CLOSE_GATE'
    previous_record_hash VARCHAR(64) NOT NULL,
    current_record_hash VARCHAR(64) NOT NULL,
    changes_json JSONB NOT NULL DEFAULT '{}'::jsonb
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_barns_farm_id ON public.barns(farm_id);
CREATE INDEX IF NOT EXISTS idx_pens_barn_id ON public.pens(barn_id);
CREATE INDEX IF NOT EXISTS idx_user_profiles_farm_id ON public.user_profiles(farm_id);
CREATE INDEX IF NOT EXISTS idx_audit_farm_entity ON public.audit_trail_logs(farm_id, entity_name, record_id);
CREATE INDEX IF NOT EXISTS idx_audit_timestamp ON public.audit_trail_logs(timestamp_utc DESC);

-- Automatic updated_at Trigger Function
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_farms_updated_at ON public.farms;
CREATE TRIGGER trg_farms_updated_at BEFORE UPDATE ON public.farms
FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_barns_updated_at ON public.barns;
CREATE TRIGGER trg_barns_updated_at BEFORE UPDATE ON public.barns
FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_pens_updated_at ON public.pens;
CREATE TRIGGER trg_pens_updated_at BEFORE UPDATE ON public.pens
FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_user_profiles_updated_at ON public.user_profiles;
CREATE TRIGGER trg_user_profiles_updated_at BEFORE UPDATE ON public.user_profiles
FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Auto-create user profile when a new user signs up in auth.users
CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS TRIGGER AS $$
DECLARE
    default_role_id UUID;
    default_farm_id UUID;
BEGIN
    SELECT id INTO default_role_id FROM public.roles WHERE role_code = 'HERDSMAN' LIMIT 1;
    SELECT id INTO default_farm_id FROM public.farms WHERE is_active = TRUE LIMIT 1;

    INSERT INTO public.user_profiles (
        id,
        farm_id,
        role_id,
        full_name,
        phone_number,
        is_active
    ) VALUES (
        NEW.id,
        default_farm_id,
        default_role_id,
        COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email),
        NEW.raw_user_meta_data->>'phone_number',
        TRUE
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger on auth.users (if running on Supabase with permissions)
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_namespace WHERE nspname = 'auth') THEN
        DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
        CREATE TRIGGER on_auth_user_created
            AFTER INSERT ON auth.users
            FOR EACH ROW EXECUTE FUNCTION public.handle_new_auth_user();
    END IF;
END $$;

-- Enable Row Level Security (RLS) on all public tables
ALTER TABLE public.farms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.barns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pens ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_trail_logs ENABLE ROW LEVEL SECURITY;

-- Base RLS Policies
DROP POLICY IF EXISTS "Public authenticated users can view roles" ON public.roles;
CREATE POLICY "Public authenticated users can view roles"
    ON public.roles FOR SELECT TO authenticated USING (TRUE);

DROP POLICY IF EXISTS "Users can access their assigned farm" ON public.farms;
CREATE POLICY "Users can access their assigned farm"
    ON public.farms FOR ALL TO authenticated
    USING (id IN (SELECT farm_id FROM public.user_profiles WHERE id = auth.uid()));

DROP POLICY IF EXISTS "Users can access barns of their farm" ON public.barns;
CREATE POLICY "Users can access barns of their farm"
    ON public.barns FOR ALL TO authenticated
    USING (farm_id IN (SELECT farm_id FROM public.user_profiles WHERE id = auth.uid()));

DROP POLICY IF EXISTS "Users can access pens of their farm barns" ON public.pens;
CREATE POLICY "Users can access pens of their farm barns"
    ON public.pens FOR ALL TO authenticated
    USING (barn_id IN (
        SELECT b.id FROM public.barns b
        JOIN public.user_profiles p ON p.farm_id = b.farm_id
        WHERE p.id = auth.uid()
    ));

DROP POLICY IF EXISTS "Users can view and edit their own profile" ON public.user_profiles;
CREATE POLICY "Users can view and edit their own profile"
    ON public.user_profiles FOR ALL TO authenticated
    USING (id = auth.uid());
