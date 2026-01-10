import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/data/datasources/supabase/server';
import { checkPriceSourcesStatus, getAvailableSources } from '@/data/external/price-aggregator';
import { getCacheStats } from '@/data/datasources/cache';

/**
 * 데이터 통계 API
 * 서비스 현황을 한눈에 파악할 수 있는 통계 정보 제공
 */
export async function GET() {
  const supabase = await createServerSupabaseClient();

  // 병렬로 모든 통계 조회
  const [
    productsResult,
    reviewsResult,
    usersResult,
    childrenResult,
    bookmarksResult,
    priceHistoryResult,
    categoriesResult,
    recentReviewsResult,
  ] = await Promise.all([
    supabase.from('products').select('id, category, lowest_price, brand', { count: 'exact' }),
    supabase.from('reviews').select('id, rating', { count: 'exact' }),
    supabase.from('users').select('id', { count: 'exact', head: true }),
    supabase.from('children').select('id', { count: 'exact', head: true }),
    supabase.from('bookmarks').select('id', { count: 'exact', head: true }),
    supabase.from('price_history').select('id', { count: 'exact', head: true }),
    supabase.from('products').select('category'),
    supabase.from('reviews').select('id, created_at').order('created_at', { ascending: false }).limit(100),
  ]);

  // 카테고리별 제품 수
  const categoryStats: Record<string, number> = {};
  for (const product of categoriesResult.data || []) {
    categoryStats[product.category] = (categoryStats[product.category] || 0) + 1;
  }

  // 가격 정보가 있는 제품 수
  const productsWithPrice = (productsResult.data || []).filter((p: { lowest_price: number | null }) => p.lowest_price).length;

  // 브랜드 수
  const uniqueBrands = new Set((productsResult.data || []).map((p: { brand: string }) => p.brand));

  // 평균 평점
  const ratings = (reviewsResult.data || []).map((r: { rating: number }) => r.rating);
  const avgRating = ratings.length > 0
    ? ratings.reduce((sum: number, r: number) => sum + r, 0) / ratings.length
    : 0;

  // 최근 7일 리뷰 수
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const recentReviews = (recentReviewsResult.data || []).filter(
    (r: { created_at: string }) => new Date(r.created_at) >= sevenDaysAgo
  ).length;

  // 가격 소스 상태
  const priceSources = checkPriceSourcesStatus();
  const activeSources = getAvailableSources();

  // 캐시 통계
  const cacheStats = getCacheStats();

  return NextResponse.json({
    overview: {
      totalProducts: productsResult.count || 0,
      totalReviews: reviewsResult.count || 0,
      totalUsers: usersResult.count || 0,
      totalChildren: childrenResult.count || 0,
      totalBookmarks: bookmarksResult.count || 0,
      totalBrands: uniqueBrands.size,
    },
    quality: {
      productsWithPrice,
      priceDataCoverage: productsResult.count
        ? Math.round((productsWithPrice / productsResult.count) * 100)
        : 0,
      avgRating: Math.round(avgRating * 10) / 10,
      recentReviews7d: recentReviews,
    },
    categories: categoryStats,
    dataSources: {
      configured: priceSources,
      active: activeSources,
      priceHistoryRecords: priceHistoryResult.count || 0,
    },
    cache: cacheStats,
    timestamp: new Date().toISOString(),
  });
}
