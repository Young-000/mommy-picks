/**
 * 연령 언급 분석기
 *
 * 네이버 블로그 API를 통해 제품 관련 블로그 글을 검색하고,
 * 연령 언급 패턴을 추출하여 제품의 실제 사용 연령대를 분석합니다.
 *
 * 환경변수:
 * - NAVER_CLIENT_ID: 네이버 개발자센터 Client ID
 * - NAVER_CLIENT_SECRET: 네이버 개발자센터 Client Secret
 *
 * API 제한: 일 25,000건 (쇼핑 API와 공유)
 */

import { withCache, CacheKeys, CACHE_TTL } from '@/data/datasources/cache';
import { withRetry, fetchWithTimeout, naverRateLimiter } from './retry-handler';
import { extractAges } from '@/lib/age-parser';

// ============================================
// Types
// ============================================

export interface NaverBlogItem {
  title: string;
  link: string;
  description: string;
  bloggername: string;
  bloggerlink: string;
  postdate: string; // YYYYMMDD 형식
}

export interface NaverBlogSearchResponse {
  lastBuildDate: string;
  total: number;
  start: number;
  display: number;
  items: NaverBlogItem[];
}

export interface BlogSearchOptions {
  query: string;
  display?: number; // 결과 수 (기본 10, 최대 100)
  start?: number; // 시작 위치 (기본 1, 최대 1000)
  sort?: 'sim' | 'date'; // 정렬: 정확도, 날짜순
}

export interface AgeMention {
  productName: string;
  sourceType: 'blog';
  sourceUrl: string;
  sourceTitle: string;
  sourceDate: Date | null;
  mentionedAgeMonths: number;
  ageExpression: string;
  mentionContext: string;
  sentiment: number | null; // -1 ~ 1
  isRecommendation: boolean;
}

export interface AgeAnalysisResult {
  productName: string;
  mentions: AgeMention[];
  summary: {
    totalMentions: number;
    minAgeMonths: number | null;
    maxAgeMonths: number | null;
    mostMentionedAgeGroup: string | null;
    avgSentiment: number | null;
    recommendationRate: number;
  };
}

// ============================================
// Sentiment Analysis (Simple)
// ============================================

const POSITIVE_KEYWORDS = [
  '좋아해요', '좋아합니다', '좋아요', '추천', '만족', '최고',
  '잘 놀아', '잘 가지고 놀아', '너무 좋아', '엄청 좋아', '정말 좋아',
  '대만족', '강추', '좋은', '훌륭', '사길 잘했',
];

const NEGATIVE_KEYWORDS = [
  '별로', '실망', '후회', '안 좋아', '안좋아', '싫어',
  '관심 없', '관심없', '안 가지고 놀', '손도 안 대',
  '비추', '아쉬워', '아쉬움', '애매', '그닥',
];

const RECOMMENDATION_KEYWORDS = [
  '추천', '추천해요', '추천합니다', '강추', '강력추천', '꼭 사세요',
];

function analyzeSentiment(text: string): number | null {
  const lowerText = text.toLowerCase();

  let positiveCount = 0;
  let negativeCount = 0;

  for (const keyword of POSITIVE_KEYWORDS) {
    if (lowerText.includes(keyword)) positiveCount++;
  }

  for (const keyword of NEGATIVE_KEYWORDS) {
    if (lowerText.includes(keyword)) negativeCount++;
  }

  if (positiveCount === 0 && negativeCount === 0) {
    return null; // 감성 판단 불가
  }

  // -1 ~ 1 범위로 정규화
  const total = positiveCount + negativeCount;
  return (positiveCount - negativeCount) / total;
}

function isRecommendation(text: string): boolean {
  const lowerText = text.toLowerCase();
  return RECOMMENDATION_KEYWORDS.some((keyword) => lowerText.includes(keyword));
}

// ============================================
// Naver Blog API
// ============================================

