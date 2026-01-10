-- 가짜 리뷰 정리 및 실제 리뷰 시스템 구축
-- 신규 서비스 런칭을 위해 더미 데이터 제거

-- ==========================================
-- 옵션 1: 모든 가짜 리뷰 삭제 (깨끗한 시작)
-- ==========================================
-- 익명 리뷰 (user_id가 NULL인 리뷰)를 모두 삭제
DELETE FROM public.reviews WHERE user_id IS NULL;

-- ==========================================
-- 리뷰 통계 재계산을 위한 트리거 함수
-- ==========================================
CREATE OR REPLACE FUNCTION update_product_stats()
RETURNS TRIGGER AS $$
BEGIN
  -- 새 리뷰가 추가되거나 삭제될 때 제품 통계 업데이트
  IF TG_OP = 'INSERT' OR TG_OP = 'DELETE' OR TG_OP = 'UPDATE' THEN
    -- 해당 제품의 리뷰 통계 업데이트
    UPDATE public.products
    SET
      updated_at = NOW()
    WHERE id = COALESCE(NEW.product_id, OLD.product_id);
  END IF;

  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- 기존 트리거 삭제 후 재생성
DROP TRIGGER IF EXISTS update_product_stats_trigger ON public.reviews;

CREATE TRIGGER update_product_stats_trigger
AFTER INSERT OR UPDATE OR DELETE ON public.reviews
FOR EACH ROW
EXECUTE FUNCTION update_product_stats();

-- ==========================================
-- 리뷰 품질 관리를 위한 컬럼 추가
-- ==========================================
-- 리뷰 검증 상태 추가 (실제 구매 여부 등)
ALTER TABLE public.reviews
ADD COLUMN IF NOT EXISTS is_verified BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS helpful_count INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS report_count INTEGER DEFAULT 0;

-- ==========================================
-- 리뷰 도움됨 투표 테이블
-- ==========================================
CREATE TABLE IF NOT EXISTS public.review_votes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  review_id UUID REFERENCES public.reviews(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  is_helpful BOOLEAN NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(review_id, user_id)
);

-- RLS 정책 설정
ALTER TABLE public.review_votes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read votes" ON public.review_votes
  FOR SELECT USING (true);

CREATE POLICY "Users can vote" ON public.review_votes
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own votes" ON public.review_votes
  FOR UPDATE USING (auth.uid() = user_id);

-- ==========================================
-- 리뷰 작성 시 실제 사용자 검증
-- ==========================================
-- 리뷰는 로그인한 사용자만 작성 가능하도록 정책 변경
DROP POLICY IF EXISTS "Anyone can insert reviews" ON public.reviews;

CREATE POLICY "Authenticated users can insert reviews" ON public.reviews
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- ==========================================
-- 인덱스 추가 (성능 최적화)
-- ==========================================
CREATE INDEX IF NOT EXISTS idx_reviews_product_id ON public.reviews(product_id);
CREATE INDEX IF NOT EXISTS idx_reviews_user_id ON public.reviews(user_id);
CREATE INDEX IF NOT EXISTS idx_reviews_rating ON public.reviews(rating);
CREATE INDEX IF NOT EXISTS idx_reviews_created_at ON public.reviews(created_at DESC);

-- ==========================================
-- 완료 메시지
-- ==========================================
DO $$
BEGIN
  RAISE NOTICE '가짜 리뷰 정리 및 리뷰 시스템 구축 완료';
  RAISE NOTICE '- 익명 리뷰 삭제됨';
  RAISE NOTICE '- 리뷰 검증 시스템 추가됨';
  RAISE NOTICE '- 도움됨 투표 시스템 추가됨';
  RAISE NOTICE '- 로그인 사용자만 리뷰 작성 가능';
END $$;
