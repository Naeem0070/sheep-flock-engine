-- ========================================================================
-- Sheep Farm ERP - Founding Herd Migration & Database Population
-- سبرينت تأسيس القطيع: 400 نعجة عواسي ولودة + 16 كبش فحل (نسبة التلقيح 1:25)
-- ========================================================================

BEGIN;

-- 1. التأكد من وجود المزرعة الرئيسية الافتراضية
INSERT INTO public.farms (
    id,
    name,
    code,
    commercial_reg_no,
    vat_number,
    location_name,
    latitude,
    longitude,
    total_area_hectares,
    is_active
) VALUES (
    '11111111-1111-1111-1111-111111111111'::uuid,
    'مزرعة الريان النموذجية للأغنام',
    'RYN-01',
    '1010789456',
    '300098765400003',
    'منطقة القصيم - عنيزة',
    26.0853000,
    43.9936000,
    45.50,
    TRUE
)
ON CONFLICT (code) DO UPDATE 
SET is_active = TRUE;

-- 2. إدراج سلالة العواسي (النعيمي البلدي الأصيل)
INSERT INTO public.breeds (
    id,
    code,
    name_ar,
    name_en,
    origin_country,
    avg_birth_weight,
    avg_weaning_weight,
    avg_mature_weight_ram,
    avg_mature_weight_ewe,
    twinning_rate_pct,
    estrus_cycle_days,
    gestation_days,
    description
) VALUES (
    'b0000000-0000-0000-0000-000000000001'::uuid,
    'AWASSI',
    'نعيمي بلدي (عواسي محلي)',
    'Awassi / Naeemi',
    'SA',
    4.20,
    24.50,
    90.00,
    60.00,
    15.00,
    17,
    152,
    'سلالة العواسي النقي التأسيسية - أمهات ولودة وفحول معتمدة لإنتاج اللحم ومقاومة البيئة الصحراوية'
)
ON CONFLICT (code) DO UPDATE 
SET name_ar = EXCLUDED.name_ar,
    avg_mature_weight_ram = EXCLUDED.avg_mature_weight_ram,
    avg_mature_weight_ewe = EXCLUDED.avg_mature_weight_ewe;

-- 3. إدراج وتحديث العنابر الرئيسية
INSERT INTO public.barns (
    id,
    farm_id,
    name,
    barn_code,
    barn_type,
    area_sqm,
    max_capacity_heads,
    has_cooling_fans,
    has_foggers,
    notes
) VALUES 
('ba111111-1111-1111-1111-111111111111'::uuid, '11111111-1111-1111-1111-111111111111'::uuid, 'عنبر الأمهات والتناسل الرئيسي', 'BARN-A1', 'BREEDING', 1600.00, 600, TRUE, TRUE, 'مخصص للقطيع التأسيسي (400 نعجة ولودة + 16 كبش) مقسمة على 16 بنّة بنسبة 1:25'),
('ba222222-2222-2222-2222-222222222222'::uuid, '11111111-1111-1111-1111-111111111111'::uuid, 'عنبر الولادات والرضاعة المكثفة', 'BARN-B1', 'MATERNITY', 800.00, 300, TRUE, TRUE, 'مجهز بحظائر ولادة فردية وبنك لبأ ومراقبة حرارية لاستقبال مواسم الولادة القادمة'),
('ba333333-3333-3333-3333-333333333333'::uuid, '11111111-1111-1111-1111-111111111111'::uuid, 'عنبر التسمين التجاري المغلق', 'BARN-C1', 'FATTENING', 1500.00, 1000, TRUE, FALSE, 'مخصص لأفواج طليان التسمين المركز بعد مرحلة الفطام'),
('ba444444-4444-4444-4444-444444444444'::uuid, '11111111-1111-1111-1111-111111111111'::uuid, 'عنبر العزل والحجر الصحي الطرفي', 'BARN-Q1', 'QUARANTINE', 400.00, 100, TRUE, FALSE, 'مخصص لاستقبال الحالات المشتبه بها وإجراءات الأمن الحيوي')
ON CONFLICT (farm_id, barn_code) DO UPDATE
SET notes = EXCLUDED.notes,
    area_sqm = EXCLUDED.area_sqm,
    max_capacity_heads = EXCLUDED.max_capacity_heads;

