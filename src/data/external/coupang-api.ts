/**
 * 쿠팡 파트너스 API 연동 모듈
 *
 * 환경변수 설정 필요:
 * - COUPANG_ACCESS_KEY: 쿠팡 파트너스 Access Key
 * - COUPANG_SECRET_KEY: 쿠팡 파트너스 Secret Key
 * - COUPANG_PARTNER_ID: 쿠팡 파트너스 Partner ID
 *
 * 참고: https://developers.coupang.com/
 */

import crypto from 'crypto';
import { withCache, CacheKeys, CACHE_TTL } from '@/data/datasources/cache';
import { withRetry, fetchWithTimeout, RateLimiter } from './retry-handler';

// 쿠팡 Rate Limiter: 분당 60회 제한 (보수적 설정)
export const coupangRateLimiter = new RateLimiter(60, 10, 1000);

export interface CoupangProduct {
  productId: number;
  productName: string;
  productPrice: number;
  productImage: string;
  productUrl: string;
  isRocket: boolean;
  isFreeShipping: boolean;
  categoryName: string;
  rank: number;
}

export interface CoupangSearchResponse {
  rCode: string;
  rMessage: string;
  data: {
    productData: CoupangProduct[];
  };
}

export interface CoupangSearchOptions {
  keyword: string;
  limit?: number;
  subId?: string;
}

// 육아용품 카테고리 ID (쿠팡 기준)
export const COUPANG_BABY_CATEGORIES = {
  toy: '1020',       // 완구/취미
  book: '1018',      // 도서/음반
  feeding: '1013',   // 출산/유아동 > 수유용품
  diaper: '1013',    // 출산/유아동 > 기저귀
  clothing: '1013',  // 출산/유아동 > 유아동의류
  stroller: '1013',  // 출산/유아동 > 유모차/웨건
  furniture: '1013', // 출산/유아동 > 유아가구
};

class CoupangPartnersAPI {
  private accessKey: string;
  private secretKey: string;
  private partnerId: string;
  private baseUrl = 'https://api-gateway.coupang.com';

  constructor() {
    this.accessKey = process.env.COUPANG_ACCESS_KEY || '';
    this.secretKey = process.env.COUPANG_SECRET_KEY || '';
    this.partnerId = process.env.COUPANG_PARTNER_ID || '';
  }

  isConfigured(): boolean {
    return !!(this.accessKey && this.secretKey && this.partnerId);
  }

  /**
   * HMAC 서명 생성 (쿠팡 API 인증용)
   */
  private generateSignature(
    method: string,
    path: string,
    timestamp: string
  ): string {
    const message = `${timestamp}${method}${path}`;
    return crypto
      .createHmac('sha256', this.secretKey)
      .update(message)
      .digest('hex');
  }

  /**
   * API 요청 헤더 생성
   */
  private getHeaders(method: string, path: string): Record<string, string> {
    // ISO 형식: 2024-01-10T10:30:45.123Z -> yyMMddTHHmmssZ 형식으로 변환
    // 쿠팡 API는 yyMMddTHHmmssZ 형식의 타임스탬프를 요구함
    const now = new Date();
    const timestamp = now.toISOString()
      .replace(/-/g, '')      // 2024-01-10 -> 20240110
      .replace(/:/g, '')      // 10:30:45 -> 103045
      .replace(/\.\d{3}/, ''); // .123 제거, Z는 유지
    const signature = this.generateSignature(method, path, timestamp);

    return {
      'Authorization': `CEA algorithm=HmacSHA256, access-key=${this.accessKey}, signed-date=${timestamp}, signature=${signature}`,
      'Content-Type': 'application/json',
    };
  }

  /**
   * 키워드 검색
   */
  async searchProducts(options: CoupangSearchOptions): Promise<CoupangProduct[]> {
    if (!this.isConfigured()) {
      console.warn('쿠팡 API 키가 설정되지 않았습니다.');
      return [];
    }

    const path = `/v2/providers/affiliate_open_api/apis/openapi/v1/products/search`;
    const queryParams = new URLSearchParams({
      keyword: options.keyword,
      limit: String(options.limit || 20),
    });

    if (options.subId) {
      queryParams.append('subId', options.subId);
    }

    const fullPath = `${path}?${queryParams}`;
    const cacheKey = CacheKeys.externalSearch('coupang', options.keyword);

    try {
      return await withCache(
        cacheKey,
        async () => {
          // Rate Limiting 적용
          await coupangRateLimiter.acquire();

          return withRetry(async () => {
            const response = await fetchWithTimeout(
              `${this.baseUrl}${fullPath}`,
              {
                method: 'GET',
                headers: this.getHeaders('GET', fullPath),
                timeout: 10000,
              }
            );

            if (!response.ok) {
              const errorText = await response.text();
              throw new Error(`쿠팡 API 오류: ${response.status} - ${errorText}`);
            }

            const data: CoupangSearchResponse = await response.json();
            return data.data?.productData || [];
          }, {
            maxRetries: 3,
            delayMs: 1000,
            onRetry: (attempt, error) => {
              console.warn(`[Coupang API] 재시도 ${attempt}: ${error.message}`);
            },
          });
        },
        CACHE_TTL.EXTERNAL_API
      );
    } catch (error) {
      console.error('쿠팡 API 호출 실패:', error);
      return [];
    }
  }

