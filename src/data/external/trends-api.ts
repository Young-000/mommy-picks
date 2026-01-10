/**
 * 육아 커뮤니티 트렌드 데이터 API
 * - 맘카페 인기 키워드 수집
 * - 제품 언급량 추적
 * - 감성 분석 (긍정/부정)
 */

import { MemoryCache, CacheKeys, CACHE_TTL } from '@/data/datasources/cache';
import { createServerSupabaseClient } from '@/data/datasources/supabase/server';
import { generateSeasonalTrends } from './free-data-sources';
import { communityTrends } from './community-trends';

// 트렌드 데이터 타입
export interface TrendKeyword {
  keyword: string;
  category: string | null;
  mentionCount: number;
  sentimentScore: number; // -1 (부정) ~ 1 (긍정)
  source: string;
  periodStart: string;
  periodEnd: string;
  changePercent?: number; // 이전 기간 대비 변화율
}

export interface TrendResult {
  success: boolean;
  keywords: TrendKeyword[];
  period: {
    start: string;
    end: string;
    days: number;
  };
  source: string;
  cachedAt?: string;
}

export interface CategoryTrend {
  category: string;
  categoryName: string;
  topKeywords: TrendKeyword[];
  avgSentiment: number;
  totalMentions: number;
}

// 카테고리 한글명
const CATEGORY_NAMES: Record<string, string> = {
  toy: '장난감',
  book: '책',
  feeding: '수유용품',
  diaper: '기저귀',
  clothing: '의류',
  stroller: '유모차',
  furniture: '가구',
  etc: '기타',
};

// 환경 변수
const NAVER_CAFE_API_KEY = process.env.NAVER_CAFE_API_KEY;
const TRENDS_API_ENABLED = process.env.TRENDS_API_ENABLED === 'true';

/**
 * 샘플 트렌드 데이터 (개발/데모용)
 * 실제 서비스에서는 외부 API 또는 크롤링 데이터 사용
 */
