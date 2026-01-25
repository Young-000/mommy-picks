# Mommy Picks

육아용품 비교/추천 서비스

## Overview

| 항목 | 값 |
|------|-----|
| **배포 URL** | https://mommy-picks.vercel.app |
| **Supabase** | Project 2 - `gtnqsbdlybrkbsgtecvy` |
| **Schema** | `mommy_picks` |
| **기술 스택** | Next.js + TypeScript |

## 진행상황

| 영역 | 상태 |
|------|:----:|
| Frontend | ✅ |
| Backend | ✅ (Next.js API Routes) |
| DB 연결 | ⚠️ public → mommy_picks 마이그레이션 필요 |
| 테스트 | ✅ (115/115 통과) |
| 배포 | ✅ |

## DB 테이블

```sql
-- mommy_picks 스키마 사용 (마이그레이션 예정)
mommy_picks.users
mommy_picks.products
mommy_picks.reviews
```

## 환경 변수 (.env.local)

```env
NEXT_PUBLIC_SUPABASE_URL=https://gtnqsbdlybrkbsgtecvy.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=sb_secret_...
NAVER_CLIENT_ID=...      # Naver Shopping API
NAVER_CLIENT_SECRET=...
```

## 미완료 작업

- [ ] public → mommy_picks 스키마 마이그레이션
- [ ] `.schema('mommy_picks')` 클라이언트 적용

---

*전역 설정 참조: `workspace/CLAUDE.md`, `SUPABASE_RULES.md`*
