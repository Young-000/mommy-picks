/**
 * 캐싱 레이어
 * - 인메모리 캐시 (빠른 응답)
 * - Supabase 기반 영구 캐시 (서버 재시작 후에도 유지)
 */

type CacheEntry<T> = {
  data: T;
  expiresAt: number;
  lastAccessedAt: number; // LRU 추적용
};

// 인메모리 캐시 (서버 인스턴스별)
const memoryCache = new Map<string, CacheEntry<unknown>>();

// 캐시 최대 크기 제한 (OOM 방지)
const MAX_CACHE_ENTRIES = 1000;

// 기본 TTL 설정 (초)
export const CACHE_TTL = {
  PRICE: 60 * 15,           // 15분 (가격은 자주 변경되지 않음)
  PRODUCT_LIST: 60 * 10,    // 10분
  RECOMMENDATION: 60 * 10,  // 10분
  EXTERNAL_API: 60 * 30,    // 30분
  FAILURE: 60 * 2,          // 2분 (실패 시 짧은 TTL)
};

// 캐시 정리 주기 (밀리초)
const CACHE_CLEANUP_INTERVAL = 60 * 1000; // 1분마다

// 서버 시작 시 자동 캐시 정리 스케줄러 등록
let cleanupIntervalId: NodeJS.Timeout | null = null;

function startCacheCleanup() {
  if (cleanupIntervalId) return; // 이미 실행 중이면 무시

  cleanupIntervalId = setInterval(() => {
    const cleaned = cleanExpiredCache();
    if (cleaned > 0) {
      console.log(`[Cache] Cleaned ${cleaned} expired entries`);
    }
  }, CACHE_CLEANUP_INTERVAL);

  // 프로세스 종료 시 정리
  if (typeof process !== 'undefined') {
    process.on('beforeExit', () => {
      if (cleanupIntervalId) {
        clearInterval(cleanupIntervalId);
        cleanupIntervalId = null;
      }
    });
  }
}

// 서버 환경에서만 자동 시작
if (typeof window === 'undefined') {
  startCacheCleanup();
}

/**
 * LRU 기반 캐시 축출
 * 캐시가 최대 크기를 초과하면 가장 오래된 항목을 제거
 */
function evictLRUEntries(targetCount: number = Math.floor(MAX_CACHE_ENTRIES * 0.2)): number {
  if (memoryCache.size <= MAX_CACHE_ENTRIES) return 0;

  // 모든 항목을 lastAccessedAt 기준으로 정렬
  const entries = Array.from(memoryCache.entries())
    .sort((a, b) => a[1].lastAccessedAt - b[1].lastAccessedAt);

  // 가장 오래된 항목부터 제거
  let evicted = 0;
  for (const [key] of entries) {
    if (evicted >= targetCount) break;
    memoryCache.delete(key);
    evicted++;
  }

  if (evicted > 0) {
    console.log(`[Cache] LRU evicted ${evicted} entries (size: ${memoryCache.size}/${MAX_CACHE_ENTRIES})`);
  }

  return evicted;
}

/**
 * 인메모리 캐시 서비스
 */
export class MemoryCache {
  static get<T>(key: string): T | null {
    const entry = memoryCache.get(key);

    if (!entry) return null;

    if (Date.now() > entry.expiresAt) {
      memoryCache.delete(key);
      return null;
    }

    // LRU: 접근 시간 업데이트
    entry.lastAccessedAt = Date.now();

    return entry.data as T;
  }

  static set<T>(key: string, data: T, ttlSeconds: number = CACHE_TTL.EXTERNAL_API): void {
    // 캐시 크기 제한 확인 및 LRU 축출
    if (memoryCache.size >= MAX_CACHE_ENTRIES) {
      evictLRUEntries();
    }

    const now = Date.now();
    memoryCache.set(key, {
      data,
      expiresAt: now + ttlSeconds * 1000,
      lastAccessedAt: now,
    });
  }

  static delete(key: string): void {
    memoryCache.delete(key);
  }

  static clear(): void {
    memoryCache.clear();
  }

  static has(key: string): boolean {
    const entry = memoryCache.get(key);
    if (!entry) return false;
    if (Date.now() > entry.expiresAt) {
      memoryCache.delete(key);
      return false;
    }
    return true;
  }
}

/**
 * 간단한 해시 함수 (충돌 방지용)
 */