class NaverBlogAPI {
  private clientId: string;
  private clientSecret: string;
  private baseUrl = 'https://openapi.naver.com/v1/search/blog.json';

  constructor() {
    this.clientId = process.env.NAVER_CLIENT_ID || '';
    this.clientSecret = process.env.NAVER_CLIENT_SECRET || '';
  }

  isConfigured(): boolean {
    return !!(this.clientId && this.clientSecret);
  }

  async search(options: BlogSearchOptions): Promise<NaverBlogSearchResponse | null> {
    if (!this.isConfigured()) {
      console.warn('[NaverBlogAPI] API 키가 설정되지 않았습니다.');
      return null;
    }

    const params = new URLSearchParams({
      query: options.query,
      display: String(options.display || 20),
      start: String(options.start || 1),
      sort: options.sort || 'sim',
    });

    const url = `${this.baseUrl}?${params}`;
    const cacheKey = CacheKeys.externalSearch('naver-blog', options.query);

    try {
      return await withCache(
        cacheKey,
        async () => {
          await naverRateLimiter.acquire();

          return withRetry(
            async () => {
              const response = await fetchWithTimeout(url, {
                headers: {
                  'X-Naver-Client-Id': this.clientId,
                  'X-Naver-Client-Secret': this.clientSecret,
                },
                timeout: 10000,
              });

              if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`네이버 블로그 API 오류: ${response.status} - ${errorText}`);
              }

              return response.json();
            },
            {
              maxRetries: 3,
              delayMs: 1000,
              onRetry: (attempt, error) => {
                console.warn(`[NaverBlogAPI] 재시도 ${attempt}: ${error.message}`);
              },
            }
          );
        },
        CACHE_TTL.EXTERNAL_API
      );
    } catch (error) {
      console.error('[NaverBlogAPI] 호출 실패:', error);
      return null;
    }
  }

  /**
   * HTML 태그 제거
   */
  cleanText(text: string): string {
    return text.replace(/<[^>]*>/g, '').replace(/&[^;]+;/g, ' ');
  }

  /**
   * 날짜 문자열을 Date 객체로 변환 (YYYYMMDD → Date)
   */
  parseDate(dateStr: string): Date | null {
    if (!dateStr || dateStr.length !== 8) return null;

    const year = parseInt(dateStr.substring(0, 4), 10);
    const month = parseInt(dateStr.substring(4, 6), 10) - 1;
    const day = parseInt(dateStr.substring(6, 8), 10);

    return new Date(year, month, day);
  }
}

// 싱글톤 인스턴스
const naverBlogAPI = new NaverBlogAPI();

// ============================================
// Age Mention Analyzer
// ============================================

export class AgeMentionAnalyzer {
  /**
   * 제품명으로 블로그를 검색하고 연령 언급을 분석합니다.
   */
  async analyzeProduct(
    productName: string,
    options?: {
      maxResults?: number;
      includeAge?: boolean; // "XX개월" 키워드 포함 검색
    }
  ): Promise<AgeAnalysisResult> {
    const { maxResults = 50, includeAge = true } = options || {};

    const mentions: AgeMention[] = [];

    // 1. 기본 검색
    const baseQuery = productName;
    const baseResults = await this.searchAndExtract(baseQuery, productName, maxResults / 2);
    mentions.push(...baseResults);

    // 2. 연령 키워드 포함 검색 (선택적)
    if (includeAge) {
      const ageQueries = [
        `${productName} 개월`,
        `${productName} 아기`,
        `${productName} 아이`,
      ];

      for (const query of ageQueries) {
        const results = await this.searchAndExtract(query, productName, 10);
        mentions.push(...results);
      }
    }

    // 중복 제거 (URL 기준)
    const uniqueMentions = this.deduplicateMentions(mentions);

    return {
      productName,
      mentions: uniqueMentions,
      summary: this.calculateSummary(uniqueMentions),
    };
  }

