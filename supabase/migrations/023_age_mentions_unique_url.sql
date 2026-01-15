-- ============================================
-- 연령 언급 테이블 중복 URL 방지
-- ============================================

-- 1. 중복 데이터 정리 (가장 최신 것만 유지)
DELETE FROM public.product_age_mentions
WHERE id NOT IN (
    SELECT DISTINCT ON (source_url, mentioned_age_months) id
    FROM public.product_age_mentions
    ORDER BY source_url, mentioned_age_months, created_at DESC
);

-- 2. source_url + mentioned_age_months 복합 unique constraint 추가
-- (같은 URL에서 다른 연령이 언급될 수 있으므로)
CREATE UNIQUE INDEX IF NOT EXISTS idx_age_mentions_url_age_unique
    ON public.product_age_mentions(source_url, mentioned_age_months);

COMMENT ON INDEX public.idx_age_mentions_url_age_unique IS '동일 URL에서 동일 연령 언급 중복 방지';
