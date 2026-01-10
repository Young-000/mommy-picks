-- 제품 상세 정보 확장 (성분, 유해물질, 스펙)

-- 제품 성분/소재 테이블
CREATE TABLE IF NOT EXISTS public.product_materials (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    material_name VARCHAR(255) NOT NULL,
    material_type VARCHAR(50), -- 'main', 'sub', 'coating' 등
    percentage FLOAT, -- 성분 함유율 (%)
    is_organic BOOLEAN DEFAULT false, -- 유기농 여부
    is_eco_friendly BOOLEAN DEFAULT false, -- 친환경 여부
    certifications TEXT[], -- 관련 인증 (GOTS, OEKO-TEX 등)
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 유해물질 검사 결과 테이블
CREATE TABLE IF NOT EXISTS public.product_safety_tests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    test_type VARCHAR(100) NOT NULL, -- 'heavy_metal', 'phthalate', 'formaldehyde' 등
    test_name VARCHAR(255) NOT NULL, -- 검사 항목명
    result VARCHAR(50) NOT NULL, -- 'pass', 'fail', 'not_tested'
    measured_value FLOAT, -- 측정값
    standard_value FLOAT, -- 기준값
    unit VARCHAR(20), -- 단위 (ppm, mg/kg 등)
    test_date DATE,
    test_institution VARCHAR(255), -- 검사 기관
    certificate_url TEXT, -- 인증서 URL
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 제품 스펙/사양 테이블
CREATE TABLE IF NOT EXISTS public.product_specs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    spec_name VARCHAR(100) NOT NULL, -- '크기', '무게', '용량' 등
    spec_value VARCHAR(255) NOT NULL,
    spec_unit VARCHAR(20), -- 단위
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 인덱스
CREATE INDEX IF NOT EXISTS idx_product_materials_product
ON product_materials(product_id);

CREATE INDEX IF NOT EXISTS idx_product_safety_tests_product
ON product_safety_tests(product_id);

CREATE INDEX IF NOT EXISTS idx_product_specs_product
ON product_specs(product_id, display_order);

-- RLS 정책
ALTER TABLE product_materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_safety_tests ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_specs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view product materials"
ON product_materials FOR SELECT USING (true);

CREATE POLICY "Anyone can view product safety tests"
ON product_safety_tests FOR SELECT USING (true);

CREATE POLICY "Anyone can view product specs"
ON product_specs FOR SELECT USING (true);

-- 제품 테이블에 요약 정보 컬럼 추가
ALTER TABLE public.products
ADD COLUMN IF NOT EXISTS has_organic_cert BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS has_safety_test BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS material_summary VARCHAR(500),
ADD COLUMN IF NOT EXISTS warning_notes TEXT;

-- 코멘트
COMMENT ON TABLE product_materials IS '제품 소재/성분 정보';
COMMENT ON TABLE product_safety_tests IS '유해물질 검사 결과';
COMMENT ON TABLE product_specs IS '제품 스펙/사양';
COMMENT ON COLUMN products.has_organic_cert IS '유기농 인증 보유 여부';
COMMENT ON COLUMN products.has_safety_test IS '유해물질 검사 완료 여부';
COMMENT ON COLUMN products.material_summary IS '주요 소재 요약 (예: 100% 유기농 면)';
COMMENT ON COLUMN products.warning_notes IS '주의사항/경고 문구';