  /**
   * 가격 정보 정리
   */
  parsePrice(product: CoupangProduct): { price: number; isRocket: boolean } {
    return {
      price: product.productPrice,
      isRocket: product.isRocket,
    };
  }

  /**
   * 제품명에서 브랜드 추출
   */
  extractBrandFromName(productName: string): string {
    // 유명 육아용품 브랜드 목록
    const knownBrands = [
      // 젖병/수유용품
      '닥터브라운', '코모토모', '필립스아벤트', '아벤트', '토미티피', '마더케이', '유피스',
      '브레짜', '업팡', '코코맘', '하겐', '클로이',
      // 기저귀
      '팸퍼스', '하기스', '보솜이', '마미포코', '리베로', '무니', '메리즈',
      // 유모차/카시트
      '스토케', '부가부', '싸이벡스', '맥시코시', '다이치', '조이', '브리텍스',
      '해피아이', '요요', '포키트', '잉글레시나', '베이비젠',
      // 완구
      '레고', '듀플로', '피셔프라이스', '브이텍', '토이저러스', '뽀로로', '타요',
      '하페', '플랜토이즈', '멜리사앤더그', '리틀타익스',
      // 유아가구/침구
      '시디즈', '쿤스무드', '나투라', '아이코닉스', '카르마', '도노도노', '모헤니',
      // 의류
      '유니클로', 'GAP', '갭', '자라', 'H&M', '카터스', '보보쇼즈', '봉통',
      // 이유식/식품
      '남양유업', '매일유업', '일동후디스', '베베쿡', '아이배냇', '짱죽',
      // 기타
      '피죤', '꿈비', '아가방', '콤비', '그라코', '에르고베이비', '에르고',
    ];

    const lowerName = productName.toLowerCase();

    // 1. 알려진 브랜드 매칭
    for (const brand of knownBrands) {
      if (lowerName.includes(brand.toLowerCase())) {
        return brand;
      }
    }

    // 2. 제품명 앞부분에서 브랜드 추출 시도 (보통 앞 1-2단어가 브랜드)
    const parts = productName.split(/[\s\[\]\/\(\)]+/).filter(p => p.length > 1);
    if (parts.length > 0) {
      // 한글 또는 영문으로 시작하는 첫 단어를 브랜드로 추정
      const firstWord = parts[0];
      if (/^[가-힣a-zA-Z]/.test(firstWord) && firstWord.length <= 10) {
        // 일반적인 명사가 아닌 경우에만 브랜드로 판단
        const commonWords = ['아기', '유아', '신생아', '영아', '키즈', '베이비', '어린이', '임산부', '출산'];
        if (!commonWords.includes(firstWord)) {
          return firstWord;
        }
      }
    }

    return '브랜드 미상';
  }

  /**
   * 내부 제품 형식으로 변환
   */
  toInternalProduct(product: CoupangProduct, category: string) {
    const extractedBrand = this.extractBrandFromName(product.productName);

    return {
      name: product.productName,
      brand: extractedBrand,
      category,
      imageUrl: product.productImage,
      externalId: String(product.productId),
      externalSource: 'coupang' as const,
      lowestPrice: product.productPrice,
      highestPrice: product.productPrice,
      productUrl: product.productUrl,
      mallName: product.isRocket ? '쿠팡 로켓배송' : '쿠팡',
    };
  }
}

// 싱글톤 인스턴스
export const coupangAPI = new CoupangPartnersAPI();

/**
 * 특정 제품명으로 쿠팡 가격 정보 조회
 */
export async function fetchCoupangPrices(productName: string, brand?: string) {
  const query = brand ? `${brand} ${productName}` : productName;
  const products = await coupangAPI.searchProducts({ keyword: query, limit: 10 });

  if (!products.length) {
    return null;
  }

  const prices = products.map((item) => ({
    price: item.productPrice,
    mallName: item.isRocket ? '쿠팡 로켓배송' : '쿠팡',
    link: item.productUrl,
    image: item.productImage,
    isRocket: item.isRocket,
    isFreeShipping: item.isFreeShipping,
  }));

  return {
    lowestPrice: Math.min(...prices.map((p) => p.price)),
    highestPrice: Math.max(...prices.map((p) => p.price)),
    priceList: prices.sort((a, b) => a.price - b.price).slice(0, 5),
    totalResults: products.length,
    source: 'coupang' as const,
  };
}
