/**
 * 가격 집계 서비스
 * 여러 외부 소스에서 가격 정보를 수집하고 최저가를 찾습니다.
 */

import { fetchProductPrices, naverShoppingAPI } from './naver-shopping';
import { fetchCoupangPrices, coupangAPI } from './coupang-api';
import { fetchDanawaPrices, danawaAPI } from './danawa-api';
import { withCache, CacheKeys, CACHE_TTL } from '@/data/datasources/cache';
import { createServerSupabaseClient } from '@/data/datasources/supabase/server';
import { logger } from '@/lib/logger';

export interface PriceInfo {
  price: number;
  mallName: string;
  link: string;
  image?: string;
  source: 'naver' | 'coupang' | 'danawa';
  isRocket?: boolean;
  isFreeShipping?: boolean;
}

export interface AggregatedPriceResult {
  available: boolean;
  lowestPrice: number | null;
  highestPrice: number | null;
  priceList: PriceInfo[];
  sources: {
    naver: boolean;
    coupang: boolean;
    danawa: boolean;
  };
  fetchedAt: string;
  message?: string;
}

interface PriceSource {
  name: 'naver' | 'coupang' | 'danawa';
  isConfigured: () => boolean;
  fetchPrices: (productName: string, brand?: string) => Promise<{
    lowestPrice: number;
    highestPrice: number;
    priceList: Array<{
      price: number;
      mallName: string;
      link: string;
      image?: string;
      isRocket?: boolean;
      isFreeShipping?: boolean;
    }>;
  } | null>;
}

// 가격 소스 정의
const priceSources: PriceSource[] = [
  {
    name: 'naver',
    isConfigured: () => naverShoppingAPI.isConfigured(),
    fetchPrices: fetchProductPrices,
  },
  {
    name: 'coupang',
    isConfigured: () => coupangAPI.isConfigured(),
    fetchPrices: fetchCoupangPrices,
  },
  {
    name: 'danawa',
    isConfigured: () => danawaAPI.isConfigured(),
    fetchPrices: async (productName: string, brand?: string) => {
      const result = await fetchDanawaPrices(productName, brand);
      if (!result.success) return null;
      return {
        lowestPrice: result.lowestPrice!,
        highestPrice: result.highestPrice!,
        priceList: result.priceList,
      };
    },
  },
];

/**
 * 여러 소스에서 가격 정보를 수집
 */
export async function aggregatePrices(
  productName: string,
  brand?: string
): Promise<AggregatedPriceResult> {
  const cacheKey = CacheKeys.productPriceByName(productName, brand);

  return withCache(
    cacheKey,
    async () => {
      const activeSources = priceSources.filter((s) => s.isConfigured());

      if (activeSources.length === 0) {
        return {
          available: false,
          lowestPrice: null,
          highestPrice: null,
          priceList: [],
          sources: {
            naver: false,
            coupang: false,
            danawa: false,
          },
          fetchedAt: new Date().toISOString(),
          message: '설정된 가격 소스가 없습니다. 환경변수를 확인해주세요.',
        };
      }

      // 병렬로 모든 소스에서 가격 조회
      const startTime = performance.now();
      const results = await Promise.allSettled(
        activeSources.map(async (source) => {
          const sourceStart = performance.now();
          try {
            logger.apiCall(source.name, 'searchProducts', 'start', { productName, brand });
            const result = await source.fetchPrices(productName, brand);
            const duration = Math.round(performance.now() - sourceStart);

            if (result) {
              logger.apiCall(source.name, 'searchProducts', 'success', {
                productName,
                priceCount: result.priceList.length,
                lowestPrice: result.lowestPrice,
                duration,
              });
              return {
                source: source.name,
                ...result,
              };
            }

            logger.apiCall(source.name, 'searchProducts', 'success', {
              productName,
              priceCount: 0,
              duration,
            });
            return null;
          } catch (error) {
            const duration = Math.round(performance.now() - sourceStart);
            logger.apiCall(source.name, 'searchProducts', 'error', {
              productName,
              duration,
              error: (error as Error).message,
            });
            return null;
          }
        })
      );

      const totalDuration = Math.round(performance.now() - startTime);

      // 성공한 결과만 필터링
      const successfulResults = results
        .filter(
          (r): r is PromiseFulfilledResult<NonNullable<Awaited<ReturnType<PriceSource['fetchPrices']>> & { source: 'naver' | 'coupang' | 'danawa' }>> =>
            r.status === 'fulfilled' && r.value !== null
        )
        .map((r) => r.value);

      // 모든 가격 정보 병합
      const allPrices: PriceInfo[] = [];
      const sourcesAvailable = {
        naver: false,
        coupang: false,
        danawa: false,
      };

      for (const result of successfulResults) {
        sourcesAvailable[result.source] = true;
        allPrices.push(
          ...result.priceList.map((p) => ({
            ...p,
            source: result.source,
          }))
        );
      }

      if (allPrices.length === 0) {
        logger.warn('price_aggregation_empty', {
          productName,
          brand,
          sourcesChecked: Object.entries(sourcesAvailable)
            .filter(([, v]) => v)
            .map(([k]) => k),
          duration: totalDuration,
        });
        return {
          available: false,
          lowestPrice: null,
          highestPrice: null,
          priceList: [],
          sources: sourcesAvailable,
          fetchedAt: new Date().toISOString(),
          message: '가격 정보를 찾을 수 없습니다.',
        };
      }

      // 성공 로깅
      logger.dataCollection('price_aggregator', allPrices.length, productName);

      // 가격순 정렬
      const sortedPrices = allPrices.sort((a, b) => a.price - b.price);

      return {
        available: true,
        lowestPrice: sortedPrices[0].price,
        highestPrice: sortedPrices[sortedPrices.length - 1].price,
        priceList: sortedPrices.slice(0, 10), // 최대 10개
        sources: sourcesAvailable,
        fetchedAt: new Date().toISOString(),
      };
    },
    CACHE_TTL.PRICE
  );
}