-- 4. إدراج 16 حظيرة فرعية (Pens) لعنبر التناسل A1 (توزيع 25 نعجة + 1 كبش لكل حظيرة)
INSERT INTO public.pens (
    id,
    barn_id,
    pen_code,
    target_category,
    area_sqm,
    capacity_heads,
    current_occupancy,
    is_quarantine,
    notes
)
SELECT 
    ('c1111111-1111-1111-1111-' || LPAD(s::text, 12, '0'))::uuid,
    'ba111111-1111-1111-1111-111111111111'::uuid,
    'PEN-A1-' || LPAD(s::text, 2, '0'),
    'BREEDING',
    80.00,
    35,
    26,
    FALSE,
    'مجموعة التلقيح الطبيعي رقم ' || LPAD(s::text, 2, '0') || ': فحل عواسي معتمد مع 25 نعجة ولودة (نسبة 1:25)'
FROM generate_series(1, 16) AS s
ON CONFLICT (barn_id, pen_code) DO UPDATE
SET current_occupancy = 26,
    capacity_heads = 35,
    notes = EXCLUDED.notes;

-- 5. إدراج دفعة / فوج القطيع التأسيسي (Batch)
INSERT INTO public.batches (
    id,
    farm_id,
    code,
    name,
    batch_type,
    status,
    pen_id,
    start_date,
    initial_head_count,
    current_head_count,
    target_avg_weight,
    notes
) VALUES (
    'ea111111-1111-1111-1111-000000000001'::uuid,
    '11111111-1111-1111-1111-111111111111'::uuid,
    'BATCH-FOUNDING-2026',
    'فوج القطيع التأسيسي - سلالة العواسي (400 نعجة ولودة + 16 كبش)',
    'BREEDING',
    'ACTIVE',
    'c1111111-1111-1111-1111-000000000001'::uuid,
    '2026-11-01',
    416,
    416,
    62.00,
    'القطيع التأسيسي المعتمد لسلالة العواسي (النعيمي الأصيل) - جاهز لموسم التلقيح الطبيعي 1:25'
)
ON CONFLICT (farm_id, code) DO UPDATE 
SET current_head_count = 416,
    initial_head_count = 416,
    status = 'ACTIVE';

-- 6. إدراج 16 فحل وكبش عواسي (Breeding Rams)
INSERT INTO public.animals (
    id,
    farm_id,
    tag_id,
    rfid_code,
    name,
    sex,
    breed_id,
    birth_date,
    birth_weight_kg,
    current_weight_kg,
    birth_type,
    current_pen_id,
    batch_id,
    status,
    health_status,
    inbreeding_coefficient_f,
    is_quarantine,
    passport_data
)
SELECT 
    ('a1000000-0000-0000-0000-' || LPAD(s::text, 12, '0'))::uuid,
    '11111111-1111-1111-1111-111111111111'::uuid,
    'AW-RAM-' || LPAD(s::text, 3, '0'),
    '982000001000' || LPAD(s::text, 3, '0'),
    'فحل عواسي تأسيسي ' || s::text,
    'MALE',
    'b0000000-0000-0000-0000-000000000001'::uuid,
    '2024-11-15'::date,
    4.50,
    ROUND((88.0 + (s % 5) * 1.5)::numeric, 1),
    'SINGLE',
    ('c1111111-1111-1111-1111-' || LPAD(s::text, 12, '0'))::uuid,
    'ea111111-1111-1111-1111-000000000001'::uuid,
    'ACTIVE',
    'HEALTHY',
    0.0000,
    FALSE,
    jsonb_build_object(
        'color', 'أبيض برأس كستنائي (عواسي نقي)',
        'distinguishing_marks', 'قرون متناسقة، كيس صفن سليم (محيط 36 سم)، فحص كفاءة تناسلية BSE سليم',
        'bcs_score', 3.5,
        'last_weighing_date', '2026-11-20',
        'vaccination_status', 'محصن بالكامل (تسمم دموي، معوي، طاعون مجترات، حمى قلاعية)'
    )
