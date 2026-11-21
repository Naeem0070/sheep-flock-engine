-- ============================================================================
-- Sprint 13 & 14 Migration: Sales Orders, ZATCA e-Invoicing & Adahi Reservations
-- ============================================================================

-- Ensure update trigger function exists (Self-contained & Idempotent)
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 1. العملاء والمسالخ والتجار (Customers)
CREATE TABLE IF NOT EXISTS public.customers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    farm_id UUID NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
    code VARCHAR(50) NOT NULL,
    name VARCHAR(150) NOT NULL,
    customer_type VARCHAR(30) NOT NULL CHECK (customer_type IN ('INDIVIDUAL_ADAHI', 'COMMERCIAL_BUTCHER', 'RESTAURANT', 'TRADER_WHOLESALE')),
    phone VARCHAR(30) NOT NULL,
    vat_number VARCHAR(50),
    national_id VARCHAR(50),
    city VARCHAR(50),
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    CONSTRAINT uq_farm_customer_code UNIQUE (farm_id, code)
);

-- 2. أوامر البيع ونقاط بيع المواشي (Sale Orders)
CREATE TABLE IF NOT EXISTS public.sale_orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    farm_id UUID NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
    order_number VARCHAR(50) NOT NULL,
    customer_id UUID REFERENCES public.customers(id) ON DELETE SET NULL,
    order_date TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    order_type VARCHAR(30) NOT NULL CHECK (order_type IN ('LIVE_HEAD_SALE', 'CARCASS_SLAUGHTER', 'ADAHI_RESERVATION')),
    status VARCHAR(30) NOT NULL DEFAULT 'COMPLETED' CHECK (status IN ('DRAFT', 'CONFIRMED', 'COMPLETED', 'CANCELLED')),
    subtotal_sar NUMERIC(10,2) NOT NULL,
    vat_rate_pct NUMERIC(5,2) NOT NULL DEFAULT 15.00,
    vat_amount_sar NUMERIC(10,2) NOT NULL,
    total_amount_sar NUMERIC(10,2) NOT NULL,
    payment_method VARCHAR(30) DEFAULT 'MADA' CHECK (payment_method IN ('CASH', 'MADA', 'BANK_TRANSFER', 'POST_DATED_CREDIT')),
    cashier_user_id UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    CONSTRAINT uq_farm_sale_order_num UNIQUE (farm_id, order_number)
);

-- 3. بنود أمر البيع والرؤوس المباعة (Sale Order Items)
CREATE TABLE IF NOT EXISTS public.sale_order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES public.sale_orders(id) ON DELETE CASCADE,
    animal_id UUID NOT NULL REFERENCES public.animals(id) ON DELETE RESTRICT,
    tag_id VARCHAR(50) NOT NULL,
    weight_kg NUMERIC(6,2) NOT NULL,
    price_per_kg NUMERIC(6,2),
    total_head_price_sar NUMERIC(8,2) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 4. الفواتير الإلكترونية ZATCA المرحلة 2 (Invoices)
CREATE TABLE IF NOT EXISTS public.invoices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    farm_id UUID NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
    order_id UUID NOT NULL REFERENCES public.sale_orders(id) ON DELETE CASCADE,
    invoice_number VARCHAR(50) NOT NULL,
    invoice_uuid UUID NOT NULL DEFAULT gen_random_uuid(),
    issue_date DATE NOT NULL DEFAULT CURRENT_DATE,
    issue_timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    invoice_type VARCHAR(30) NOT NULL CHECK (invoice_type IN ('TAX_INVOICE_B2B', 'SIMPLIFIED_B2C')),
    subtotal_sar NUMERIC(10,2) NOT NULL,
    vat_sar NUMERIC(10,2) NOT NULL,
    total_with_vat_sar NUMERIC(10,2) NOT NULL,
    zatca_previous_invoice_hash VARCHAR(64) NOT NULL,
    zatca_invoice_hash VARCHAR(64) NOT NULL,
    zatca_qr_code_base64 TEXT NOT NULL,
    zatca_cryptographic_stamp TEXT,
    zatca_submission_status VARCHAR(30) DEFAULT 'CLEARED' CHECK (status IN ('PENDING', 'REPORTED', 'CLEARED', 'REJECTED')),
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    CONSTRAINT uq_farm_invoice_num UNIQUE (farm_id, invoice_number)
);