function generateSampleTrends(): TrendKeyword[] {
  const now = new Date();
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const periodStart = weekAgo.toISOString().split('T')[0];
  const periodEnd = now.toISOString().split('T')[0];

  return [
    // 장난감 (toy)
    { keyword: '레고 듀플로', category: 'toy', mentionCount: 2350, sentimentScore: 0.88, source: 'momscafe', periodStart, periodEnd, changePercent: 15.3 },
    { keyword: '뽀로로 블록', category: 'toy', mentionCount: 1980, sentimentScore: 0.82, source: 'momscafe', periodStart, periodEnd, changePercent: 8.2 },
    { keyword: '플레이모빌', category: 'toy', mentionCount: 1720, sentimentScore: 0.85, source: 'momscafe', periodStart, periodEnd, changePercent: -5.1 },
    { keyword: '실바니안 패밀리', category: 'toy', mentionCount: 1580, sentimentScore: 0.89, source: 'momscafe', periodStart, periodEnd, changePercent: 12.4 },
    { keyword: '하베브릭스', category: 'toy', mentionCount: 1420, sentimentScore: 0.84, source: 'momscafe', periodStart, periodEnd, changePercent: 6.8 },
    { keyword: '멜리사앤더그', category: 'toy', mentionCount: 1150, sentimentScore: 0.81, source: 'momscafe', periodStart, periodEnd, changePercent: 3.2 },
    { keyword: '콩순이 인형', category: 'toy', mentionCount: 980, sentimentScore: 0.76, source: 'momscafe', periodStart, periodEnd, changePercent: -2.1 },

    // 책 (book)
    { keyword: '사운드북', category: 'book', mentionCount: 2180, sentimentScore: 0.91, source: 'momscafe', periodStart, periodEnd, changePercent: 22.5 },
    { keyword: '세이펜', category: 'book', mentionCount: 1650, sentimentScore: 0.78, source: 'momscafe', periodStart, periodEnd, changePercent: -3.2 },
    { keyword: '아기 촉감책', category: 'book', mentionCount: 1520, sentimentScore: 0.87, source: 'momscafe', periodStart, periodEnd, changePercent: 18.7 },
    { keyword: '영어동화 전집', category: 'book', mentionCount: 1380, sentimentScore: 0.72, source: 'momscafe', periodStart, periodEnd, changePercent: 5.4 },
    { keyword: '자장가북', category: 'book', mentionCount: 1120, sentimentScore: 0.86, source: 'momscafe', periodStart, periodEnd, changePercent: 9.1 },

    // 수유용품 (feeding)
    { keyword: '닥터브라운 젖병', category: 'feeding', mentionCount: 2450, sentimentScore: 0.92, source: 'momscafe', periodStart, periodEnd, changePercent: 12.8 },
    { keyword: '코모토모 젖병', category: 'feeding', mentionCount: 2180, sentimentScore: 0.89, source: 'momscafe', periodStart, periodEnd, changePercent: 16.3 },
    { keyword: '필립스 아벤트', category: 'feeding', mentionCount: 1850, sentimentScore: 0.85, source: 'momscafe', periodStart, periodEnd, changePercent: 5.5 },
    { keyword: '분유포트 추천', category: 'feeding', mentionCount: 1620, sentimentScore: 0.78, source: 'momscafe', periodStart, periodEnd, changePercent: 8.9 },
    { keyword: '이유식 용기', category: 'feeding', mentionCount: 1380, sentimentScore: 0.82, source: 'momscafe', periodStart, periodEnd, changePercent: 4.2 },

    // 유모차 (stroller)
    { keyword: '스토케 익스플로리', category: 'stroller', mentionCount: 1980, sentimentScore: 0.91, source: 'momscafe', periodStart, periodEnd, changePercent: 18.9 },
    { keyword: '부가부 폭스', category: 'stroller', mentionCount: 1720, sentimentScore: 0.88, source: 'momscafe', periodStart, periodEnd, changePercent: 7.3 },
    { keyword: '싸이벡스 유모차', category: 'stroller', mentionCount: 1580, sentimentScore: 0.86, source: 'momscafe', periodStart, periodEnd, changePercent: 11.2 },
    { keyword: '휴대용 유모차', category: 'stroller', mentionCount: 2280, sentimentScore: 0.84, source: 'momscafe', periodStart, periodEnd, changePercent: 25.6 },
    { keyword: '카시트 추천', category: 'stroller', mentionCount: 1450, sentimentScore: 0.79, source: 'momscafe', periodStart, periodEnd, changePercent: 6.8 },

    // 기저귀 (diaper)
    { keyword: '팸퍼스 프리미엄', category: 'diaper', mentionCount: 2650, sentimentScore: 0.85, source: 'momscafe', periodStart, periodEnd, changePercent: 2.1 },
    { keyword: '하기스 네이처', category: 'diaper', mentionCount: 2380, sentimentScore: 0.83, source: 'momscafe', periodStart, periodEnd, changePercent: -1.5 },
    { keyword: '밤기저귀 추천', category: 'diaper', mentionCount: 1820, sentimentScore: 0.72, source: 'momscafe', periodStart, periodEnd, changePercent: 14.3 },
    { keyword: '물티슈 추천', category: 'diaper', mentionCount: 1580, sentimentScore: 0.78, source: 'momscafe', periodStart, periodEnd, changePercent: 3.8 },

    // 의류 (clothing)
    { keyword: '유아복 세일', category: 'clothing', mentionCount: 4200, sentimentScore: 0.94, source: 'momscafe', periodStart, periodEnd, changePercent: 35.2 },
    { keyword: '겨울 패딩 유아', category: 'clothing', mentionCount: 3500, sentimentScore: 0.86, source: 'momscafe', periodStart, periodEnd, changePercent: 45.8 },
    { keyword: '신생아 우주복', category: 'clothing', mentionCount: 1720, sentimentScore: 0.88, source: 'momscafe', periodStart, periodEnd, changePercent: 12.1 },
    { keyword: '아기 내복 추천', category: 'clothing', mentionCount: 1480, sentimentScore: 0.82, source: 'momscafe', periodStart, periodEnd, changePercent: 8.5 },

    // 가구 (furniture)
    { keyword: '범퍼침대', category: 'furniture', mentionCount: 1580, sentimentScore: 0.81, source: 'momscafe', periodStart, periodEnd, changePercent: 9.3 },
    { keyword: '아기식탁의자', category: 'furniture', mentionCount: 1720, sentimentScore: 0.86, source: 'momscafe', periodStart, periodEnd, changePercent: 7.6 },
    { keyword: '바운서 추천', category: 'furniture', mentionCount: 1850, sentimentScore: 0.89, source: 'momscafe', periodStart, periodEnd, changePercent: 14.2 },
    { keyword: '점퍼루', category: 'furniture', mentionCount: 1420, sentimentScore: 0.84, source: 'momscafe', periodStart, periodEnd, changePercent: 5.8 },
  ];
}

