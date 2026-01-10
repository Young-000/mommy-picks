import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/data/datasources/supabase/server';
import { communityTrends } from '@/data/external/community-trends';

// Vercel Cron 인증 토큰
const CRON_SECRET = process.env.CRON_SECRET;

// 카테고리별 키워드
const CATEGORY_KEYWORDS: Record<string, string[]> = {
  toy: ['장난감', '블록', '레고', '뽀로로', '완구', '인형'],
  book: ['책', '그림책', '동화책', '사운드북', '세이펜'],
  feeding: ['젖병', '분유', '이유식', '수유', '식기'],
  stroller: ['유모차', '카시트', '바운서'],
  diaper: ['기저귀', '물티슈'],
  furniture: ['아기침대', '범퍼침대', '하이체어'],
  clothing: ['아기옷', '유아복', '내의'],
};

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

/**
 * 샘플 트렌드 데이터 생성
 * TODO: 실제 API 연동 시 교체
 */
function generateSampleTrends(): TrendData[] {
  return [
    // 장난감
    { keyword: '레고 듀플로 세트', category: 'toy', mentionCount: 2150 + Math.floor(Math.random() * 200), sentimentScore: 0.87, source: 'generated' },
    { keyword: '뽀로로 블록', category: 'toy', mentionCount: 1820 + Math.floor(Math.random() * 150), sentimentScore: 0.82, source: 'generated' },
    { keyword: '플레이모빌 소방서', category: 'toy', mentionCount: 1450 + Math.floor(Math.random() * 100), sentimentScore: 0.85, source: 'generated' },
    { keyword: '실바니안 패밀리', category: 'toy', mentionCount: 1280 + Math.floor(Math.random() * 100), sentimentScore: 0.88, source: 'generated' },
    { keyword: '하베브릭스 원목블록', category: 'toy', mentionCount: 980 + Math.floor(Math.random() * 80), sentimentScore: 0.84, source: 'generated' },

    // 책
    { keyword: '사운드북 세이펜', category: 'book', mentionCount: 1950 + Math.floor(Math.random() * 180), sentimentScore: 0.89, source: 'generated' },
    { keyword: '아기 첫 촉감책', category: 'book', mentionCount: 1680 + Math.floor(Math.random() * 120), sentimentScore: 0.91, source: 'generated' },
    { keyword: '영어동화 리틀팍스', category: 'book', mentionCount: 1420 + Math.floor(Math.random() * 100), sentimentScore: 0.78, source: 'generated' },

    // 수유용품
    { keyword: '닥터브라운 젖병', category: 'feeding', mentionCount: 2380 + Math.floor(Math.random() * 200), sentimentScore: 0.92, source: 'generated' },
    { keyword: '코모토모 젖병', category: 'feeding', mentionCount: 2100 + Math.floor(Math.random() * 180), sentimentScore: 0.88, source: 'generated' },
    { keyword: '분유포트 추천', category: 'feeding', mentionCount: 1780 + Math.floor(Math.random() * 150), sentimentScore: 0.81, source: 'generated' },

    // 유모차
    { keyword: '스토케 익스플로리', category: 'stroller', mentionCount: 1920 + Math.floor(Math.random() * 160), sentimentScore: 0.90, source: 'generated' },
    { keyword: '부가부 폭스5', category: 'stroller', mentionCount: 1650 + Math.floor(Math.random() * 130), sentimentScore: 0.87, source: 'generated' },
    { keyword: '휴대용 유모차 추천', category: 'stroller', mentionCount: 2200 + Math.floor(Math.random() * 180), sentimentScore: 0.83, source: 'generated' },

    // 기저귀
    { keyword: '팸퍼스 프리미엄', category: 'diaper', mentionCount: 2580 + Math.floor(Math.random() * 220), sentimentScore: 0.86, source: 'generated' },
    { keyword: '하기스 네이처', category: 'diaper', mentionCount: 2350 + Math.floor(Math.random() * 200), sentimentScore: 0.84, source: 'generated' },
    { keyword: '밤기저귀 추천', category: 'diaper', mentionCount: 1890 + Math.floor(Math.random() * 150), sentimentScore: 0.78, source: 'generated' },

    // 의류
    { keyword: '겨울 패딩 유아', category: 'clothing', mentionCount: 3200 + Math.floor(Math.random() * 300), sentimentScore: 0.82, source: 'generated' },
    { keyword: '유아복 세일', category: 'clothing', mentionCount: 4100 + Math.floor(Math.random() * 400), sentimentScore: 0.94, source: 'generated' },

    // 가구
    { keyword: '범퍼침대 추천', category: 'furniture', mentionCount: 1420 + Math.floor(Math.random() * 100), sentimentScore: 0.81, source: 'generated' },
    { keyword: '아기식탁의자', category: 'furniture', mentionCount: 1580 + Math.floor(Math.random() * 120), sentimentScore: 0.85, source: 'generated' },
  ];
}

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
