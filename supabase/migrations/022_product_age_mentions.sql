-- ============================================
-- 제품별 연령 언급 데이터
-- 블로그/카페에서 수집한 연령 언급 정보
-- ============================================

-- 연령 언급 테이블
CREATE TABLE IF NOT EXISTS public.product_age_mentions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID REFERENCES public.products(id) ON DELETE CASCADE,
    product_name TEXT NOT NULL,  -- 제품명 (product_id가 없을 때 매칭용)

    -- 언급 소스
    source_type VARCHAR(20) NOT NULL CHECK (source_type IN ('blog', 'cafe', 'shopping_review', 'youtube')),
    source_url TEXT,
    source_title TEXT,

    -- 연령 정보
    mentioned_age_months INT NOT NULL CHECK (mentioned_age_months >= 0 AND mentioned_age_months <= 144),
    age_expression TEXT NOT NULL,  -- 원본 표현 ("36개월", "3세", "돌아기" 등)
    mention_context TEXT,  -- 주변 문맥 (50자 정도)

    -- 감성/만족도
    sentiment FLOAT CHECK (sentiment >= -1 AND sentiment <= 1),  -- -1: 부정, 0: 중립, 1: 긍정
    is_recommendation BOOLEAN DEFAULT false,  -- 추천 여부

    -- 메타데이터
    collected_at TIMESTAMPTZ DEFAULT NOW(),
    source_date DATE,  -- 원본 작성일

    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 인덱스
CREATE INDEX IF NOT EXISTS idx_age_mentions_product_id
    ON public.product_age_mentions(product_id);
CREATE INDEX IF NOT EXISTS idx_age_mentions_product_name
    ON public.product_age_mentions(product_name);
CREATE INDEX IF NOT EXISTS idx_age_mentions_age
    ON public.product_age_mentions(mentioned_age_months);
CREATE INDEX IF NOT EXISTS idx_age_mentions_source_type
    ON public.product_age_mentions(source_type);

-- 제품별 연령 분포 집계 뷰
CREATE OR REPLACE VIEW public.product_age_distribution AS
SELECT
    product_id,
    product_name,
    mentioned_age_months,
    COUNT(*) as mention_count,
    AVG(sentiment) as avg_sentiment,
    SUM(CASE WHEN is_recommendation THEN 1 ELSE 0 END) as recommendation_count
FROM public.product_age_mentions
GROUP BY product_id, product_name, mentioned_age_months;

-- 제품별 연령 요약 뷰 (가장 많이 언급된 연령대)
CREATE OR REPLACE VIEW public.product_age_summary AS
SELECT
    product_id,
    product_name,
    COUNT(*) as total_mentions,
    MIN(mentioned_age_months) as min_age_months,
    MAX(mentioned_age_months) as max_age_months,
    -- 최빈 연령대 (6개월 단위로 그룹화)
    MODE() WITHIN GROUP (ORDER BY (mentioned_age_months / 6) * 6) as most_mentioned_age_group,
    AVG(sentiment) as avg_sentiment,
    ROUND(AVG(mentioned_age_months)::numeric, 0) as avg_age_months
FROM public.product_age_mentions
GROUP BY product_id, product_name;

-- RLS 정책
ALTER TABLE public.product_age_mentions ENABLE ROW LEVEL SECURITY;

-- 모든 사용자가 읽기 가능
CREATE POLICY "Anyone can read age mentions"
    ON public.product_age_mentions
    FOR SELECT
    USING (true);

-- 인증된 사용자만 추가 가능 (관리자 또는 시스템)
CREATE POLICY "Authenticated users can insert age mentions"
    ON public.product_age_mentions
    FOR INSERT
    WITH CHECK (true);  -- 실제로는 service_role만 사용 예정

COMMENT ON TABLE public.product_age_mentions IS '블로그/카페에서 수집한 제품별 연령 언급 데이터';
COMMENT ON COLUMN public.product_age_mentions.mentioned_age_months IS '언급된 연령 (개월 단위, 0-144)';
COMMENT ON COLUMN public.product_age_mentions.age_expression IS '원본 연령 표현 (예: "36개월", "3세", "돌아기")';
