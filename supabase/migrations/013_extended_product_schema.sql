-- 제품 테이블 확장: 외부 소스 및 가격 정보 추가
ALTER TABLE public.products
ADD COLUMN IF NOT EXISTS external_id VARCHAR(255),
ADD COLUMN IF NOT EXISTS external_source VARCHAR(50),
ADD COLUMN IF NOT EXISTS lowest_price INTEGER,
ADD COLUMN IF NOT EXISTS highest_price INTEGER,
ADD COLUMN IF NOT EXISTS price_updated_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS safety_cert_number VARCHAR(100),
ADD COLUMN IF NOT EXISTS safety_cert_type VARCHAR(50),
ADD COLUMN IF NOT EXISTS manufacturer VARCHAR(255),
ADD COLUMN IF NOT EXISTS origin_country VARCHAR(100),
ADD COLUMN IF NOT EXISTS affiliate_url TEXT;

-- 외부 소스 인덱스
CREATE INDEX IF NOT EXISTS idx_products_external
ON products(external_source, external_id);

-- 가격 인덱스
CREATE INDEX IF NOT EXISTS idx_products_price
ON products(lowest_price);

-- 가격 히스토리 테이블
CREATE TABLE IF NOT EXISTS public.price_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    external_source VARCHAR(50),
    lowest_price INTEGER NOT NULL,
    highest_price INTEGER,
    mall_name VARCHAR(255),
    product_url TEXT,
    recorded_at TIMESTAMPTZ DEFAULT NOW()
);

-- 가격 히스토리 인덱스
CREATE INDEX IF NOT EXISTS idx_price_history_product
ON price_history(product_id, recorded_at DESC);

CREATE INDEX IF NOT EXISTS idx_price_history_recorded
ON price_history(recorded_at DESC);

-- RLS 정책 (가격 히스토리는 모두 조회 가능)
ALTER TABLE price_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view price history"
ON price_history FOR SELECT
USING (true);

-- 트렌드 테이블 (육아 커뮤니티 인기 키워드 추적용)
CREATE TABLE IF NOT EXISTS public.trends (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    keyword VARCHAR(255) NOT NULL,
    category VARCHAR(50),
    mention_count INTEGER DEFAULT 0,
    sentiment_score FLOAT, -- -1 (부정) ~ 1 (긍정)
    source VARCHAR(100), -- 'naver_cafe', 'momsdiary', etc.
    period_start DATE NOT NULL,
    period_end DATE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 트렌드 인덱스
CREATE INDEX IF NOT EXISTS idx_trends_keyword
ON trends(keyword, period_start DESC);

CREATE INDEX IF NOT EXISTS idx_trends_category
ON trends(category, period_start DESC);

-- RLS 정책 (트렌드는 모두 조회 가능)
ALTER TABLE trends ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view trends"
ON trends FOR SELECT
USING (true);

-- 코멘트 추가
COMMENT ON COLUMN products.external_id IS '외부 API에서 제공하는 제품 ID';
COMMENT ON COLUMN products.external_source IS '외부 소스 (naver, coupang, danawa 등)';
COMMENT ON COLUMN products.lowest_price IS '최저가 (원)';
COMMENT ON COLUMN products.highest_price IS '최고가 (원)';
COMMENT ON COLUMN products.price_updated_at IS '가격 정보 마지막 갱신 시점';
COMMENT ON COLUMN products.safety_cert_number IS 'KC인증번호';
COMMENT ON COLUMN products.affiliate_url IS '어필리에이트 링크';

COMMENT ON TABLE price_history IS '제품 가격 변동 기록';
COMMENT ON TABLE trends IS '육아 커뮤니티 인기 키워드 트렌드';
