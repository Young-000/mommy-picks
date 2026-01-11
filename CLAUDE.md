# Mommy Picks

육아용품 비교/추천 서비스

---

## 진행상황 체크리스트

| 영역 | 상태 | 배포 URL |
|------|:----:|----------|
| **Frontend** | ✅ | [mommy-picks.vercel.app](https://mommy-picks.vercel.app) |
| **Backend** | ✅ | Next.js API Routes |
| **DB 연결** | 🔧 | public 스키마 → 마이그레이션 필요 |
| **배포** | ✅ | Vercel |

<details>
<summary>상세 체크리스트</summary>

### Frontend
- [x] 프로젝트 초기화 (Next.js)
- [x] TypeScript 설정
- [x] 환경 변수 (.env.local)

### Backend
- [x] Next.js API Routes

### DB 연결
- [x] Project 2 선택
- [ ] `mommy_picks` 스키마 생성
- [x] 테이블 생성 (public에 존재)
- [ ] 테이블 마이그레이션 (public → mommy_picks)
- [ ] 클라이언트 `.schema()` 적용

### 배포
- [x] vercel.json
- [x] 환경 변수 (Vercel)
- [x] 프로덕션 배포

### E2E 점검 (2026-01-11)
- [x] Phase 0: 현황 파악
- [x] Phase 1: 코드 품질 (린트 에러 0개, 경고 24개)
- [x] Phase 2: DB 연동 (public 스키마 사용 중)
- [x] Phase 3: Backend (빌드 성공)
- [x] Phase 4: Frontend (프로덕션 정상 동작)
- [x] Phase 5: UI/UX (에러 바운더리, 로딩 스피너)
- [x] Phase 6: 테스트 (115/115 통과, 100%)
- [x] Phase 7: 배포 (vercel.json 확인, 프로덕션 동작)

</details>

---

## Supabase 설정

> ⚠️ **필수 참조**: [`/SUPABASE_RULES.md`](/SUPABASE_RULES.md)

| 항목 | 값 |
|------|-----|
| **Project** | Project 2 (비게임) |
| **Project ID** | `gtnqsbdlybrkbsgtecvy` |
| **Schema** | `mommy_picks` |
| **URL** | `https://gtnqsbdlybrkbsgtecvy.supabase.co` |

## 기술 스택

- **Frontend**: Next.js + TypeScript
- **Styling**: Tailwind CSS
- **Database**: Supabase (PostgreSQL)
- **External API**: Naver Shopping API

## 개발 명령어

```bash
npm install    # 의존성 설치
npm run dev    # 개발 서버 (포트 3000)
npm run build  # 프로덕션 빌드
npm run lint   # 린트 실행
```

## 환경 변수

`.env.local`:
```env
# ===========================================
# Supabase Configuration - Project 2 (비게임)
# ===========================================
# Schema: mommy_picks

NEXT_PUBLIC_SUPABASE_URL=https://gtnqsbdlybrkbsgtecvy.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...

# Server-side only
SUPABASE_SERVICE_ROLE_KEY=sb_secret_...

# Naver Shopping API
NAVER_CLIENT_ID=...
NAVER_CLIENT_SECRET=...
```

## 테이블 구조

```sql
-- 모든 테이블은 mommy_picks 스키마에 생성
CREATE TABLE mommy_picks.users (...);
CREATE TABLE mommy_picks.products (...);
CREATE TABLE mommy_picks.reviews (...);
-- 등
```

---

*이 프로젝트는 글로벌 규칙 `/CLAUDE.md` 및 `/SUPABASE_RULES.md`를 따릅니다.*