  /**
   * 블로그 검색 후 연령 언급 추출
   */
  private async searchAndExtract(
    query: string,
    productName: string,
    maxResults: number
  ): Promise<AgeMention[]> {
    const mentions: AgeMention[] = [];

    // 페이지네이션 (네이버 API는 한 번에 최대 100개)
    const pageSize = Math.min(maxResults, 100);
    const result = await naverBlogAPI.search({
      query,
      display: pageSize,
      sort: 'sim',
    });

    if (!result?.items) {
      return mentions;
    }

    for (const item of result.items) {
      const cleanTitle = naverBlogAPI.cleanText(item.title);
      const cleanDesc = naverBlogAPI.cleanText(item.description);
      const fullText = `${cleanTitle} ${cleanDesc}`;

      // 연령 추출
      const ageMatches = extractAges(fullText);

      for (const match of ageMatches) {
        mentions.push({
          productName,
          sourceType: 'blog',
          sourceUrl: item.link,
          sourceTitle: cleanTitle,
          sourceDate: naverBlogAPI.parseDate(item.postdate),
          mentionedAgeMonths: match.ageMonths,
          ageExpression: match.expression,
          mentionContext: match.context,
          sentiment: analyzeSentiment(fullText),
          isRecommendation: isRecommendation(fullText),
        });
      }
    }

    return mentions;
  }

  /**
   * URL 기준 중복 제거
   */
  private deduplicateMentions(mentions: AgeMention[]): AgeMention[] {
    const seen = new Map<string, AgeMention>();

    for (const mention of mentions) {
      const key = `${mention.sourceUrl}-${mention.mentionedAgeMonths}`;
      if (!seen.has(key)) {
        seen.set(key, mention);
      }
    }

    return Array.from(seen.values());
  }

  /**
   * 분석 요약 계산
   */
  private calculateSummary(mentions: AgeMention[]): AgeAnalysisResult['summary'] {
    if (mentions.length === 0) {
      return {
        totalMentions: 0,
        minAgeMonths: null,
        maxAgeMonths: null,
        mostMentionedAgeGroup: null,
        avgSentiment: null,
        recommendationRate: 0,
      };
    }

    const ages = mentions.map((m) => m.mentionedAgeMonths);
    const sentiments = mentions
      .map((m) => m.sentiment)
      .filter((s): s is number => s !== null);

    // 6개월 단위로 그룹화하여 최빈 그룹 찾기
    const ageGroups: Record<number, number> = {};
    for (const age of ages) {
      const group = Math.floor(age / 6) * 6;
      ageGroups[group] = (ageGroups[group] || 0) + 1;
    }

    const mostMentionedGroup = Object.entries(ageGroups).sort(
      (a, b) => b[1] - a[1]
    )[0];

    const formatAgeGroup = (startMonths: number): string => {
      const endMonths = startMonths + 6;
      if (startMonths < 12) {
        return `${startMonths}-${endMonths}개월`;
      }
      return `${Math.floor(startMonths / 12)}-${Math.floor(endMonths / 12)}세`;
    };

    return {
      totalMentions: mentions.length,
      minAgeMonths: Math.min(...ages),
      maxAgeMonths: Math.max(...ages),
      mostMentionedAgeGroup: mostMentionedGroup
        ? formatAgeGroup(parseInt(mostMentionedGroup[0], 10))
        : null,
      avgSentiment:
        sentiments.length > 0
          ? sentiments.reduce((a, b) => a + b, 0) / sentiments.length
          : null,
      recommendationRate:
        mentions.filter((m) => m.isRecommendation).length / mentions.length,
    };
  }
}

// 싱글톤 인스턴스
export const ageMentionAnalyzer = new AgeMentionAnalyzer();

/**
 * 제품의 연령 언급을 분석합니다.
 */
export async function analyzeProductAgeMentions(
  productName: string
): Promise<AgeAnalysisResult> {
  return ageMentionAnalyzer.analyzeProduct(productName);
}
