-- ========================================================================
-- Sheep Farm ERP - Comprehensive Seed Data (Sprint 1)
-- Default Farm, Barns, Pens, Roles, and Baseline Reference Configuration
-- ========================================================================

-- 1. Insert Standard System Roles
INSERT INTO public.roles (id, role_code, title_ar, description, permissions_json) VALUES
('a0000000-0000-0000-0000-000000000001', 'OWNER', 'المشرف العام / مالك المشروع', 'صلاحيات كاملة على كافة المزارع والبيانات المالية والتشغيلية واعتماد الإقفالات', '{"all": true, "finance": true, "simulation": true, "sign_off": true}'::jsonb),
('a0000000-0000-0000-0000-000000000002', 'MANAGER', 'مدير المزرعة / المهندس الزراعي', 'إدارة الحظائر، مجموعات التلقيح، التغذية، والمحاصيل الحقلية', '{"livestock": "write", "breeding": "write", "feed": "write", "facilities": "write"}'::jsonb),
('a0000000-0000-0000-0000-000000000003', 'VET', 'طبيب المزرعة البيطري', 'إدارة العيادة، قفل التحريم الدوائي، فحص السونار، وتوثيق النفوق', '{"health": "write", "withdrawal_override": false, "mortality": "write", "ultrasound": "write"}'::jsonb),
('a0000000-0000-0000-0000-000000000004', 'FEED_SUPERVISOR', 'مسؤول التغذية والمستودعات', 'صرف الأعلاف، خلطات العلائق، ومطابقة جرد المستودعات', '{"feed": "write", "warehouse": "write", "shrinkage": "write"}'::jsonb),
('a0000000-0000-0000-0000-000000000005', 'ACCOUNTANT', 'المحاسب المالي', 'الفواتير الضريبية ZATCA، مبيعات المواشي، تقييم الأصول IAS 41، والزكاة', '{"sales": "write", "invoices": "write", "accounting": "write", "zakat": "read"}'::jsonb),
('a0000000-0000-0000-0000-000000000006', 'HERDSMAN', 'فني الحظيرة / الراعي الميداني', 'تسجيل الولادات والتوزين وتأكيد الوجبات عبر تطبيق الجوال الميداني', '{"mobile_entry": true, "weighing": "write", "lambing": "write", "financial_masked": true}'::jsonb)
ON CONFLICT (role_code) DO UPDATE 
SET title_ar = EXCLUDED.title_ar, permissions_json = EXCLUDED.permissions_json;

-- 2. Insert Default Model Farm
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
    '11111111-1111-1111-1111-111111111111',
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
ON CONFLICT (code) DO NOTHING;

-- 3. Insert Barns (العنابر الرئيسية)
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
('b1111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111', 'عنبر الأمهات والتناسل الرئيسي', 'BARN-A1', 'BREEDING', 1200.00, 600, TRUE, TRUE, 'مخصص للأمهات البالغة ومجموعات التلقيح الطبيعي والمكثف'),
('b2222222-2222-2222-2222-222222222222', '11111111-1111-1111-1111-111111111111', 'عنبر الولادات والرضاعة المكثفة', 'BARN-B1', 'MATERNITY', 800.00, 300, TRUE, TRUE, 'مجهز بحظائر ولادة فردية وبنك لبأ ومراقبة حرارية'),
('b3333333-3333-3333-3333-333333333333', '11111111-1111-1111-1111-111111111111', 'عنبر التسمين التجاري المغلق', 'BARN-C1', 'FATTENING', 1500.00, 1000, TRUE, FALSE, 'مخصص لطليان التسمين المركز حتى بلوغ وزن البيع الاقتصادي'),
('b4444444-4444-4444-4444-444444444444', '11111111-1111-1111-1111-111111111111', 'عنبر العزل والحجر الصحي الطرفي', 'BARN-Q1', 'QUARANTINE', 400.00, 100, TRUE, FALSE, 'مخصص لاستقبال المشتريات الجديدة وحجر الحالات المشتبه بها')
ON CONFLICT (farm_id, barn_code) DO NOTHING;

-- 4. Insert Pens (البنّات والحظائر الفرعية)
INSERT INTO public.pens (
    id,
    barn_id,
    pen_code,
    target_category,
    area_sqm,
    capacity_heads,
    current_occupancy,
    is_quarantine
) VALUES 
-- عنبر الأمهات A1
('p1111111-1111-1111-1111-111111111101', 'b1111111-1111-1111-1111-111111111111', 'PEN-A1-01', 'BREEDING', 200.00, 100, 85, FALSE),
('p1111111-1111-1111-1111-111111111102', 'b1111111-1111-1111-1111-111111111111', 'PEN-A1-02', 'BREEDING', 200.00, 100, 92, FALSE),
('p1111111-1111-1111-1111-111111111103', 'b1111111-1111-1111-1111-111111111111', 'PEN-A1-03', 'PREGNANT_LATE', 250.00, 120, 110, FALSE),
('p1111111-1111-1111-1111-111111111104', 'b1111111-1111-1111-1111-111111111111', 'PEN-A1-04', 'RAMS', 150.00, 40, 24, FALSE),

-- عنبر الولادات B1
('p2222222-2222-2222-2222-222222222201', 'b2222222-2222-2222-2222-222222222222', 'PEN-B1-MAT01', 'NURSING', 120.00, 50, 42, FALSE),
('p2222222-2222-2222-2222-222222222202', 'b2222222-2222-2222-2222-222222222222', 'PEN-B1-MAT02', 'NURSING', 120.00, 50, 38, FALSE),
('p2222222-2222-2222-2222-222222222203', 'b2222222-2222-2222-2222-222222222222', 'PEN-B1-WEAN', 'WEANED_GROWING', 180.00, 90, 75, FALSE),

-- عنبر التسمين C1
('p3333333-3333-3333-3333-333333333301', 'b3333333-3333-3333-3333-333333333333', 'PEN-C1-FAT01', 'FATTENING', 300.00, 200, 195, FALSE),
('p3333333-3333-3333-3333-333333333302', 'b3333333-3333-3333-3333-333333333333', 'PEN-C1-FAT02', 'FATTENING', 300.00, 200, 180, FALSE),
('p3333333-3333-3333-3333-333333333303', 'b3333333-3333-3333-3333-333333333333', 'PEN-C1-FINISH', 'FATTENING', 300.00, 200, 160, FALSE),

-- عنبر الحجر الصحي Q1
('p4444444-4444-4444-4444-444444444401', 'b4444444-4444-4444-4444-444444444444', 'PEN-Q1-ISO01', 'QUARANTINE', 100.00, 30, 8, TRUE),
('p4444444-4444-4444-4444-444444444402', 'b4444444-4444-4444-4444-444444444444', 'PEN-Q1-ISO02', 'QUARANTINE', 100.00, 30, 0, TRUE)
ON CONFLICT (barn_id, pen_code) DO NOTHING;
