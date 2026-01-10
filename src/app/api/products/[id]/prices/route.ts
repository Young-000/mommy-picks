import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/data/datasources/supabase/server';
import {
  aggregatePricesAndSave,
  checkPriceSourcesStatus,
} from '@/data/external/price-aggregator';
import { withRateLimit } from '@/lib/rate-limit';
import { MemoryCache } from '@/data/datasources/cache';

type RouteParams = {
  params: Promise<{ id: string }>;
};

// 가격 캐시 TTL (5분 - 가격은 자주 변하지 않음)
const PRICE_CACHE_TTL = 5 * 60;

// GET: 특정 제품의 가격 비교 정보 조회 (다중 소스)
export async function GET(request: NextRequest, { params }: RouteParams) {
  // Rate Limiting 체크
  const rateLimit = withRateLimit(request, 'search');
  if (!rateLimit.allowed) {
    return rateLimit.response;
  }

  const { id } = await params;

  // 캐시 확인
  const cacheKey = `price_aggregated:${id}`;
  const cached = MemoryCache.get<object>(cacheKey);
  if (cached) {
    return NextResponse.json({
      ...cached,
      cached: true,
      cachedAt: new Date().toISOString(),
    }, {
      headers: {
        'Cache-Control': 'public, max-age=300',
        ...rateLimit.headers,
      },
    });
  }

  const supabase = await createServerSupabaseClient();

  // 제품 정보 조회
  const { data: product, error } = await supabase
    .from('products')
    .select('name, brand')
    .eq('id', id)
    .single();

  if (error || !product) {
    return NextResponse.json(
      { error: '제품을 찾을 수 없습니다' },
      { status: 404 }
    );
  }

  // 다중 소스에서 가격 정보 수집 + DB 저장
  const priceResult = await aggregatePricesAndSave(id, product.name, product.brand);

  // 소스 상태 정보 추가
  const sourcesStatus = checkPriceSourcesStatus();

  const responseData = {
    ...priceResult,
    product: { name: product.name, brand: product.brand },
    sourcesStatus,
  };

  // 캐시에 저장
  MemoryCache.set(cacheKey, responseData, PRICE_CACHE_TTL);

  return NextResponse.json(responseData, {
    headers: {
      'Cache-Control': 'public, max-age=300',
      ...rateLimit.headers,
    },
  });
}