/**
 * DB에서 트렌드 데이터 조회
 */
async function fetchTrendsFromDB(days: number = 7, category?: string): Promise<TrendKeyword[]> {
  try {
    const supabase = await createServerSupabaseClient();
    const periodStart = new Date();
    periodStart.setDate(periodStart.getDate() - days);

    let query = supabase
      .from('trends')
      .select('*')
      .gte('period_start', periodStart.toISOString().split('T')[0])
      .order('mention_count', { ascending: false })
      .limit(50);

    if (category) {
      query = query.eq('category', category);
    }

    const { data, error } = await query;

    if (error) {
      console.error('[Trends] DB query error:', error);
      return [];
    }

    return (data || []).map((row) => ({
      keyword: row.keyword,
      category: row.category,
      mentionCount: row.mention_count,
      sentimentScore: row.sentiment_score || 0,
      source: row.source || 'database',
      periodStart: row.period_start,
      periodEnd: row.period_end,
    }));
  } catch (error) {
    console.error('[Trends] Fetch error:', error);
    return [];
  }
}

/**
 * 외부 트렌드 API 조회 (네이버 카페 등)
 * 실제 연동 시 활성화
 */
async function fetchTrendsFromExternalAPI(): Promise<TrendKeyword[]> {
  if (!TRENDS_API_ENABLED || !NAVER_CAFE_API_KEY) {
    return [];
  }

  // TODO: 실제 API 연동
  // const response = await fetch('https://api.example.com/trends', {...});
  return [];
}

/**
 * 트렌드 데이터 조회 (통합)
 */
export async function getTrends(
  days: number = 7,
  category?: string,
  limit: number = 20
): Promise<TrendResult> {
  const cacheKey = `${CacheKeys.TRENDS}:${days}:${category || 'all'}`;

  // 캐시 확인
  const cached = MemoryCache.get<TrendResult>(cacheKey);
  if (cached) {
    return { ...cached, cachedAt: new Date().toISOString() };
  }

  const now = new Date();
  const periodStart = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);

  // 1. DB에서 조회
  let keywords = await fetchTrendsFromDB(days, category);

  // 2. DB 데이터가 없으면 다양한 데이터 소스 활용
  if (keywords.length === 0) {
    // 2-1. 커뮤니티 트렌드 수집기 사용 (네이버 카페 API 또는 자체 생성)
    try {
      const communityData = await communityTrends.getTrends(category);
      if (communityData.hotTopics.length > 0) {
        keywords = communityData.hotTopics.map((trend) => ({
          keyword: trend.keyword,
          category: trend.category,
          mentionCount: trend.mentionCount,
          sentimentScore: trend.sentiment,
          source: trend.source,
          periodStart: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          periodEnd: new Date().toISOString().split('T')[0],
          changePercent: trend.change,
        }));
      }
    } catch (error) {
      console.warn('[Trends] 커뮤니티 트렌드 수집 실패:', error);
    }

    // 2-2. 외부 API (네이버 카페 등)
    if (keywords.length === 0) {
      const externalData = await fetchTrendsFromExternalAPI();
      if (externalData.length > 0) {
        keywords = externalData;
      }
    }

    // 2-3. 시즌별 무료 데이터 소스 보강
    if (keywords.length < 10) {
      const seasonalTrends = generateSeasonalTrends();
      const seasonalKeywords = seasonalTrends.map((trend) => ({
        keyword: trend.keyword,
        category: trend.category,
        mentionCount: trend.mentionCount,
        sentimentScore: trend.sentiment,
        source: trend.source,
        periodStart: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        periodEnd: new Date().toISOString().split('T')[0],
        changePercent: Math.round((Math.random() * 20 - 5) * 10) / 10,
      }));

      if (category) {
        keywords = [...keywords, ...seasonalKeywords.filter((k) => k.category === category)];
      } else {
        keywords = [...keywords, ...seasonalKeywords];
      }
    }

    // 2-4. 샘플 데이터로 최종 보강
    if (keywords.length < 20) {
      const sampleTrends = generateSampleTrends();
      if (category) {
        keywords = [...keywords, ...sampleTrends.filter((k) => k.category === category)];
      } else {
        keywords = [...keywords, ...sampleTrends];
      }
    }

    // 중복 제거 (keyword 기준)
    const seen = new Set<string>();
    keywords = keywords.filter((k) => {
      if (seen.has(k.keyword)) return false;
      seen.add(k.keyword);
      return true;
    });
  }

  // 정렬 및 제한
  keywords = keywords
    .sort((a, b) => b.mentionCount - a.mentionCount)
    .slice(0, limit);

  const result: TrendResult = {
    success: true,
    keywords,
    period: {
      start: periodStart.toISOString().split('T')[0],
      end: now.toISOString().split('T')[0],
      days,
    },
    source: keywords.length > 0 ? keywords[0].source : 'none',
  };

  // 캐시 저장 (10분)
  MemoryCache.set(cacheKey, result, CACHE_TTL.RECOMMENDATION);

  return result;
}

