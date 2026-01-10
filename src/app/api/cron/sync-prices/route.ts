import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/data/datasources/supabase/server';
import { aggregatePricesAndSave } from '@/data/external/price-aggregator';
import { processePriceAlerts } from '@/lib/notifications';

// Vercel Cron 인증 토큰
const CRON_SECRET = process.env.CRON_SECRET;

/**
 * 가격 동기화 Cron Job
 * Vercel에서 정기 실행됨 (vercel.json에서 설정)
 *
 * 실행 주기: 매 6시간
 */
export async function GET(request: NextRequest) {
  // Cron 인증 확인
  const authHeader = request.headers.get('authorization');
  if (CRON_SECRET && authHeader !== `Bearer ${CRON_SECRET}`) {
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401 }
    );
  }

  const startTime = Date.now();
  const results = {
    success: true,
    processed: 0,
    updated: 0,
    errors: [] as string[],
    alerts: { processed: 0, notified: 0 },
    duration: 0,
  };

  try {
    const supabase = await createServerSupabaseClient();

    // 1. 활성 제품 목록 조회 (최근 조회 또는 북마크된 제품)
    const { data: products, error } = await supabase
      .from('products')
      .select('id, name, brand')
      .order('updated_at', { ascending: false })
      .limit(100); // 한 번에 최대 100개

    if (error) {
      results.success = false;
      results.errors.push(`DB query error: ${error.message}`);
      return NextResponse.json(results, { status: 500 });
    }

    // 2. 각 제품의 가격 업데이트
    for (const product of products || []) {
      try {
        results.processed++;
        const priceResult = await aggregatePricesAndSave(
          product.id,
          product.name,
          product.brand
        );

        if (priceResult.priceList.length > 0) {
          results.updated++;
        }
      } catch (err) {
        results.errors.push(`Product ${product.id}: ${(err as Error).message}`);
      }

      // Rate limiting: 각 요청 간 100ms 대기
      await new Promise((resolve) => setTimeout(resolve, 100));
    }

    // 3. 가격 알림 처리
    results.alerts = await processePriceAlerts();

  } catch (error) {
    results.success = false;
    results.errors.push(`Unexpected error: ${(error as Error).message}`);
  }

  results.duration = Date.now() - startTime;

  // 로깅
  console.log('[Cron] Sync prices completed:', {
    processed: results.processed,
    updated: results.updated,
    alerts: results.alerts,
    duration: `${results.duration}ms`,
  });

  return NextResponse.json(results);
}

// Vercel Cron 설정 (Edge Runtime에서는 지원되지 않음)
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