FROM generate_series(1, 16) AS s
ON CONFLICT (farm_id, tag_id) DO UPDATE
SET current_weight_kg = EXCLUDED.current_weight_kg,
    status = 'ACTIVE',
    health_status = 'HEALTHY';

-- 7. إدراج 400 نعجة عواسي ولودة (Fertile Awassi Ewes)
INSERT INTO public.animals (
    id,
    farm_id,
    tag_id,
    rfid_code,
    name,
    sex,
    breed_id,
    birth_date,
    birth_weight_kg,
    current_weight_kg,
    birth_type,
    current_pen_id,
    batch_id,
    status,
    health_status,
    inbreeding_coefficient_f,
    is_quarantine,
    passport_data
)
SELECT 
    ('a2000000-0000-0000-0000-' || LPAD(s::text, 12, '0'))::uuid,
    '11111111-1111-1111-1111-111111111111'::uuid,
    'AW-EWE-' || LPAD(s::text, 3, '0'),
    '982000002000' || LPAD(s::text, 3, '0'),
    'نعجة عواسي ولودة ' || s::text,
    'FEMALE',
    'b0000000-0000-0000-0000-000000000001'::uuid,
    '2025-01-10'::date,
    4.10,
    ROUND((55.0 + (s % 10) * 0.9)::numeric, 1),
    CASE WHEN (s % 7 = 0) THEN 'TWIN' ELSE 'SINGLE' END,
    ('c1111111-1111-1111-1111-' || LPAD(((s - 1) / 25 + 1)::text, 12, '0'))::uuid,
    'ea111111-1111-1111-1111-000000000001'::uuid,
    'ACTIVE',
    'HEALTHY',
    0.0000,
    FALSE,
    jsonb_build_object(
        'color', 'أبيض برأس بني / أحمر عواسي',
        'distinguishing_marks', 'ضرع إسفنجي متماثل، أسنان سليمة، جاهزية للتلقيح (ولودة)',
        'bcs_score', CASE WHEN (s % 2 = 0) THEN 3.50 ELSE 3.25 END,
        'last_weighing_date', '2026-11-20',
        'vaccination_status', 'محصن بالكامل (تسمم دموي، معوي، طاعون مجترات، حمى قلاعية)'
    )
FROM generate_series(1, 400) AS s
ON CONFLICT (farm_id, tag_id) DO UPDATE
SET current_weight_kg = EXCLUDED.current_weight_kg,
    status = 'ACTIVE',
    health_status = 'HEALTHY';

-- 8. تفعيل سياسات القراءة العامة للبيانات عبر تطبيق الويب
DROP POLICY IF EXISTS animals_read_all ON public.animals;
CREATE POLICY animals_read_all ON public.animals FOR SELECT USING (true);

DROP POLICY IF EXISTS barns_read_all ON public.barns;
CREATE POLICY barns_read_all ON public.barns FOR SELECT USING (true);

DROP POLICY IF EXISTS pens_read_all ON public.pens;
CREATE POLICY pens_read_all ON public.pens FOR SELECT USING (true);

DROP POLICY IF EXISTS batches_read_all ON public.batches;
CREATE POLICY batches_read_all ON public.batches FOR SELECT USING (true);

DROP POLICY IF EXISTS breeds_read_all ON public.breeds;
CREATE POLICY breeds_read_all ON public.breeds FOR SELECT USING (true);

DROP POLICY IF EXISTS farms_read_all ON public.farms;
CREATE POLICY farms_read_all ON public.farms FOR SELECT USING (true);

COMMIT;
