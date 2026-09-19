-- 제품 중복 정리 및 유니크 제약조건 추가
-- 실제 API 데이터 수집을 위한 upsert 지원

-- 1. 중복 제품 정리 (name, brand 기준 최신 것만 유지)
DELETE FROM products
WHERE id NOT IN (
  SELECT DISTINCT ON (name, brand) id
  FROM products
  ORDER BY name, brand, created_at DESC
);

-- 2. (name, brand) 유니크 제약조건 추가
ALTER TABLE products
ADD CONSTRAINT products_name_brand_unique
UNIQUE (name, brand);

-- 3. 인덱스 추가 (검색 성능 향상)
CREATE INDEX IF NOT EXISTS idx_products_name
ON products(name);

CREATE INDEX IF NOT EXISTS idx_products_brand
ON products(brand);

-- 코멘트
COMMENT ON CONSTRAINT products_name_brand_unique ON products IS '동일 브랜드의 동일 제품명 중복 방지';

DO $$
DECLARE
  product_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO product_count FROM products;
  RAISE NOTICE '제품 중복 정리 완료. 현재 제품 수: %', product_count;
END $$;
