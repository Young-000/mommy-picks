import { test, expect } from '@playwright/test';

test.describe('홈페이지', () => {
  test('홈페이지가 정상적으로 로드된다', async ({ page }) => {
    await page.goto('/');

    // 타이틀 확인
    await expect(page).toHaveTitle(/Mommy Picks/);

    // 헤더 확인
    await expect(page.locator('header')).toBeVisible();

    // 메인 콘텐츠 확인
    await expect(page.locator('main')).toBeVisible();
  });

  test('카테고리 네비게이션이 동작한다', async ({ page }) => {
    await page.goto('/');

    // 제품 링크 확인
    const productsLink = page.locator('a[href="/products"]').first();
    await expect(productsLink).toBeVisible();
  });

  test('검색 기능이 존재한다', async ({ page }) => {
    await page.goto('/');

    // 검색 입력창 확인
    const searchInput = page.locator('input[type="search"], input[placeholder*="검색"]').first();
    await expect(searchInput).toBeVisible();
  });
});

test.describe('제품 목록 페이지', () => {
  test('제품 목록 페이지가 로드된다', async ({ page }) => {
    await page.goto('/products');

    await expect(page).toHaveTitle(/제품|Mommy Picks/);
    await expect(page.locator('main')).toBeVisible();
  });

  test('카테고리 필터가 동작한다', async ({ page }) => {
    await page.goto('/products');

    // 카테고리 필터 버튼 확인
    const categoryButtons = page.locator('button, a').filter({ hasText: /장난감|수유용품|기저귀|유모차/ });
    const count = await categoryButtons.count();
    expect(count).toBeGreaterThan(0);
  });
});

test.describe('트렌드 페이지', () => {
  test('트렌드 페이지가 로드된다', async ({ page }) => {
    await page.goto('/trends');

    await expect(page).toHaveTitle(/트렌드|Mommy Picks/);
    await expect(page.locator('main')).toBeVisible();
  });
});

test.describe('제품 비교 페이지', () => {
  test('비교 페이지가 로드된다', async ({ page }) => {
    await page.goto('/products/compare');

    await expect(page.locator('main')).toBeVisible();
    // 비교할 제품 추가 안내 확인
    await expect(page.locator('text=비교')).toBeVisible();
  });
});

test.describe('로그인 페이지', () => {
  test('로그인 페이지가 로드된다', async ({ page }) => {
    await page.goto('/login');

    await expect(page.locator('main')).toBeVisible();
  });
});

test.describe('API 엔드포인트', () => {
  test('Health API가 응답한다', async ({ request }) => {
    const response = await request.get('/api/health');
    expect(response.ok()).toBeTruthy();

    const data = await response.json();
    expect(data).toHaveProperty('status');
    expect(data).toHaveProperty('services');
  });

  test('Trends API가 응답한다', async ({ request }) => {
    const response = await request.get('/api/trends');
    expect(response.ok()).toBeTruthy();

    const data = await response.json();
    expect(data).toHaveProperty('success');
  });

  test('Brands API가 응답한다', async ({ request }) => {
    const response = await request.get('/api/brands');
    expect(response.ok()).toBeTruthy();

    const data = await response.json();
    expect(data).toHaveProperty('brands');
  });
});

test.describe('모바일 반응형', () => {
  test.use({ viewport: { width: 375, height: 667 } });

  test('모바일에서 홈페이지가 정상 동작한다', async ({ page }) => {
    await page.goto('/');

    await expect(page.locator('header')).toBeVisible();
    await expect(page.locator('main')).toBeVisible();
  });

  test('모바일 네비게이션이 동작한다', async ({ page }) => {
    await page.goto('/');

    // 모바일 하단 네비게이션 확인
    const bottomNav = page.locator('nav').last();
    await expect(bottomNav).toBeVisible();
  });
});

test.describe('접근성', () => {
  test('주요 요소에 접근성 속성이 있다', async ({ page }) => {
    await page.goto('/');

    // 검색 폼에 role 속성 확인
    const searchForm = page.locator('form[role="search"]');
    const hasSearchForm = await searchForm.count();

    // 네비게이션에 aria-label 확인
    const nav = page.locator('nav[aria-label]');
    const hasNav = await nav.count();

    expect(hasSearchForm + hasNav).toBeGreaterThan(0);
  });
});
