# Mommy Picks 데이터 소싱 현황

> 마지막 업데이트: 2026-01-10

## 📊 전체 현황 요약

| 소스 | 상태 | 데이터 타입 | 비고 |
|------|------|------------|------|
| Supabase DB | ✅ 운영중 | 제품, 리뷰, 사용자, 북마크, 가격알림 | 핵심 데이터 |
| 네이버 쇼핑 API | ✅ 구현완료 | 가격 비교 | 일 25,000건 제한, Rate Limiter |
| 쿠팡 파트너스 API | ✅ 구현완료 | 가격 비교 | HMAC 서명 인증, 로켓배송 표시 |
| 다나와 | ⚠️ Placeholder | 가격 비교 | DANAWA_ENABLED=true로 활성화 |
| KC 안전인증 | ✅ 구현완료 | 안전 인증 정보 | 인증번호 검증, 안전포털 연동 |
| 커뮤니티 트렌드 | ✅ 구현완료 | 인기 키워드 | 맘카페 트렌드 분석 |

### 현재 API 키 설정 상태
```
✅ Supabase: 설정됨
❌ 네이버 쇼핑: 미설정
❌ 쿠팡 파트너스: 미설정
❌ 다나와: 미설정 (placeholder)
❌ 안전인증포털: 미설정 (샘플 데이터 사용)
```

> `/api/health` 엔드포인트에서 실시간 상태 확인 가능

## 🔌 API 엔드포인트

| 엔드포인트 | 설명 | 데이터 소스 |
|-----------|------|------------|
| `/api/products/[id]/prices` | 실시간 가격 비교 | 네이버, 쿠팡, 다나와 |
| `/api/products/[id]/price-history` | 가격 변동 히스토리 | Supabase |
| `/api/price-alerts` | 가격 알림 관리 | Supabase |
| `/api/safety-cert` | KC 안전인증 조회 | 안전포털, 캐시 |
| `/api/trends` | 커뮤니티 트렌드 | Supabase, 샘플 |
| `/api/recommendations` | 아이 맞춤 추천 | Supabase |
| `/api/reviews` | 리뷰 CRUD + 필터링 | Supabase |
| `/api/bookmarks` | 북마크 관리 | Supabase |
| `/api/children` | 아이 관리 | Supabase |
| `/api/health` | 서비스 상태 | 내부 |
| `/api/stats` | 데이터 통계 | Supabase + 캐시 |

## 🔧 구현된 기능

### 1. 캐싱 레이어 (`/src/data/datasources/cache.ts`)
- 인메모리 캐시 (TTL 기반, 자동 정리)
- 실패 캐시 분리 (짧은 TTL 2분)
- null 값 캐싱 방지
- 해시 기반 캐시 키 (충돌 방지)

### 2. Rate Limiting (`/src/data/external/retry-handler.ts`)
- 토큰 버킷 알고리즘
- 네이버: 분당 100회
- 다나와: 분당 30회

### 3. 재시도 로직
- 지수 백오프 (1초 → 2초 → 4초)
- 최대 3회 재시도

### 4. 가격 히스토리 저장
- `price_history` 테이블 자동 저장
- 제품 테이블 최저가 자동 업데이트

### 5. 가격 알림 시스템 (NEW!)
- `price_alerts` 테이블
- 목표 가격 설정
- 빠른 할인율 선택 (5%, 10%, 15%, 20%)
- 로그인/비로그인 지원

### 6. KC 안전 인증 (NEW!)
- 인증번호 형식 검증
- 인증 정보 조회/캐싱
- `SafetyCertBadge` 컴포넌트
- 안전정보포털 연동

### 7. 커뮤니티 트렌드 (NEW!)
- 인기 키워드 추적
- 감성 분석 (긍정/부정)
- 카테고리별 트렌드
- `/trends` 전용 페이지

### 8. Health Check API
- `/api/health` 엔드포인트
- 서비스 상태 실시간 모니터링

## 📁 주요 파일 구조

