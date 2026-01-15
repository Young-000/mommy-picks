-- ============================================
-- 분석된 제품 수 조회 RPC 함수
-- ============================================

CREATE OR REPLACE FUNCTION public.get_analyzed_product_count()
RETURNS INTEGER
LANGUAGE sql
STABLE
AS $$
  SELECT COUNT(DISTINCT product_id)::INTEGER
  FROM public.product_age_mentions
  WHERE product_id IS NOT NULL;
$$;

COMMENT ON FUNCTION public.get_analyzed_product_count() IS '연령 언급 데이터가 수집된 고유 제품 수 반환';