function simpleHash(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // 32비트 정수로 변환
  }
  return Math.abs(hash).toString(36);
}

/**
 * 캐시 키 생성 유틸리티
 */
export const CacheKeys = {
  productPrice: (productId: string) => `price:${productId}`,
  productPriceByName: (name: string, brand?: string) =>
    `price:name:${simpleHash(name)}:${brand ? simpleHash(brand) : 'unknown'}`,
  recommendations: (userId: string) => `recommendations:${userId}`,
  productList: (category: string, page: number) => `products:${category}:${page}`,
  externalSearch: (source: string, query: string) =>
    `external:${source}:${simpleHash(query)}`,
  // 추가 키
  SAFETY_CERT: 'safety_cert',
  TRENDS: 'trends',
  TREND_KEYWORDS: 'trend_keywords',
};

/**
 * 캐시 결과 타입 (성공/실패 구분)
 */
type CacheableResult<T> = {
  success: true;
  data: T;
} | {
  success: false;
  error: string;
};

/**
 * 캐시된 함수 실행 래퍼
 */
export async function withCache<T>(
  key: string,
  fetcher: () => Promise<T>,
  ttlSeconds: number = CACHE_TTL.EXTERNAL_API
): Promise<T> {
  // 1. 캐시 확인
  const cached = MemoryCache.get<T>(key);
  if (cached !== null) {
    return cached;
  }

  // 2. 데이터 가져오기
  const data = await fetcher();

  // 3. 캐시에 저장 (null/undefined는 저장하지 않음)
  if (data !== null && data !== undefined) {
    MemoryCache.set(key, data, ttlSeconds);
  }

  return data;
}

/**
 * 실패도 캐시하는 래퍼 (짧은 TTL로)
 * API 실패 시 반복 요청 방지
 */
export async function withCacheAndFailure<T>(
  key: string,
  fetcher: () => Promise<T>,
  options: {
    successTtl?: number;
    failureTtl?: number;
    isSuccess?: (data: T) => boolean;
  } = {}
): Promise<CacheableResult<T>> {
  const {
    successTtl = CACHE_TTL.EXTERNAL_API,
    failureTtl = CACHE_TTL.FAILURE,
    isSuccess = (data: T) => data !== null && data !== undefined,
  } = options;

  const failureKey = `${key}:failure`;

  // 1. 성공 캐시 확인
  const cached = MemoryCache.get<T>(key);
  if (cached !== null) {
    return { success: true, data: cached };
  }

  // 2. 실패 캐시 확인 (최근 실패했으면 바로 반환)
  const failureCached = MemoryCache.get<string>(failureKey);
  if (failureCached !== null) {
    return { success: false, error: failureCached };
  }

  // 3. 데이터 가져오기
  try {
    const data = await fetcher();

    if (isSuccess(data)) {
      MemoryCache.set(key, data, successTtl);
      return { success: true, data };
    } else {
      // 데이터는 있지만 유효하지 않은 경우 (예: 빈 배열)
      const errorMsg = 'No valid data returned';
      MemoryCache.set(failureKey, errorMsg, failureTtl);
      return { success: false, error: errorMsg };
    }
  } catch (error) {
    // 실패 캐시 저장 (짧은 TTL)
    const errorMsg = error instanceof Error ? error.message : 'Unknown error';
    MemoryCache.set(failureKey, errorMsg, failureTtl);
    return { success: false, error: errorMsg };
  }
}

/**
 * 캐시 통계 (디버깅용)
 */
export function getCacheStats() {
  let validEntries = 0;
  let expiredEntries = 0;
  const now = Date.now();

  memoryCache.forEach((entry) => {
    if (entry.expiresAt > now) {
      validEntries++;
    } else {
      expiredEntries++;
    }
  });

  return {
    total: memoryCache.size,
    maxSize: MAX_CACHE_ENTRIES,
    utilization: `${((memoryCache.size / MAX_CACHE_ENTRIES) * 100).toFixed(1)}%`,
    valid: validEntries,
    expired: expiredEntries,
  };
}

/**
 * 만료된 캐시 정리 (주기적으로 호출)
 */
export function cleanExpiredCache(): number {
  const now = Date.now();
  let cleaned = 0;

  memoryCache.forEach((entry, key) => {
    if (entry.expiresAt <= now) {
      memoryCache.delete(key);
      cleaned++;
    }
  });

  return cleaned;
}
