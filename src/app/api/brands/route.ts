import { NextRequest, NextResponse } from 'next/server';
import { withRateLimit } from '@/lib/rate-limit';
import {
  POPULAR_BRANDS,
  getBrandInfo,
  getPopularBrandsByCategory,
} from '@/data/external/free-data-sources';

/**
 * 브랜드 정보 API
 * GET /api/brands - 전체 브랜드 목록
 * GET /api/brands?category=feeding - 카테고리별 브랜드
 * GET /api/brands?name=닥터브라운 - 브랜드명 검색
 */
export async function GET(request: NextRequest) {
  const rateLimit = withRateLimit(request, 'search');
  if (!rateLimit.allowed) {
    return rateLimit.response;
  }

  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const name = searchParams.get('name');

    // 브랜드명으로 검색
    if (name) {
      const brand = getBrandInfo(name);
      if (!brand) {
        return NextResponse.json(
          { error: '브랜드를 찾을 수 없습니다' },
          { status: 404, headers: rateLimit.headers }
        );
      }
      return NextResponse.json(
        { brand },
        { headers: rateLimit.headers }
      );
    }

    // 카테고리별 브랜드
    if (category) {
      const brands = getPopularBrandsByCategory(category);
      return NextResponse.json(
        {
          category,
          count: brands.length,
          brands,
        },
        { headers: rateLimit.headers }
      );
    }

    // 전체 브랜드 목록
    return NextResponse.json(
      {
        count: POPULAR_BRANDS.length,
        brands: POPULAR_BRANDS,
      },
      { headers: rateLimit.headers }
    );
  } catch (error) {
    console.error('[Brands API] Error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500, headers: rateLimit.headers }
    );
  }
}
