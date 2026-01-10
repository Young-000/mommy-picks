-- 리뷰 테이블: 동일 사용자가 같은 제품에 중복 리뷰 방지
-- 단, 같은 사용자의 다른 아이가 사용한 경우는 허용
ALTER TABLE reviews
ADD CONSTRAINT reviews_user_product_child_unique
UNIQUE (user_id, product_id, child_id);

-- 북마크 테이블: 동일 사용자가 같은 제품을 중복 북마크 방지
-- (이미 생성 시 포함되어 있을 수 있으므로 IF NOT EXISTS 사용 불가, 에러 무시)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'bookmarks_user_product_unique'
  ) THEN
    ALTER TABLE bookmarks
    ADD CONSTRAINT bookmarks_user_product_unique
    UNIQUE (user_id, product_id);
  END IF;
END $$;

-- 아이 테이블: 동일 사용자가 같은 별명의 아이를 중복 등록 방지
ALTER TABLE children
ADD CONSTRAINT children_user_nickname_unique
UNIQUE (user_id, nickname);

-- 인덱스 추가: 리뷰 조회 성능 향상
CREATE INDEX IF NOT EXISTS idx_reviews_user_id
ON reviews(user_id);

CREATE INDEX IF NOT EXISTS idx_reviews_created_at
ON reviews(created_at DESC);

-- 코멘트
COMMENT ON CONSTRAINT reviews_user_product_child_unique ON reviews IS '동일 사용자가 같은 제품에 같은 아이로 중복 리뷰 방지';
COMMENT ON CONSTRAINT children_user_nickname_unique ON children IS '동일 사용자가 같은 별명의 아이 중복 등록 방지';
