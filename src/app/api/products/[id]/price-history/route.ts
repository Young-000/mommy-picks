import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/data/datasources/supabase/server';

type RouteParams = {
  params: Promise<{ id: string }>;
};

// GET: 제품 가격 히스토리 조회
export async function GET(request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const { searchParams } = new URL(request.url);

  // 조회 기간 (기본 30일)
  const days = parseInt(searchParams.get('days') || '30', 10);
  const maxDays = Math.min(days, 90); // 최대 90일

  const supabase = await createServerSupabaseClient();

  // 제품 존재 여부 확인
  const { data: product, error: productError } = await supabase
    .from('products')
    .select('id, name, brand, lowest_price')
    .eq('id', id)
    .single();

  if (productError || !product) {
    return NextResponse.json(
      { error: '제품을 찾을 수 없습니다' },
      { status: 404 }
    );
  }

  // 시작 날짜 계산
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - maxDays);

  // 가격 히스토리 조회
  const { data: history, error: historyError } = await supabase
    .from('price_history')
    .select('lowest_price, highest_price, external_source, recorded_at')
    .eq('product_id', id)
    .gte('recorded_at', startDate.toISOString())
    .order('recorded_at', { ascending: true });

  // 테이블이 없거나 권한 문제로 에러 발생 시 빈 결과 반환
  if (historyError) {
    console.error('[PriceHistory API] Error:', historyError);
    // 테이블이 없는 경우 빈 히스토리로 처리
    return NextResponse.json({
      product: {
        id: product.id,
        name: product.name,
        brand: product.brand,
      },
      stats: product.lowest_price ? {
        minPrice: product.lowest_price,
        maxPrice: product.lowest_price,
        avgPrice: product.lowest_price,
        currentPrice: product.lowest_price,
        priceChange: null,
      } : null,
      history: [],
      period: {
        days: maxDays,
        from: startDate.toISOString().split('T')[0],
        to: new Date().toISOString().split('T')[0],
      },
    });
  }

  // 통계 계산
  const prices = (history || []).map((h: { lowest_price: number }) => h.lowest_price).filter(Boolean) as number[];

  const stats = prices.length > 0
    ? {
        minPrice: Math.min(...prices),
        maxPrice: Math.max(...prices),
        avgPrice: Math.round(prices.reduce((a, b) => a + b, 0) / prices.length),
        currentPrice: product.lowest_price,
        priceChange: product.lowest_price && prices.length > 0
          ? Math.round(((product.lowest_price - prices[0]) / prices[0]) * 100)
          : null,
      }
    : null;

  // 일별 집계 (같은 날짜에 여러 기록이 있을 수 있음)
  const dailyPrices: Record<string, { lowest: number; highest: number; count: number }> = {};

  for (const record of history || []) {
    const date = record.recorded_at.split('T')[0];
    if (!dailyPrices[date]) {
      dailyPrices[date] = { lowest: record.lowest_price, highest: record.highest_price, count: 1 };
    } else {
      dailyPrices[date].lowest = Math.min(dailyPrices[date].lowest, record.lowest_price);
      dailyPrices[date].highest = Math.max(dailyPrices[date].highest, record.highest_price);
      dailyPrices[date].count++;
    }
  }

  const chartData = Object.entries(dailyPrices)
    .map(([date, data]) => ({
      date,
      lowestPrice: data.lowest,
      highestPrice: data.highest,
    }))
    .sort((a, b) => a.date.localeCompare(b.date));

  return NextResponse.json({
    product: {
      id: product.id,
      name: product.name,
      brand: product.brand,
    },
    stats,
    history: chartData,
    period: {
      days: maxDays,
      from: startDate.toISOString().split('T')[0],
      to: new Date().toISOString().split('T')[0],
    },
  });
}
