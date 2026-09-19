-- 제품 트렌드 테이블
-- 블로그/카페에서 수집한 육아용품 트렌드 정보

CREATE TABLE IF NOT EXISTS product_trends (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  keyword TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  source_url TEXT UNIQUE,
  source_type TEXT DEFAULT 'blog' CHECK (source_type IN ('blog', 'cafe', 'news')),
  author TEXT,
  published_at DATE,
  collected_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 인덱스
CREATE INDEX IF NOT EXISTS idx_trends_keyword ON product_trends(keyword);
CREATE INDEX IF NOT EXISTS idx_trends_published ON product_trends(published_at DESC);
CREATE INDEX IF NOT EXISTS idx_trends_source_type ON product_trends(source_type);
CREATE INDEX IF NOT EXISTS idx_trends_collected ON product_trends(collected_at DESC);

-- RLS 정책
ALTER TABLE product_trends ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view trends" ON product_trends
  FOR SELECT USING (true);

-- 코멘트
COMMENT ON TABLE product_trends IS '네이버 블로그/카페에서 수집한 육아용품 트렌드 데이터';
COMMENT ON COLUMN product_trends.keyword IS '검색에 사용된 키워드';
COMMENT ON COLUMN product_trends.source_type IS '출처 유형 (blog, cafe, news)';
COMMENT ON COLUMN product_trends.collected_at IS '데이터 수집 시점';

DO $$
BEGIN
  RAISE NOTICE '✅ product_trends 테이블 생성 완료';
END $$;
