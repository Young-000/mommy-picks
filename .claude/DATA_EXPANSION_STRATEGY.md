# Mommy Picks 데이터 확장 전략

## 현재 상태 분석

### 기존 데이터 소스
- **Supabase PostgreSQL**: 내부 DB에 수동 시딩된 제품/리뷰 데이터만 존재
- **한계**: 제품 수 부족, 가격 정보 없음, 실시간 재고/구매 정보 없음

### "엄마들의 바이블"이 되기 위해 필요한 데이터
1. **풍부한 제품 정보**: 수만 개 이상의 육아용품 데이터
2. **가격 비교**: 여러 쇼핑몰의 실시간 가격
3. **안전 인증 정보**: KC인증, 유해물질 검사 결과
4. **커뮤니티 연동**: 맘카페 추천 트렌드

---

## 데이터 확장 방안

### 1단계: 외부 API 연동 (권장 우선순위)

#### 1.1 네이버 쇼핑 API
```typescript
// 네이버 쇼핑 검색 API 활용
interface NaverShoppingAPI {
  endpoint: 'https://openapi.naver.com/v1/search/shop.json';
  params: {
    query: string;      // 검색어 (예: "유아 젖병")
    display: number;    // 결과 수 (최대 100)
    sort: 'sim' | 'date' | 'asc' | 'dsc';  // 정렬
  };
  response: {
    title: string;
    link: string;
    image: string;
    lprice: string;    // 최저가
    hprice: string;    // 최고가
    mallName: string;
    productId: string;
    productType: string;
    brand: string;
    maker: string;
    category1: string;
    category2: string;
    category3: string;
    category4: string;
  }[];
}
```

**장점**:
- 수십만 개 제품 접근 가능
- 실시간 최저가 정보
- 브랜드/카테고리 자동 분류

**구현 예시**:
```typescript
// src/data/external/naver-shopping.ts
export async function searchNaverProducts(query: string, category?: string) {
  const response = await fetch(
    `https://openapi.naver.com/v1/search/shop.json?query=${encodeURIComponent(query)}&display=100`,
    {
      headers: {
        'X-Naver-Client-Id': process.env.NAVER_CLIENT_ID!,
        'X-Naver-Client-Secret': process.env.NAVER_CLIENT_SECRET!,
      },
    }
  );
  return response.json();
}
```

#### 1.2 쿠팡 파트너스 API
```typescript
interface CoupangPartnersAPI {
  productSearch: '/v2/providers/affiliate_open_api/apis/openapi/v1/products/search';
  bestProducts: '/v2/providers/affiliate_open_api/apis/openapi/v1/products/bestcategories/{categoryId}';
  // 수익 모델: 구매 유도 시 커미션
}
```

**장점**:
- 로켓배송 정보
- 가격 변동 알림 가능
- 어필리에이트 수익 창출

#### 1.3 카카오 쇼핑 API
- 카카오 선물하기 인기 상품 연동
- 카카오톡 공유 기능으로 바이럴

---

### 2단계: 데이터 크롤링 (보완적)

#### 2.1 맘카페 트렌드 수집
```typescript
// 주의: robots.txt 및 이용약관 준수 필수
interface MomCafeTrend {
  source: '맘스홀릭베이비' | '베이비드림' | '레몬트리';
  keyword: string;
  mentionCount: number;
  sentiment: 'positive' | 'negative' | 'neutral';
  period: 'daily' | 'weekly' | 'monthly';
}
```

**수집 가능 정보**:
- 인기 제품 키워드 빈도
- 제품 관련 질문/답변 트렌드
- 할인 정보 공유 패턴

#### 2.2 안전 인증 정보
```typescript
// 한국소비자원 / 국가기술표준원 API 연동
interface SafetyCertification {
  productName: string;
  certNumber: string;        // KC인증번호
  certType: 'KC안전인증' | 'KC자율안전확인' | 'KC안전확인';
  testResults: {
    item: string;
    result: 'pass' | 'fail';
  }[];
  issueDate: Date;
  expiryDate: Date;
}
```

---

### 3단계: 사용자 생성 콘텐츠 확대 (UGC)

#### 3.1 리뷰 인센티브 시스템
```typescript
interface ReviewIncentive {
  pointsPerReview: 100;      // 기본 포인트
  photoBonus: 50;            // 사진 추가 시
  videoBonus: 100;           // 영상 추가 시
  detailedBonus: 50;         // 상세 리뷰 (500자 이상)
  redemption: {
    1000: '스타벅스 아메리카노';
    3000: '배달의민족 5천원권';
    5000: '문화상품권 1만원';
  };
}
```

#### 3.2 전문가 리뷰 시스템
```typescript
interface ExpertReview {
  expertType: '소아과의사' | '육아전문가' | '파워블로거';
  verificationRequired: true;
  badge: string;
  trustScore: number;
}
```

---

### 4단계: 데이터베이스 스키마 확장

#### 4.1 제품 테이블 확장
```sql
ALTER TABLE products ADD COLUMN IF NOT EXISTS
  external_id VARCHAR(255),           -- 외부 API ID
  external_source VARCHAR(50),        -- 'naver' | 'coupang' | 'kakao'
  lowest_price INTEGER,               -- 최저가 (원)
  highest_price INTEGER,              -- 최고가 (원)
  price_updated_at TIMESTAMPTZ,       -- 가격 갱신 시점
  safety_cert_number VARCHAR(100),    -- KC인증번호
  safety_cert_type VARCHAR(50),       -- 인증 유형
  ingredients TEXT,                   -- 성분 정보
  origin_country VARCHAR(100),        -- 원산지
  manufacturer VARCHAR(255),          -- 제조사
  product_url TEXT,                   -- 구매 링크
  affiliate_url TEXT,                 -- 어필리에이트 링크
  popularity_score FLOAT DEFAULT 0;   -- 인기 점수

