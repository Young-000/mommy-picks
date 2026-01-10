import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/data/datasources/supabase/server';
import { withRateLimit } from '@/lib/rate-limit';

type RouteParams = {
  params: Promise<{ id: string }>;
};

// GET: 단일 제품 상세 정보 (비교 기능용)
export async function GET(request: NextRequest, { params }: RouteParams) {
  // Rate Limiting 체크
  const rateLimit = withRateLimit(request, 'search');
  if (!rateLimit.allowed) {
    return rateLimit.response;
  }

  const { id } = await params;

  const supabase = await createServerSupabaseClient();

  // 제품 정보 조회
  const { data: product, error } = await supabase
    .from('products')
    .select('*')
    .eq('id', id)
    .single();

  if (error || !product) {
    return NextResponse.json(
      { error: '제품을 찾을 수 없습니다' },
      { status: 404, headers: rateLimit.headers }
    );
  }

  // 리뷰 통계 조회
  const { data: reviews } = await supabase
    .from('reviews')
    .select('rating, start_age_month, end_age_month')
    .eq('product_id', id);

  let stats = {
    avgRating: 0,
    reviewCount: 0,
    avgStartAge: null as number | null,
    avgUsagePeriod: null as number | null,
  };

  interface ReviewStats {
    rating: number;
    start_age_month: number;
    end_age_month: number;
  }

  if (reviews && reviews.length > 0) {
    const avgRating = reviews.reduce((sum: number, r: ReviewStats) => sum + r.rating, 0) / reviews.length;
    const avgStartAge = reviews.reduce((sum: number, r: ReviewStats) => sum + r.start_age_month, 0) / reviews.length;
    const avgUsagePeriod = reviews.reduce((sum: number, r: ReviewStats) => sum + (r.end_age_month - r.start_age_month), 0) / reviews.length;

    stats = {
      avgRating: Math.round(avgRating * 10) / 10,
      reviewCount: reviews.length,
      avgStartAge: Math.round(avgStartAge * 10) / 10,
      avgUsagePeriod: Math.round(avgUsagePeriod * 10) / 10,
    };
  }

  return NextResponse.json(
    { ...product, stats },
    { headers: { ...rateLimit.headers, 'Cache-Control': 'public, max-age=60' } }
  );
}
