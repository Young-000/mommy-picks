import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/data/datasources/supabase/server';
import { communityTrends } from '@/data/external/community-trends';

// Vercel Cron 인증 토큰
const CRON_SECRET = process.env.CRON_SECRET;

interface TrendData {
  keyword: string;
  category: string | null;
  mentionCount: number;
  sentimentScore: number;
  source: string;
}

/**
 * 트렌드 동기화 Cron Job
 *
 * 실행 주기: 매일 06:00
 */
export async function GET(request: NextRequest) {
  // Cron 인증 확인
  const authHeader = request.headers.get('authorization');
  if (CRON_SECRET && authHeader !== `Bearer ${CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const startTime = Date.now();
  const results = {
    success: true,
    collected: 0,
    saved: 0,
    errors: [] as string[],
    duration: 0,
  };

  try {
    // 커뮤니티 트렌드 수집기에서 실제 데이터 수집
    const communityInsights = await communityTrends.getTrends();

    // communityTrends에서 수집된 데이터를 TrendData 형식으로 변환
    const trends: TrendData[] = communityInsights.hotTopics.map((topic) => ({
      keyword: topic.keyword,
      category: topic.category !== 'general' ? topic.category : null,
      mentionCount: topic.mentionCount,
      sentimentScore: topic.sentiment,
      source: topic.source,
    }));

    // 급상승 키워드도 추가
    for (const rising of communityInsights.risingKeywords) {
      if (!trends.find(t => t.keyword === rising.keyword)) {
        trends.push({
          keyword: rising.keyword,
          category: rising.category !== 'general' ? rising.category : null,
          mentionCount: rising.mentionCount,
          sentimentScore: rising.sentiment,
          source: rising.source,
        });
      }
    }

    results.collected = trends.length;

    // DB에 저장
    const supabase = await createServerSupabaseClient();
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    for (const trend of trends) {
      const { error } = await supabase.from('trends').insert({
        keyword: trend.keyword,
        category: trend.category,
        mention_count: trend.mentionCount,
        sentiment_score: trend.sentimentScore,
        source: trend.source,
        period_start: weekAgo.toISOString().split('T')[0],
        period_end: now.toISOString().split('T')[0],
      });

      if (!error) {
        results.saved++;
      } else {
        results.errors.push(`${trend.keyword}: ${error.message}`);
      }
    }

    // 30일 이상 오래된 트렌드 삭제
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    await supabase
      .from('trends')
      .delete()
      .lt('created_at', thirtyDaysAgo.toISOString());

  } catch (error) {
    results.success = false;
    results.errors.push(`Unexpected error: ${(error as Error).message}`);
  }

  results.duration = Date.now() - startTime;

  console.log('[Cron] Sync trends completed:', {
    collected: results.collected,
    saved: results.saved,
    duration: `${results.duration}ms`,
  });

  return NextResponse.json(results);
}

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