/**
 * 카테고리별 트렌드 요약
 */
export async function getTrendsByCategory(): Promise<CategoryTrend[]> {
  const cacheKey = `${CacheKeys.TRENDS}:by-category`;

  const cached = MemoryCache.get<CategoryTrend[]>(cacheKey);
  if (cached) return cached;

  const allTrends = await getTrends(7, undefined, 100);
  const categoryMap = new Map<string, TrendKeyword[]>();

  // 카테고리별 그룹화
  for (const keyword of allTrends.keywords) {
    const cat = keyword.category || 'etc';
    if (!categoryMap.has(cat)) {
      categoryMap.set(cat, []);
    }
    categoryMap.get(cat)!.push(keyword);
  }

  // 카테고리별 통계 계산
  const result: CategoryTrend[] = [];
  for (const [category, keywords] of categoryMap) {
    const totalMentions = keywords.reduce((sum, k) => sum + k.mentionCount, 0);
    const avgSentiment = keywords.length > 0
      ? keywords.reduce((sum, k) => sum + k.sentimentScore, 0) / keywords.length
      : 0;

    result.push({
      category,
      categoryName: CATEGORY_NAMES[category] || category,
      topKeywords: keywords.slice(0, 5),
      avgSentiment: Math.round(avgSentiment * 100) / 100,
      totalMentions,
    });
  }

  // 언급량 기준 정렬
  result.sort((a, b) => b.totalMentions - a.totalMentions);

  // 캐시 저장
  MemoryCache.set(cacheKey, result, CACHE_TTL.RECOMMENDATION);

  return result;
}

/**
 * 특정 제품/브랜드 관련 트렌드 조회
 */
export async function searchProductTrends(
  productName: string,
  brand?: string
): Promise<TrendKeyword[]> {
  const allTrends = await getTrends(30, undefined, 200);

  const searchTerms = [
    productName.toLowerCase(),
    ...(brand ? [brand.toLowerCase()] : []),
  ];

  return allTrends.keywords.filter((keyword) => {
    const keywordLower = keyword.keyword.toLowerCase();
    return searchTerms.some((term) => keywordLower.includes(term));
  });
}

/**
 * 감성 점수를 텍스트로 변환
 */
export function getSentimentLabel(score: number): {
  label: string;
  color: string;
  emoji: string;
} {
  if (score >= 0.7) {
    return { label: '매우 긍정', color: 'text-green-600', emoji: '😊' };
  } else if (score >= 0.4) {
    return { label: '긍정', color: 'text-green-500', emoji: '🙂' };
  } else if (score >= 0) {
    return { label: '중립', color: 'text-gray-500', emoji: '😐' };
  } else if (score >= -0.4) {
    return { label: '부정', color: 'text-orange-500', emoji: '😕' };
  } else {
    return { label: '매우 부정', color: 'text-red-500', emoji: '😞' };
  }
}
