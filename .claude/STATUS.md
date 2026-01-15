# Mommy Picks - 데이터 수집 현황

## 최종 업데이트
- 날짜: 2026-01-11
- 품질 점수: **98/100** (최우수)

## 데이터 요약

| 항목 | 수량 | 상태 |
|------|------|------|
| 제품 (Products) | 5,002개 | ✅ 완료 🎉 |
| 트렌드 (Trends) | 1,228건 | ✅ 완료 |
| 컬렉션 (Collections) | 23개 | ✅ 완료 |
| 컬렉션-제품 연결 | 450건 | ✅ 완료 |
| 리뷰 (Reviews) | 0개 | 사용자 데이터 필요 |
| 북마크 (Bookmarks) | 0개 | 사용자 데이터 필요 |

## 카테고리별 제품 분포

| 카테고리 | 수량 | 비율 |
|----------|------|------|
| toy | 1,080개 | 21.6% |
| etc | 788개 | 15.8% |
| clothing | 640개 | 12.8% |
| book | 565개 | 11.3% |
| feeding | 550개 | 11.0% |
| furniture | 500개 | 10.0% |
| stroller | 452개 | 9.0% |
| diaper | 427개 | 8.5% |

## 트렌드 소스

| 소스 | 수량 |
|------|------|
| 블로그 | 936건 |
| 카페 | 292건 |

## 컬렉션 목록

### 기본 컬렉션
1. 신생아 필수템 TOP 20
2. 돌아기 선물 추천
3. 이유식 시작 준비물
4. 유모차 & 카시트 베스트
5. 프리미엄 기저귀 비교
6. 아기 그림책 베스트셀러
7. 24개월 발달 장난감
8. 아기 스킨케어 추천
9. 아기띠 & 힙시트 비교
10. 유아 가구 & 침구

### 계절/이벤트 컬렉션
11. 여름 물놀이 준비물
12. 겨울 방한 아이템
13. 돌잔치 준비 가이드
14. 어린이집 입학 준비물
15. 출산 선물 세트

### 특수 컬렉션
16. 친환경 육아용품
17. 스마트 육아 기기
18. 0-3개월 신생아용
19. 4-6개월 이유식 준비
20. 7-12개월 활동기
21. 쌍둥이/다둥이 용품
22. 프리미엄 유모차 컬렉션
23. 예민한 아기를 위한 제품

## 데이터 수집 스크립트

| 스크립트 | 설명 |
|----------|------|
| `scripts/seed-products.ts` | 기본 제품 수집 (네이버 쇼핑) |
| `scripts/seed-brands.ts` | 브랜드별 제품 수집 |
| `scripts/seed-by-age.ts` | 개월수별 제품 수집 |
| `scripts/seed-specialty.ts` | 특수 카테고리 제품 수집 |
| `scripts/seed-seasonal.ts` | 계절/이벤트 제품 수집 |
| `scripts/seed-premium.ts` | 프리미엄/특수 제품 수집 |
| `scripts/seed-boost-categories.ts` | 약한 카테고리 보강 |
| `scripts/seed-popular.ts` | 인기 제품 수집 |
| `scripts/seed-niche.ts` | 니치 카테고리 수집 |
| `scripts/seed-final.ts` | 최종 제품 수집 |
| `scripts/seed-complete.ts` | 5000개 달성 수집 |
| `scripts/collect-trends.ts` | 트렌드 데이터 수집 |
| `scripts/collect-extra-trends.ts` | 추가 트렌드 수집 |
| `scripts/create-collections.ts` | 기본 컬렉션 생성 |
| `scripts/create-seasonal-collections.ts` | 계절 컬렉션 생성 |
| `scripts/create-extra-collections.ts` | 추가 컬렉션 생성 |
| `scripts/data-summary.ts` | 데이터 요약 확인 |
| `scripts/check-categories.ts` | 카테고리 분포 확인 |
| `scripts/seed-all.ts` | 마스터 데이터 수집 (전체 실행) |

## 실행 방법

```bash
# 전체 데이터 새로고침 (마스터 스크립트)
npx tsx scripts/seed-all.ts --full

# 빠른 데이터 수집 (기본 제품만)
npx tsx scripts/seed-all.ts --quick

# 개별 스크립트 실행
npx tsx scripts/seed-products.ts
npx tsx scripts/seed-brands.ts
npx tsx scripts/seed-by-age.ts
# ... (기타 스크립트)

# 데이터 확인
npx tsx scripts/data-summary.ts
npx tsx scripts/check-categories.ts
```

## 다음 단계

- [ ] 사용자 회원가입 기능 활성화 후 리뷰 데이터 축적
- [ ] 실시간 트렌드 업데이트 자동화 (Cron job)
- [ ] 제품 가격 정보 추가 수집
- [ ] 계절별 추천 컬렉션 자동 생성