-- 5. حجوزات الأضاحي الموسمية (Adahi Reservations)
CREATE TABLE IF NOT EXISTS public.adahi_reservations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    farm_id UUID NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
    reservation_code VARCHAR(50) NOT NULL,
    customer_id UUID REFERENCES public.customers(id) ON DELETE RESTRICT,
    animal_id UUID REFERENCES public.animals(id) ON DELETE SET NULL,
    sacrifice_season_year INT NOT NULL DEFAULT 2026,
    target_delivery_day VARCHAR(30) DEFAULT 'FIRST_DAY_EID' CHECK (target_delivery_day IN ('FIRST_DAY_EID', 'SECOND_DAY_EID', 'THIRD_DAY_EID')),
    packaging_preferences VARCHAR(50) DEFAULT 'FOUR_QUARTERS_BAGGED',
    deposit_amount_sar NUMERIC(8,2) NOT NULL DEFAULT 500.00,
    total_agreed_price_sar NUMERIC(8,2) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'CONFIRMED' CHECK (status IN ('CONFIRMED', 'SLAUGHTERED', 'DELIVERED', 'CANCELLED')),
    customer_whatsapp VARCHAR(30),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    CONSTRAINT uq_farm_adahi_code UNIQUE (farm_id, reservation_code)
);

-- Trigger: Ensure no animal under drug withdrawal is sold or slaughtered
CREATE OR REPLACE FUNCTION public.check_animal_withdrawal_before_sale()
RETURNS TRIGGER AS $$
DECLARE
    animal_health VARCHAR(40);
    animal_tag VARCHAR(50);
BEGIN
    SELECT health_status, tag_id INTO animal_health, animal_tag
    FROM public.animals
    WHERE id = NEW.animal_id;

    IF animal_health = 'WITHDRAWAL_RESTRICTED' THEN
        RAISE EXCEPTION 'حظر بيع إلزامي: الحيوان % خاضع لفترة تحريم دوائي لم تنتهِ بعد! البيع والذبح محظور قانونياً وصحياً.', animal_tag;
    END IF;

    -- Update animal status to SOLD
    UPDATE public.animals
    SET status = 'SOLD',
        updated_at = NOW()
    WHERE id = NEW.animal_id;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_sale_withdrawal_guard ON public.sale_order_items;
CREATE TRIGGER trg_sale_withdrawal_guard
    BEFORE INSERT ON public.sale_order_items
    FOR EACH ROW EXECUTE FUNCTION public.check_animal_withdrawal_before_sale();

-- Enable RLS
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sale_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sale_order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.adahi_reservations ENABLE ROW LEVEL SECURITY;

-- RLS Policies
DROP POLICY IF EXISTS customers_isolation ON public.customers;
CREATE POLICY customers_isolation ON public.customers
    FOR ALL TO authenticated
    USING (farm_id IN (SELECT farm_id FROM public.user_profiles WHERE id = auth.uid()))
    WITH CHECK (farm_id IN (SELECT farm_id FROM public.user_profiles WHERE id = auth.uid()));

DROP POLICY IF EXISTS sales_isolation ON public.sale_orders;
CREATE POLICY sales_isolation ON public.sale_orders
    FOR ALL TO authenticated
    USING (farm_id IN (SELECT farm_id FROM public.user_profiles WHERE id = auth.uid()))
    WITH CHECK (farm_id IN (SELECT farm_id FROM public.user_profiles WHERE id = auth.uid()));

DROP POLICY IF EXISTS invoices_isolation ON public.invoices;
CREATE POLICY invoices_isolation ON public.invoices
    FOR ALL TO authenticated
    USING (farm_id IN (SELECT farm_id FROM public.user_profiles WHERE id = auth.uid()))
    WITH CHECK (farm_id IN (SELECT farm_id FROM public.user_profiles WHERE id = auth.uid()));

DROP POLICY IF EXISTS adahi_isolation ON public.adahi_reservations;
CREATE POLICY adahi_isolation ON public.adahi_reservations
    FOR ALL TO authenticated
    USING (farm_id IN (SELECT farm_id FROM public.user_profiles WHERE id = auth.uid()))
    WITH CHECK (farm_id IN (SELECT farm_id FROM public.user_profiles WHERE id = auth.uid()));
