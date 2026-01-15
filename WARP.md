# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Commands and workflows

### Installation and local development
- Install dependencies (Node 20 is used in CI):
  ```bash
  npm install
  ```
- Run the dev server (Next.js App Router, served at http://localhost:3000):
  ```bash
  npm run dev
  ```

### Build and production
- Build the app:
  ```bash
  npm run build
  ```
- Start the production server (after `npm run build`):
  ```bash
  npm start
  ```

### Linting and type-checking
- Run ESLint (configured via `eslint` / `eslint-config-next`):
  ```bash
  npm run lint
  ```
- Run TypeScript type-checks (CI uses this pattern):
  ```bash
  npx tsc --noEmit
  ```

### Unit tests (Jest)
- Run the full Jest test suite:
  ```bash
  npm test
  ```
- Watch mode for faster TDD:
  ```bash
  npm run test:watch
  ```
- Run tests with coverage:
  ```bash
  npm run test:coverage
  ```
- Run a single test file (Jest is configured with `testMatch` under `src/__tests__`):
  ```bash
  npm test -- src/__tests__/domain/Child.test.ts
  ```
  Adjust the path to target other `*.test.ts` / `*.test.tsx` files under `src/__tests__`.

### End-to-end tests (Playwright)
- Run all Playwright e2e tests (uses `playwright.config.ts` with `testDir: ./e2e` and auto-starts `npm run dev` via `webServer`):
  ```bash
  npm run test:e2e
  ```
- Run Playwright with the UI test runner:
  ```bash
  npm run test:e2e:ui
  ```

### Data scripts and maintenance
All backend maintenance scripts live in `scripts/` and are executed via `npx tsx` through npm scripts in `package.json`.

- Apply database migrations:
  ```bash
  npm run db:migrate
  ```
- Seed initial data from free sources (or re-seed):
  ```bash
  npm run seed
  ```
- Seed individual domains:
  ```bash
  npm run seed:products
  npm run seed:reviews
  ```
- Synchronize external data sources:
  ```bash
  npm run sync:naver      # Naver Shopping product sync
  npm run sync:prices     # Aggregate and persist latest prices
  npm run sync:trends     # Community/keyword trends sync
  ```

These scripts generally expect Supabase and external API credentials to be configured via environment variables.

## Architecture overview

### High-level structure
This is a TypeScript Next.js 16 project using the App Router, organized in a domain/data/presentation layering pattern under `src/`:

- `src/app`: Next.js app router entrypoint and routing tree
  - `src/app/page.tsx` – home page that combines stats, popular products, trends, and CTA sections, using Supabase when available and falling back to sample data when not.
  - `src/app/products/...` – product listing, detail, comparison, and review pages.
  - `src/app/auth/...` and `src/app/login` – authentication flows.
  - `src/app/my/...` – authenticated user areas (bookmarks, settings, etc.).
  - `src/app/api/...` – server-side route handlers for domain APIs (products, reviews, bookmarks, recommendations, trends, stats, health, monitoring, cron).

- `src/domain`: pure domain model and repository contracts
  - `src/domain/entities/*.ts` – core entities (`Product`, `Review`, `Child`, `User`) and small domain helpers such as `calculateAgeInMonths` and `getUsageDuration`.
  - `src/domain/repositories/*.ts` – repository interfaces that abstract persistence (e.g. `ProductRepository`, `ReviewRepository`).

- `src/data`: concrete data layer implementations
  - `src/data/datasources/supabase/*` – browser (`client.ts`) and server (`server.ts`) Supabase clients. Both expose `isSupabaseConfigured()` and fall back to in-process mock clients when env vars are missing so pages/components can still render without hard failures.
  - `src/data/datasources/cache.ts` – caching abstraction used by higher-level data fetchers.
  - `src/data/external/*` – wrappers around external HTTP APIs: Naver Shopping, Coupang Partners, Danawa, public safety/certification APIs, community trends, and a price aggregator that composes them.
  - `src/data/repositories/*` – implementations of domain repositories backed by Supabase tables. For example, `SupabaseProductRepository` maps `products` rows to the `Product` domain type and exposes CRUD methods.

- `src/presentation`: UI components and presentation logic
  - `src/presentation/components/*` – shared UI primitives (buttons, cards, inputs) plus domain-specific widgets such as `PersonalizedRecommendations`, `TrendingKeywords`, `PriceComparison`, `PriceHistoryChart`, `SafetyCertBadge`, etc. These are imported via the `@/presentation/...` path alias.
  - `src/presentation/hooks/useAuth.tsx` – React hook(s) for authentication state, built on top of the Supabase auth client.

- `src/lib`: cross-cutting infrastructure
  - `src/lib/logger.ts` – logging helpers.
  - `src/lib/monitoring.ts` – in-memory metrics store and utilities for Web Vitals collection, error logging, and API response-time measurement, with optional integration hooks for external services (e.g. Sentry).
  - `src/lib/notifications.ts` – unified notification service that logs notifications in Supabase, and optionally sends email (via Resend-style HTTP API) and push notifications when enabled by env vars.
  - `src/lib/startup.ts` – configuration/health checker that inspects all major external services (Supabase, Naver, Coupang, Danawa, public data APIs, community trends) and classifies each as `ok` / `warning` / `error`. It also powers the `/api/health` endpoint.
  - `src/lib/rate-limit.ts` – rate limiting helpers for API usage.

- `src/__tests__`: Jest unit tests
  - `src/__tests__/domain/*.test.ts` – tests for core domain behavior (e.g. age calculation, review duration). Jest is wired via `jest.config.mjs` using `next/jest` and the `@/* -> src/*` alias.

### API and backend responsibilities

- **Next.js API routes (`src/app/api`)** encapsulate server-side behavior:
  - CRUD-style endpoints for domain entities: products, reviews, bookmarks, brands, children, safety certificates, etc.
  - Recommendation endpoints such as `src/app/api/recommendations/route.ts`, which compute personalized recommendations per child by querying Supabase, deriving age in months, and scoring products by age fit, rating, review count, and price availability.
  - Health and monitoring endpoints like `src/app/api/health/route.ts` and `src/app/api/monitoring/route.ts` (the latter uses `lib/monitoring`).
  - Auth-related endpoints under `src/app/api/auth` that use the server Supabase client.

- **Cron-style endpoints (`src/app/api/cron/*`)** are designed to be triggered by Vercel Cron with a shared `CRON_SECRET` bearer token:
  - `sync-prices` fetches the latest prices for a subset of active products via the external price aggregator, updates Supabase, then calls `processePriceAlerts` from `lib/notifications` to fire any pending price alerts.
  - `sync-trends` pulls trending keywords and topics from `communityTrends`, normalizes them into a `trends` table, and prunes old entries.

- **Background scripts under `scripts/`** perform similar work outside the request/response path: seeding data from free sources, syncing products, updating prices, and applying DB migrations. These script entrypoints are invoked via `npx tsx` through npm scripts.

### Frontend composition

- Page components under `src/app` focus on composition and data wiring rather than low-level business logic:
  - They use the server Supabase client (`createServerSupabaseClient`) and configuration helpers (`isSupabaseConfigured`) to fetch data and fall back to rich sample data sets when Supabase is not configured.
  - Visual sections (e.g. hero, stats cards, age-group filters, popular products/brands, and feature explanations on the home page) are built by composing components from `src/presentation/components`.

- The `tsconfig.json` and Jest config both define a `@/*` path alias pointing to `./src/*`, so new modules should be imported using absolute-style aliases (e.g. `@/domain/entities/Product`) rather than long relative paths.

### External services and configuration

Key environment-driven integrations (see `src/lib/startup.ts`, `src/lib/notifications.ts`, Supabase clients, cron routes):

- **Supabase** – primary database and auth provider.
  - Required env vars: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
  - When missing, both client and server Supabase wrappers fall back to mock clients, allowing the app to render with sample data.

- **Shopping/price APIs** – used for price comparison and aggregation.
  - Naver Shopping: `NAVER_CLIENT_ID`, `NAVER_CLIENT_SECRET`.
  - Coupang Partners: `COUPANG_ACCESS_KEY`, `COUPANG_SECRET_KEY`, `COUPANG_PARTNER_ID`.
  - Danawa: `DANAWA_ENABLED` flag and related configuration in `src/data/external/danawa-api.ts`.

- **Public safety/certification data** – `DATA_GO_KR_API_KEY` for KC certification and recall information.

- **Community trends** – `NAVER_CAFE_API_KEY`, `NAVER_DATALAB_API_KEY` power `communityTrends` and the keyword trends features.

- **Notifications** – email and push are optional layers over the core DB-stored notifications.
  - Email: `EMAIL_API_KEY`, `EMAIL_FROM`, `EMAIL_ENABLED`.
  - Push: `PUSH_ENABLED`.

- **Cron security** – `CRON_SECRET` is used by the `sync-prices` and `sync-trends` cron endpoints to authorize requests.

- **Monitoring and error tracking** – optional integration with Sentry via `SENTRY_DSN` (currently only wired as a conditional hook in `lib/monitoring`).

- **Image hosting** – `next.config.ts` whitelists external image domains (Naver Shopping, Coupang CDN variants, Danawa, etc.) for use with Next.js Image components.

### CI/CD and AI-assisted review

- GitHub Actions workflow at `.github/workflows/ci.yml` defines the canonical pipeline:
  - Lint and type-check (`npm run lint`, `npx tsc --noEmit`).
  - Run Jest tests with coverage (`npm test -- --coverage --passWithNoTests`).
  - Build (`npm run build`).
  - Security scans (`npm audit`, Snyk).

- Pull requests additionally trigger an AI code review step using `anthropics/claude-code-action@v1`, which comments on changed TypeScript/JavaScript files in Korean. Keeping changes consistent with the layering and patterns described above will make these reviews smoother.
