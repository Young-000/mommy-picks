import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/data/datasources/supabase/server';
import { withRateLimit } from '@/lib/rate-limit';

type RouteParams = {
  params: Promise<{ id: string }>;
};

export interface AgeMentionSummary {
  productId: string;
  productName: string;
  totalMentions: number;
  minAgeMonths: number | null;
  maxAgeMonths: number | null;
  avgAgeMonths: number | null;
  mostMentionedAgeGroup: string | null;
  avgSentiment: number | null;
  recommendationRate: number;
  ageDistribution: Array<{
    ageGroup: string;
    count: number;
    percentage: number;
  }>;
}

// GET: 제품의 연령 언급 데이터 조회
export async function GET(request: NextRequest, { params }: RouteParams) {
  const rateLimit = withRateLimit(request, 'search');
  if (!rateLimit.allowed) {
    return rateLimit.response;
  }

  const { id } = await params;
  const supabase = await createServerSupabaseClient();

  // 1. 제품 정보 확인
  const { data: product, error: productError } = await supabase
    .from('products')
    .select('id, name')
    .eq('id', id)
    .single();

  if (productError || !product) {
    return NextResponse.json(
      { error: '제품을 찾을 수 없습니다' },
      { status: 404, headers: rateLimit.headers }
    );
  }

  // 2. 연령 언급 데이터 조회 (product_id로만 조회 - product_name에 특수문자가 있으면 쿼리 파싱 오류 발생)
  const { data: mentions, error: mentionsError } = await supabase
    .from('product_age_mentions')
    .select('*')
    .eq('product_id', id)
    .order('mentioned_age_months', { ascending: true });

  if (mentionsError) {
    console.error('[AgeMentions API] Error:', mentionsError);
    return NextResponse.json(
      { error: '연령 언급 데이터 조회 실패' },
      { status: 500, headers: rateLimit.headers }
    );
  }

  // 3. 통계 계산
  if (!mentions || mentions.length === 0) {
    return NextResponse.json(
      {
        productId: id,
        productName: product.name,
        totalMentions: 0,
        minAgeMonths: null,
        maxAgeMonths: null,
        avgAgeMonths: null,
        mostMentionedAgeGroup: null,
        avgSentiment: null,
        recommendationRate: 0,
        ageDistribution: [],
      } as AgeMentionSummary,
      { headers: { ...rateLimit.headers, 'Cache-Control': 'public, max-age=300' } }
    );
  }

  // 연령 통계 계산
  const ages = mentions.map((m) => m.mentioned_age_months);
  const sentiments = mentions
    .map((m) => m.sentiment)
    .filter((s): s is number => s !== null);

  // 6개월 단위 그룹화
  const ageGroups: Record<number, number> = {};
  for (const age of ages) {
    const group = Math.floor(age / 6) * 6;
    ageGroups[group] = (ageGroups[group] || 0) + 1;
  }

  // 가장 많이 언급된 연령대
  const sortedGroups = Object.entries(ageGroups).sort((a, b) => b[1] - a[1]);
  const mostMentionedGroup = sortedGroups[0];

  // 연령 그룹 라벨 포맷
  const formatAgeGroup = (startMonths: number): string => {
    const endMonths = startMonths + 6;
    if (startMonths < 12) {
      return `${startMonths}-${endMonths}개월`;
    }
    const startYears = Math.floor(startMonths / 12);
    const endYears = Math.floor(endMonths / 12);
    if (startYears === endYears) {
      return `${startYears}세`;
    }
    return `${startYears}-${endYears}세`;
  };

  // 분포 데이터 생성
  const ageDistribution = sortedGroups.map(([group, count]) => ({
    ageGroup: formatAgeGroup(parseInt(group, 10)),
    count,
    percentage: Math.round((count / mentions.length) * 100),
  }));

  const summary: AgeMentionSummary = {
    productId: id,
    productName: product.name,
    totalMentions: mentions.length,
    minAgeMonths: Math.min(...ages),
    maxAgeMonths: Math.max(...ages),
    avgAgeMonths: Math.round(ages.reduce((a, b) => a + b, 0) / ages.length),
    mostMentionedAgeGroup: mostMentionedGroup
      ? formatAgeGroup(parseInt(mostMentionedGroup[0], 10))
      : null,
    avgSentiment:
      sentiments.length > 0
        ? Math.round((sentiments.reduce((a, b) => a + b, 0) / sentiments.length) * 100) / 100
        : null,
    recommendationRate: Math.round(
      (mentions.filter((m) => m.is_recommendation).length / mentions.length) * 100
    ),
    ageDistribution,
  };

  return NextResponse.json(summary, {
    headers: { ...rateLimit.headers, 'Cache-Control': 'public, max-age=300' },
  });
}
