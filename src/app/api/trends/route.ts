import { NextRequest, NextResponse } from 'next/server';
import {
  getTrends,
  getTrendsByCategory,
  searchProductTrends,
} from '@/data/external/trends-api';
import { analyzeBlogTrends } from '@/data/external/naver-blog';

/**
 * 커뮤니티 트렌드 조회 API
 * GET /api/trends
 * GET /api/trends?days=7&category=toy&limit=20
 * GET /api/trends?search=레고
 * GET /api/trends?source=blog&keywords=뽀로로,레고,젖병
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const days = parseInt(searchParams.get('days') || '7', 10);
    const category = searchParams.get('category') || undefined;
    const limit = parseInt(searchParams.get('limit') || '20', 10);
    const search = searchParams.get('search') || undefined;
    const byCategory = searchParams.get('byCategory') === 'true';
    const source = searchParams.get('source') || undefined;
    const keywords = searchParams.get('keywords') || undefined;

    // 블로그 트렌드 분석 모드
    if (source === 'blog' && keywords) {
      const keywordList = keywords.split(',').map((k) => k.trim()).filter(Boolean);
      const blogTrends = await analyzeBlogTrends(keywordList);
      return NextResponse.json({
        success: true,
        source: 'naver-blog',
        count: blogTrends.length,
        trends: blogTrends,
      });
    }

    // 검색 모드
    if (search) {
      const trends = await searchProductTrends(search);
      return NextResponse.json({
        success: true,
        query: search,
        count: trends.length,
        trends,
      });
    }

    // 카테고리별 그룹화
    if (byCategory) {
      const categoryTrends = await getTrendsByCategory();
      return NextResponse.json({
        success: true,
        count: categoryTrends.length,
        categories: categoryTrends,
      });
    }

    // 기본 트렌드 조회
    const result = await getTrends(days, category, limit);

    return NextResponse.json({
      success: result.success,
      count: result.keywords.length,
      period: result.period,
      source: result.source,
      trends: result.keywords,
      cachedAt: result.cachedAt,
    });
  } catch (error) {
    console.error('[Trends API] Error:', error);
    return NextResponse.json(
      {
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
