/**
 * 네이버 쇼핑 API 연동 모듈
 *
 * 사용하려면 환경변수 설정 필요:
 * - NAVER_CLIENT_ID: 네이버 개발자센터 Client ID
 * - NAVER_CLIENT_SECRET: 네이버 개발자센터 Client Secret
 *
 * API 제한: 일 25,000건
 */

import { withCache, CacheKeys, CACHE_TTL } from '@/data/datasources/cache';
import { withRetry, fetchWithTimeout, naverRateLimiter } from './retry-handler';

export interface NaverProduct {
  title: string;
  link: string;
  image: string;
  lprice: string; // 최저가
  hprice: string; // 최고가
  mallName: string;
  productId: string;
  productType: string;
  brand: string;
  maker: string;
  category1: string;
  category2: string;
  category3: string;
  category4: string;
}

export interface NaverSearchResponse {
  lastBuildDate: string;
  total: number;
  start: number;
  display: number;
  items: NaverProduct[];
}

export interface SearchOptions {
  query: string;
  display?: number; // 결과 수 (기본 10, 최대 100)
  start?: number; // 시작 위치 (기본 1, 최대 1000)
  sort?: 'sim' | 'date' | 'asc' | 'dsc'; // 정렬: 정확도, 날짜, 가격오름차순, 가격내림차순
  filter?: 'naverpay'; // 네이버페이 가능 상품만
}

// 육아용품 관련 카테고리 매핑
export const BABY_CATEGORY_KEYWORDS: Record<string, string[]> = {
  toy: ['유아장난감', '아기장난감', '완구', '블록', '인형', '아기 장난감'],
  book: ['유아도서', '아기책', '그림책', '사운드북', '촉감책', '아기 책'],
  feeding: ['젖병', '분유', '이유식', '아기식기', '수유쿠션', '수유용품'],
  diaper: ['기저귀', '물티슈', '기저귀크림', '기저귀갈이대'],
  clothing: ['아기옷', '유아복', '신생아옷', '돌복', '배냇저고리'],
  stroller: ['유모차', '휴대용유모차', '디럭스유모차', '카시트'],
  furniture: ['아기침대', '유아가구', '수유의자', '범보의자', '아기서랍장'],
};

class NaverShoppingAPI {
  private clientId: string;
  private clientSecret: string;
  private baseUrl = 'https://openapi.naver.com/v1/search/shop.json';

  constructor() {
    this.clientId = process.env.NAVER_CLIENT_ID || '';
    this.clientSecret = process.env.NAVER_CLIENT_SECRET || '';
  }

  isConfigured(): boolean {
    return !!(this.clientId && this.clientSecret);
  }

  async search(options: SearchOptions): Promise<NaverSearchResponse | null> {
    if (!this.isConfigured()) {
      console.warn('네이버 API 키가 설정되지 않았습니다.');
      return null;
    }

    const params = new URLSearchParams({
      query: options.query,
      display: String(options.display || 20),
      start: String(options.start || 1),
      sort: options.sort || 'sim',
    });

    if (options.filter) {
      params.append('filter', options.filter);
    }

    const url = `${this.baseUrl}?${params}`;
    const cacheKey = CacheKeys.externalSearch('naver', options.query);

    try {
      // 캐싱된 결과 반환
      return await withCache(
        cacheKey,
        async () => {
          // Rate limiting
          await naverRateLimiter.acquire();

          // 재시도 로직 포함
          return withRetry(async () => {
            const response = await fetchWithTimeout(url, {
              headers: {
                'X-Naver-Client-Id': this.clientId,
                'X-Naver-Client-Secret': this.clientSecret,
              },
              timeout: 10000,
            });

            if (!response.ok) {
              const errorText = await response.text();
              throw new Error(`네이버 API 오류: ${response.status} - ${errorText}`);
            }

            return response.json();
          }, {
            maxRetries: 3,
            delayMs: 1000,
            onRetry: (attempt, error) => {
              console.warn(`[Naver API] 재시도 ${attempt}: ${error.message}`);
            },
          });
        },
        CACHE_TTL.EXTERNAL_API
      );
    } catch (error) {
      console.error('네이버 API 호출 실패:', error);
      return null;
    }
  }

  /**
   * 육아용품 카테고리별 검색
   */
  async searchByCategory(
    category: keyof typeof BABY_CATEGORY_KEYWORDS,
    additionalKeyword?: string,
    options?: Partial<SearchOptions>
  ): Promise<NaverProduct[]> {
    const keywords = BABY_CATEGORY_KEYWORDS[category] || [];
    const allProducts: NaverProduct[] = [];

    for (const keyword of keywords.slice(0, 2)) {
      // 처음 2개 키워드만 사용 (API 제한 고려)
      const query = additionalKeyword ? `${keyword} ${additionalKeyword}` : keyword;
      const result = await this.search({ query, ...options });

      if (result?.items) {
        allProducts.push(...result.items);
      }
    }

    // 중복 제거 (productId 기준)
    const uniqueProducts = allProducts.filter(
      (product, index, self) =>
        index === self.findIndex((p) => p.productId === product.productId)
    );

    return uniqueProducts;
  }

  /**
   * 가격 정보 정리
   */
  parsePrice(product: NaverProduct): { lowest: number; highest: number } {
    const lowest = parseInt(product.lprice, 10) || 0;
    const highest = parseInt(product.hprice, 10) || lowest;
    return { lowest, highest };
  }

  /**
   * HTML 태그 제거 (네이버 API는 검색어를 <b>로 감쌈)
   */
  cleanTitle(title: string): string {
    return title.replace(/<[^>]*>/g, '');
  }

  /**
   * 내부 제품 형식으로 변환
   */
  toInternalProduct(product: NaverProduct, category: string) {
    const price = this.parsePrice(product);
    return {
      name: this.cleanTitle(product.title),
      brand: product.brand || product.maker || '브랜드 미상',
      category,
      imageUrl: product.image,
      externalId: product.productId,
      externalSource: 'naver' as const,
      lowestPrice: price.lowest,
      highestPrice: price.highest,
      productUrl: product.link,
      mallName: product.mallName,
    };
  }
}

// 싱글톤 인스턴스
export const naverShoppingAPI = new NaverShoppingAPI();

/**
 * 특정 제품명으로 가격 정보 조회
 */
export async function fetchProductPrices(productName: string, brand?: string) {
  const query = brand ? `${brand} ${productName}` : productName;
  const result = await naverShoppingAPI.search({ query, display: 10, sort: 'asc' });

  if (!result?.items?.length) {
    return null;
  }

  const prices = result.items.map((item) => ({
    price: parseInt(item.lprice, 10),
    mallName: item.mallName,
    link: item.link,
    image: item.image,
  }));

  return {
    lowestPrice: Math.min(...prices.map((p) => p.price)),
    highestPrice: Math.max(...prices.map((p) => p.price)),
    priceList: prices.sort((a, b) => a.price - b.price).slice(0, 5),
    totalResults: result.total,
  };
}
