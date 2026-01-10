/**
 * 다나와 API 클라이언트
 *
 * 다나와는 공개 API를 제공하지 않으므로,
 * 웹 검색 결과를 파싱하는 방식으로 구현합니다.
 *
 * 주의: robots.txt 준수, 요청 간격 조절 필수
 */

import { withCache, CACHE_TTL } from '../datasources/cache';
import { withRetry, RateLimiter } from './retry-handler';

export interface DanawaProduct {
  productId: string;
  productName: string;
  price: number;
  shopName: string;
  productUrl: string;
  imageUrl?: string;
  reviewCount?: number;
  rating?: number;
}

export interface DanawaSearchResult {
  success: boolean;
  products: DanawaProduct[];
  totalCount: number;
  message?: string;
}

// 다나와 Rate Limiter: 분당 30회 제한 (보수적 설정)
export const danawaRateLimiter = new RateLimiter(30, 5, 2000);

class DanawaAPI {
  private readonly userAgent = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

  /**
   * 다나와 검색 URL 생성
   */
  private buildSearchUrl(query: string): string {
    const encodedQuery = encodeURIComponent(query);
    return `https://search.danawa.com/dsearch.php?query=${encodedQuery}&tab=goods&sort=saveDESC`;
  }

  /**
   * 다나와 API가 구성되어 있는지 확인
   */
  isConfigured(): boolean {
    return process.env.DANAWA_ENABLED === 'true';
  }

  /**
   * HTML에서 제품 정보 파싱
   * 정규식 기반 파싱 (cheerio 없이)
   */
  private parseSearchResults(html: string): DanawaProduct[] {
    const products: DanawaProduct[] = [];

    try {
      // 제품 리스트 영역 추출
      const productListMatch = html.match(/<ul class="product_list"[\s\S]*?<\/ul>/g);
      if (!productListMatch) return products;

      // 각 제품 아이템 추출
      const productItemRegex = /<li class="prod_item[\s\S]*?<\/li>/g;
      const items = html.match(productItemRegex) || [];

      for (const item of items.slice(0, 10)) { // 상위 10개만
        try {
          // 제품 ID
          const idMatch = item.match(/data-pcode="(\d+)"/);
          const productId = idMatch ? idMatch[1] : '';

          // 제품명
          const nameMatch = item.match(/<a[^>]*class="[^"]*prod_name[^"]*"[^>]*>([^<]+)<\/a>/);
          const productName = nameMatch ? this.decodeHtmlEntities(nameMatch[1].trim()) : '';

          // 가격
          const priceMatch = item.match(/<span class="price_sect[^"]*"[^>]*>[\s\S]*?<em[^>]*>([\d,]+)<\/em>/);
          const priceStr = priceMatch ? priceMatch[1].replace(/,/g, '') : '';
          const price = parseInt(priceStr, 10);

          // 판매처
          const shopMatch = item.match(/<span class="mall_txt"[^>]*>([^<]+)<\/span>/);
          const shopName = shopMatch ? this.decodeHtmlEntities(shopMatch[1].trim()) : '다나와';

          // 제품 URL
          const urlMatch = item.match(/<a[^>]*href="([^"]*prod\.danawa\.com[^"]*)"/);
          const productUrl = urlMatch ? urlMatch[1] : `https://prod.danawa.com/info/?pcode=${productId}`;

          // 이미지 URL
          const imgMatch = item.match(/<img[^>]*src="([^"]+)"[^>]*class="[^"]*thumb[^"]*"/);
          const imageUrl = imgMatch ? imgMatch[1] : undefined;

          // 유효한 데이터만 추가
          if (productId && productName && price > 0) {
            products.push({
              productId,
              productName,
              price,
              shopName,
              productUrl: productUrl.startsWith('//') ? `https:${productUrl}` : productUrl,
              imageUrl: imageUrl?.startsWith('//') ? `https:${imageUrl}` : imageUrl,
            });
          }
        } catch (parseError) {
          console.warn('[Danawa] Item parse error:', parseError);
          continue;
        }
      }
    } catch (error) {
      console.error('[Danawa] Parse error:', error);
    }

    return products;
  }

  /**
   * HTML 엔티티 디코딩
   */
  private decodeHtmlEntities(text: string): string {
    return text
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&nbsp;/g, ' ')
      .trim();
  }

  /**
   * 제품 검색
   */
  async search(query: string): Promise<DanawaSearchResult> {
    if (!this.isConfigured()) {
      return {
        success: false,
        products: [],
        totalCount: 0,
        message: '다나와 검색이 비활성화되어 있습니다',
      };
    }

    const cacheKey = `danawa:search:${query}`;

    return await withCache(
      cacheKey,
      async () => {
        await danawaRateLimiter.acquire();

        return withRetry(
          async () => {
            console.log(`[Danawa] Searching for: ${query}`);

            const url = this.buildSearchUrl(query);
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 10000);

            try {
              const response = await fetch(url, {
                headers: {
                  'User-Agent': this.userAgent,
                  'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
                  'Accept-Language': 'ko-KR,ko;q=0.9,en-US;q=0.8,en;q=0.7',
                  'Cache-Control': 'no-cache',
                },
                signal: controller.signal,
              });

              clearTimeout(timeoutId);

              if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
              }

              const html = await response.text();
              const products = this.parseSearchResults(html);

              console.log(`[Danawa] Found ${products.length} products`);

              return {
                success: true,
                products,
                totalCount: products.length,
              };
            } catch (error) {
              clearTimeout(timeoutId);

              if (error instanceof Error && error.name === 'AbortError') {
                throw new Error('다나와 요청 타임아웃');
              }
              throw error;
            }
          },
          {
            maxRetries: 2,
            delayMs: 2000,
            onRetry: (attempt, error) => {
              console.warn(`[Danawa] 재시도 ${attempt}회: ${error.message}`);
            },
          }
        );
      },
      CACHE_TTL.EXTERNAL_API
    );
  }
}

// 싱글톤 인스턴스
export const danawaAPI = new DanawaAPI();

/**
 * 다나와에서 가격 정보 조회
 */
export async function fetchDanawaPrices(
  productName: string,
  brand?: string
): Promise<{
  success: boolean;
  lowestPrice: number | null;
  highestPrice: number | null;
  priceList: Array<{
    price: number;
    mallName: string;
    link: string;
    image?: string;
    source: 'danawa';
  }>;
  message?: string;
}> {
  const searchQuery = brand ? `${brand} ${productName}` : productName;
  const result = await danawaAPI.search(searchQuery);

  if (!result.success || result.products.length === 0) {
    return {
      success: false,
      lowestPrice: null,
      highestPrice: null,
      priceList: [],
      message: result.message || '다나와 검색 결과가 없습니다',
    };
  }

  const priceList = result.products.map((p) => ({
    price: p.price,
    mallName: p.shopName,
    link: p.productUrl,
    image: p.imageUrl,
    source: 'danawa' as const,
  }));

  const prices = result.products.map((p) => p.price);

  return {
    success: true,
    lowestPrice: Math.min(...prices),
    highestPrice: Math.max(...prices),
    priceList,
  };
}