/**
 * 가격 비교 요약 정보 생성
 */
export function generatePriceSummary(result: AggregatedPriceResult): string {
  if (!result.available || result.lowestPrice === null) {
    return '가격 정보를 찾을 수 없습니다.';
  }

  const formattedPrice = result.lowestPrice.toLocaleString('ko-KR');
  const sources = Object.entries(result.sources)
    .filter(([, available]) => available)
    .map(([name]) => name)
    .join(', ');

  const lowestSource = result.priceList[0];
  let summary = `최저가 ${formattedPrice}원 (${lowestSource.mallName})`;

  if (lowestSource.isRocket) {
    summary += ' [로켓배송]';
  }

  summary += ` | ${sources}에서 검색`;

  return summary;
}

/**
 * 사용 가능한 가격 소스 목록 반환
 */
export function getAvailableSources(): string[] {
  return priceSources
    .filter((s) => s.isConfigured())
    .map((s) => s.name);
}

/**
 * 가격 소스 상태 확인
 */
export function checkPriceSourcesStatus(): Record<string, boolean> {
  return {
    naver: naverShoppingAPI.isConfigured(),
    coupang: coupangAPI.isConfigured(),
    danawa: danawaAPI.isConfigured(),
  };
}

/**
 * 가격 정보를 DB에 저장 (price_history 테이블)
 * 가격 변동 추적 및 히스토리 분석에 사용
 */
export async function savePriceHistory(
  productId: string,
  priceResult: AggregatedPriceResult
): Promise<void> {
  if (!priceResult.available || priceResult.priceList.length === 0) {
    return;
  }

  try {
    const supabase = await createServerSupabaseClient();

    // 각 소스별 최저가 정보 저장
    const priceRecords = priceResult.priceList.slice(0, 5).map((price) => ({
      product_id: productId,
      external_source: price.source,
      lowest_price: price.price,
      highest_price: price.price,
      mall_name: price.mallName,
      product_url: price.link,
      recorded_at: new Date().toISOString(),
    }));

    const { error } = await supabase.from('price_history').insert(priceRecords);

    if (error) {
      logger.error('price_history_save_failed', {
        productId,
        recordCount: priceRecords.length,
        error: error.message,
      });
    }

    // 제품 테이블의 최저가 정보도 업데이트
    await supabase
      .from('products')
      .update({
        lowest_price: priceResult.lowestPrice,
        highest_price: priceResult.highestPrice,
        price_updated_at: new Date().toISOString(),
      })
      .eq('id', productId);
  } catch (error) {
    logger.error('price_history_save_error', { productId }, error as Error);
  }
}

/**
 * 가격 조회 + DB 저장을 함께 수행
 */
export async function aggregatePricesAndSave(
  productId: string,
  productName: string,
  brand?: string
): Promise<AggregatedPriceResult> {
  const result = await aggregatePrices(productName, brand);

  // 비동기로 DB에 저장 (응답 지연 방지)
  savePriceHistory(productId, result).catch((err) => {
    logger.error('price_history_background_save_failed', { productId }, err);
  });

  return result;
}