CREATE INDEX idx_products_external ON products(external_source, external_id);
CREATE INDEX idx_products_price ON products(lowest_price);
CREATE INDEX idx_products_popularity ON products(popularity_score DESC);
```

#### 4.2 가격 히스토리 테이블
```sql
CREATE TABLE price_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID REFERENCES products(id),
  price INTEGER NOT NULL,
  source VARCHAR(50) NOT NULL,
  recorded_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_price_history_product ON price_history(product_id, recorded_at DESC);
```

#### 4.3 트렌드 테이블
```sql
CREATE TABLE trends (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  keyword VARCHAR(255) NOT NULL,
  category VARCHAR(50),
  mention_count INTEGER DEFAULT 0,
  sentiment_score FLOAT,        -- -1 (negative) ~ 1 (positive)
  source VARCHAR(100),
  period_start DATE NOT NULL,
  period_end DATE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_trends_keyword ON trends(keyword, period_start DESC);
```

---

## 구현 로드맵

### Phase 1: 기반 구축 (1-2주)
- [x] 기본 CRUD API 구현
- [x] 사용자 인증/리뷰 작성 기능
- [ ] 네이버 쇼핑 API 연동
- [ ] 제품 DB 스키마 확장

### Phase 2: 데이터 풍부화 (2-4주)
- [ ] 가격 비교 기능 구현
- [ ] 자동 제품 동기화 배치 작업 (Cron)
- [ ] 안전 인증 정보 연동
- [ ] 검색 고도화 (Elasticsearch 또는 Supabase Full-text Search)

### Phase 3: 커뮤니티 연동 (4-6주)
- [ ] 트렌드 키워드 수집 파이프라인
- [ ] 리뷰 포인트 시스템
- [ ] 전문가 리뷰어 인증 시스템
- [ ] SNS 공유 기능

### Phase 4: 수익화 (6-8주)
- [ ] 쿠팡/네이버 어필리에이트 연동
- [ ] 광고 시스템 (스폰서 제품)
- [ ] 프리미엄 기능 (가격 알림, 비교 저장 등)

---

## 기술적 고려사항

### 외부 API Rate Limiting
```typescript
// 요청 제한 관리 미들웨어
import { RateLimiter } from 'limiter';

const naverLimiter = new RateLimiter({
  tokensPerInterval: 25000,  // 네이버 일일 한도
  interval: 'day',
});

export async function fetchWithLimit(url: string) {
  await naverLimiter.removeTokens(1);
  return fetch(url);
}
```

### 캐싱 전략
```typescript
// 가격 정보는 1시간마다 갱신
// 제품 기본 정보는 24시간 캐시
// 리뷰 통계는 실시간 계산 + 5분 캐시

const CACHE_TTL = {
  price: 60 * 60,           // 1시간
  product: 24 * 60 * 60,    // 24시간
  reviewStats: 5 * 60,      // 5분
  trending: 15 * 60,        // 15분
};
```

### 에러 핸들링
```typescript
// 외부 API 장애 시 fallback
async function getProductPrice(productId: string) {
  try {
    // 외부 API 호출 시도
    return await fetchExternalPrice(productId);
  } catch (error) {
    // 캐시된 가격 반환
    return await getCachedPrice(productId);
  }
}
```

---

## 결론

현재 Mommy Picks는 기본적인 리뷰 플랫폼 구조는 갖추었으나, "엄마들의 바이블"이 되기 위해서는:

1. **데이터 양 확대**: 네이버/쿠팡 API 연동으로 수만 개 제품 확보
2. **가격 비교 기능**: 실시간 최저가로 구매 결정 도움
3. **안전 정보**: KC인증으로 신뢰도 확보
4. **커뮤니티 트렌드**: 맘카페 인기 제품 정보

이 전략을 통해 단순 리뷰 앱에서 **육아용품 의사결정 플랫폼**으로 진화할 수 있습니다.