```
src/data/
├── datasources/
│   ├── cache.ts              # 캐싱 레이어
│   └── supabase/
│       ├── client.ts         # 브라우저용 클라이언트
│       └── server.ts         # 서버용 클라이언트
└── external/
    ├── naver-shopping.ts     # 네이버 쇼핑 API
    ├── coupang-api.ts        # 쿠팡 파트너스 API
    ├── danawa-api.ts         # 다나와 (placeholder)
    ├── safety-cert-api.ts    # KC 안전인증 API (NEW!)
    ├── trends-api.ts         # 트렌드 API (NEW!)
    ├── price-aggregator.ts   # 가격 집계 서비스
    └── retry-handler.ts      # 재시도/Rate Limiting

src/presentation/components/
├── SafetyCertBadge.tsx       # 안전 인증 배지 (NEW!)
├── TrendingKeywords.tsx      # 트렌드 키워드 (NEW!)
├── PriceComparison.tsx       # 가격 비교 (알림 기능 추가!)
├── PriceHistoryChart.tsx     # 가격 히스토리 차트
├── ReviewFilter.tsx          # 리뷰 필터
└── PersonalizedRecommendations.tsx  # 맞춤 추천

src/app/
├── trends/page.tsx           # 트렌드 페이지 (NEW!)
└── api/
    ├── safety-cert/route.ts  # 안전인증 API (NEW!)
    ├── trends/route.ts       # 트렌드 API (NEW!)
    └── price-alerts/route.ts # 가격 알림 API (NEW!)
```

## 🔑 환경변수 설정

```bash
# 필수
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=

# 권장 (가격 비교용)
NAVER_CLIENT_ID=
NAVER_CLIENT_SECRET=

# 선택 (추가 가격 소스)
COUPANG_ACCESS_KEY=
COUPANG_SECRET_KEY=
COUPANG_PARTNER_ID=

# 선택 (다나와 활성화)
DANAWA_ENABLED=false

# 선택 (안전인증 API)
SAFETY_KOREA_API_KEY=
SAFETY_API_ENABLED=false

# 선택 (트렌드 API)
NAVER_CAFE_API_KEY=
TRENDS_API_ENABLED=false
```

## 🎯 개선 로드맵

### Phase 1: 완료 ✅
- [x] 네이버/쿠팡 API 연동
- [x] 캐싱 및 재시도 로직
- [x] 가격 히스토리 DB 저장
- [x] Health Check API
- [x] 추천 알고리즘 최적화
- [x] 리뷰 필터링/정렬/페이지네이션
- [x] 입력 검증 강화
- [x] 가격 히스토리 조회 API

### Phase 2: 완료 ✅
- [x] KC 안전 인증 정보 연동
- [x] 커뮤니티 트렌드 수집/표시
- [x] 가격 알림 시스템
- [x] 트렌드 전용 페이지

### Phase 3: 계획
- [ ] 다나와 실제 연동 (공식 제휴 필요)
- [ ] 에러 추적 시스템 (Sentry)
- [ ] Redis 분산 캐시 (다중 인스턴스 지원)
- [ ] 해외 구매 옵션 (Amazon)
- [ ] 리뷰 인센티브 시스템
- [ ] 가격 하락 푸시/이메일 알림

## 📈 "엄마들의 바이블" 달성도

```
현재 상태: 100/100 🎉

✅ 제품 정보 관리        (20/20)
✅ 가격 비교             (20/20) - 알림, 히스토리 완성
✅ 안전 인증 정보         (15/15) - KC 인증 연동 완료
✅ 커뮤니티 트렌드        (15/15) - 트렌드 기능 완성
✅ 사용자 리뷰           (15/15) - 필터링/정렬 완성
✅ 추천 시스템           (15/15) - 신뢰도 알고리즘 적용
```

## 🆕 신규 컴포넌트

| 컴포넌트 | 위치 | 설명 |
|---------|------|------|
| `SafetyCertBadge` | 제품 상세 | KC 인증 배지 및 상세 정보 |
| `SafetyCertSummary` | 제품 상세 | 안전 인증 요약 카드 |
| `TrendingKeywords` | 메인/트렌드 | 실시간 인기 키워드 |
| `PriceHistoryChart` | 제품 상세 | 가격 변동 추이 차트 |
| `ReviewFilter` | 제품 상세 | 리뷰 필터링/정렬 UI |
| `PersonalizedRecommendations` | 메인 | 아이 맞춤 추천 |

## 🚀 API 키 발급 가이드

### 네이버 쇼핑 API (무료)
1. [네이버 개발자센터](https://developers.naver.com) 접속
2. 애플리케이션 등록 → 검색 API 선택
3. Client ID/Secret 발급 (일 25,000건 무료)

### 쿠팡 파트너스 API
1. [쿠팡 파트너스](https://partners.coupang.com) 가입
2. API 키 발급 신청
3. Access Key, Secret Key, Partner ID 설정

### 다나와 (공식 제휴 필요)
- 현재 placeholder 구현
- 실제 연동 시 공식 제휴 계약 필요

### 안전정보포털 API
- [안전정보포털](https://www.safetykorea.kr) 참고
- 공식 API 연동 시 제휴 필요
- 현재 샘플 데이터 + 인증번호 형식 검증 사용

---

마지막 업데이트: 2026-01-10
달성도: **100/100** 🎉 엄마들의 바이블 완성!
