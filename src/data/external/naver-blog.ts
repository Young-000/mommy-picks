/**
 * 네이버 블로그 검색 API
 * 육아용품 트렌드 분석용
 */

import { withCache, CacheKeys, CACHE_TTL } from '@/data/datasources/cache';

export interface NaverBlogPost {
  title: string;
  link: string;
  description: string;
  bloggername: string;
  bloggerlink: string;
  postdate: string;
}

export interface NaverBlogResponse {
  lastBuildDate: string;
  total: number;
  start: number;
  display: number;
  items: NaverBlogPost[];
}

export interface BlogSearchOptions {
  query: string;
  display?: number;
  start?: number;
  sort?: 'sim' | 'date';
}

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

  async search(options: BlogSearchOptions): Promise<NaverBlogResponse | null> {
    if (!this.isConfigured()) {
      console.warn('[Naver Blog API] API 키가 설정되지 않았습니다.');
      return null;
    }

    const params = new URLSearchParams({
      query: options.query,
      display: String(options.display || 20),
      start: String(options.start || 1),
      sort: options.sort || 'sim',
    });

    const cacheKey = CacheKeys.externalSearch('naver-blog', `${options.query}_${options.sort}`);

    try {
      return await withCache(
        cacheKey,
        async () => {
          const response = await fetch(`${this.baseUrl}?${params}`, {
            headers: {
              'X-Naver-Client-Id': this.clientId,
              'X-Naver-Client-Secret': this.clientSecret,
            },
          });

          if (!response.ok) {
            throw new Error(`네이버 블로그 API 오류: ${response.status}`);
          }

          return response.json();
        },
        CACHE_TTL.EXTERNAL_API
      );
    } catch (error) {
      console.error('[Naver Blog API] 호출 실패:', error);
      return null;
    }
  }

  /**
   * 육아용품 관련 블로그 포스트 검색
   */
  async searchBabyProducts(
    keyword: string,
    options?: Partial<BlogSearchOptions>
  ): Promise<NaverBlogPost[]> {
    const query = `육아용품 ${keyword}`;
    const result = await this.search({ query, display: 30, sort: 'date', ...options });
    return result?.items || [];
  }

  /**
   * HTML 태그 제거
   */
  cleanText(text: string): string {
    return text.replace(/<[^>]*>/g, '').replace(/&[^;]+;/g, ' ');
  }

  /**
   * 블로그 포스트에서 키워드 추출
   */
  extractKeywords(posts: NaverBlogPost[]): Map<string, number> {
    const keywords = new Map<string, number>();
    const babyKeywords = [
      '젖병', '분유', '기저귀', '유모차', '카시트',
      '장난감', '책', '사운드북', '블록', '인형',
      '뽀로로', '핑크퐁', '타요', '아기상어', '레고',
      '돌선물', '백일선물', '신생아', '육아템',
    ];

    for (const post of posts) {
      const text = `${this.cleanText(post.title)} ${this.cleanText(post.description)}`.toLowerCase();

      for (const kw of babyKeywords) {
        if (text.includes(kw.toLowerCase())) {
          keywords.set(kw, (keywords.get(kw) || 0) + 1);
        }
      }
    }

    return keywords;
  }

  /**
   * 감성 분석 (간단한 규칙 기반)
   */
  analyzeSentiment(text: string): number {
    const positiveWords = ['좋아요', '추천', '최고', '만족', '편해요', '예뻐요', '귀여워요', '좋습니다'];
    const negativeWords = ['별로', '비싸요', '아쉬워요', '불만', '후회', '실망', '위험'];

    const cleanedText = this.cleanText(text).toLowerCase();
    let score = 0;

    for (const word of positiveWords) {
      if (cleanedText.includes(word)) score += 1;
    }
    for (const word of negativeWords) {
      if (cleanedText.includes(word)) score -= 1;
    }

    // -1 ~ 1 범위로 정규화
    return Math.max(-1, Math.min(1, score / 3));
  }
}

export const naverBlogAPI = new NaverBlogAPI();

/**
 * 트렌드 키워드 분석
 */
export async function analyzeBlogTrends(keywords: string[]): Promise<Array<{
  keyword: string;
  mentionCount: number;
  sentiment: number;
  recentPosts: number;
}>> {
  const results = [];

  for (const keyword of keywords.slice(0, 5)) {
    const posts = await naverBlogAPI.searchBabyProducts(keyword);
    if (posts.length === 0) continue;

    // 최근 7일 포스트 수 계산
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    const recentPosts = posts.filter((p) => {
      const postDate = new Date(
        p.postdate.slice(0, 4) + '-' + p.postdate.slice(4, 6) + '-' + p.postdate.slice(6, 8)
      );
      return postDate >= weekAgo;
    }).length;

    // 감성 분석
    const sentiments = posts.map((p) =>
      naverBlogAPI.analyzeSentiment(`${p.title} ${p.description}`)
    );
    const avgSentiment = sentiments.reduce((a, b) => a + b, 0) / sentiments.length;

    results.push({
      keyword,
      mentionCount: posts.length,
      sentiment: Math.round(avgSentiment * 100) / 100,
      recentPosts,
    });
  }

  return results;
}
