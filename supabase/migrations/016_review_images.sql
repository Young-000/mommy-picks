-- 리뷰 이미지 테이블 추가
-- 리뷰당 최대 5개 이미지 업로드 가능

CREATE TABLE IF NOT EXISTS public.review_images (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    review_id UUID NOT NULL REFERENCES reviews(id) ON DELETE CASCADE,
    image_url TEXT NOT NULL,
    thumbnail_url TEXT,
    alt_text VARCHAR(255),
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 인덱스
CREATE INDEX IF NOT EXISTS idx_review_images_review
ON review_images(review_id, display_order);

-- RLS 정책
ALTER TABLE review_images ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view review images"
ON review_images FOR SELECT
USING (true);

CREATE POLICY "Users can add images to own reviews"
ON review_images FOR INSERT
WITH CHECK (
    EXISTS (
        SELECT 1 FROM reviews
        WHERE reviews.id = review_images.review_id
        AND reviews.user_id = auth.uid()
    )
);

CREATE POLICY "Users can delete own review images"
ON review_images FOR DELETE
USING (
    EXISTS (
        SELECT 1 FROM reviews
        WHERE reviews.id = review_images.review_id
        AND reviews.user_id = auth.uid()
    )
);

-- 리뷰 테이블에 이미지 관련 컬럼 추가
ALTER TABLE public.reviews
ADD COLUMN IF NOT EXISTS has_images BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS image_count INTEGER DEFAULT 0;

-- 코멘트
COMMENT ON TABLE review_images IS '리뷰 첨부 이미지';
COMMENT ON COLUMN review_images.thumbnail_url IS '썸네일 이미지 URL (최적화된 크기)';
COMMENT ON COLUMN review_images.display_order IS '이미지 표시 순서 (0부터 시작)';
