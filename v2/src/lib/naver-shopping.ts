/**
 * V2 (베이비픽) - 네이버 쇼핑 API 연동
 * 캐릭터 기반 제품 실시간 검색용
 */

export interface NaverProduct {
  title: string;
  link: string;
  image: string;
  lprice: string;
  hprice: string;
  mallName: string;
  productId: string;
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
  display?: number;
  start?: number;
  sort?: 'sim' | 'date' | 'asc' | 'dsc';
}

// 간단한 메모리 캐시 (서버리스 환경용)
const cache = new Map<string, { data: NaverSearchResponse; expiry: number }>();
const CACHE_TTL = 5 * 60 * 1000; // 5분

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
      console.warn('[V2 Naver API] API 키가 설정되지 않았습니다.');
      return null;
    }

    const cacheKey = `${options.query}_${options.display}_${options.sort}`;
    const cached = cache.get(cacheKey);
    if (cached && cached.expiry > Date.now()) {
      return cached.data;
    }

    const params = new URLSearchParams({
      query: options.query,
      display: String(options.display || 20),
      start: String(options.start || 1),
      sort: options.sort || 'sim',
    });

    try {
      const response = await fetch(`${this.baseUrl}?${params}`, {
        headers: {
          'X-Naver-Client-Id': this.clientId,
          'X-Naver-Client-Secret': this.clientSecret,
        },
      });

      if (!response.ok) {
        console.error(`[V2 Naver API] Error: ${response.status}`);
        return null;
      }

      const data = await response.json();
      cache.set(cacheKey, { data, expiry: Date.now() + CACHE_TTL });
      return data;
    } catch (error) {
      console.error('[V2 Naver API] 호출 실패:', error);
      return null;
    }
  }

  /**
   * 캐릭터 + 제품 종류 검색
   */
  async searchCharacterProducts(
    characterName: string,
    productType?: string,
    options?: Partial<SearchOptions>
  ): Promise<NaverProduct[]> {
    const query = productType
      ? `${characterName} ${productType}`
      : `${characterName} 장난감`;

    const result = await this.search({ query, display: 40, sort: 'sim', ...options });
    return result?.items || [];
  }

  /**
   * HTML 태그 제거
   */
  cleanTitle(title: string): string {
    return title.replace(/<[^>]*>/g, '');
  }

  /**
   * 베이비픽 제품 형식으로 변환
   */
  toProduct(item: NaverProduct) {
    return {
      id: `naver_${item.productId}`,
      name: this.cleanTitle(item.title),
      brand: item.brand || item.maker || '브랜드 미상',
      image_url: item.image,
      lowest_price: parseInt(item.lprice, 10) || null,
      highest_price: parseInt(item.hprice, 10) || null,
      affiliate_url: item.link,
      external_source: 'naver',
      mall_name: item.mallName,
      category: this.inferCategory(item),
    };
  }

  /**
   * 카테고리 추론
   */
  private inferCategory(item: NaverProduct): string {
    const categories = [item.category1, item.category2, item.category3, item.category4]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();

    if (categories.includes('도서') || categories.includes('책')) return 'book';
    if (categories.includes('젖병') || categories.includes('수유')) return 'feeding';
    if (categories.includes('기저귀')) return 'diaper';
    if (categories.includes('유모차') || categories.includes('카시트')) return 'stroller';
    if (categories.includes('가구') || categories.includes('침대')) return 'furniture';
    return 'toy';
  }
}

export const naverShoppingAPI = new NaverShoppingAPI();

/**
 * 캐릭터별 제품 검색 헬퍼
 */
export async function searchCharacterProducts(
  characterName: string,
  productType?: string
) {
  const items = await naverShoppingAPI.searchCharacterProducts(characterName, productType);
  return items.map((item) => naverShoppingAPI.toProduct(item));
}

/**
 * 가격 비교 검색
 */
export async function searchPrices(productName: string) {
  const result = await naverShoppingAPI.search({
    query: productName,
    display: 10,
    sort: 'asc',
  });

  if (!result?.items?.length) return null;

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
