import {
  MemoryCache,
  CACHE_TTL,
  CacheKeys,
  withCache,
  withCacheAndFailure,
  getCacheStats,
  cleanExpiredCache,
} from '@/data/datasources/cache';

describe('MemoryCache', () => {
  beforeEach(() => {
    // 각 테스트 전 캐시 초기화
    MemoryCache.clear();
  });

  describe('basic operations', () => {
    it('should set and get a value', () => {
      MemoryCache.set('test-key', { data: 'test-value' });
      const result = MemoryCache.get<{ data: string }>('test-key');

      expect(result).toEqual({ data: 'test-value' });
    });

    it('should return null for non-existent key', () => {
      const result = MemoryCache.get('non-existent');
      expect(result).toBeNull();
    });

    it('should delete a value', () => {
      MemoryCache.set('to-delete', 'value');
      MemoryCache.delete('to-delete');

      expect(MemoryCache.get('to-delete')).toBeNull();
    });

    it('should clear all values', () => {
      MemoryCache.set('key1', 'value1');
      MemoryCache.set('key2', 'value2');
      MemoryCache.clear();

      expect(MemoryCache.get('key1')).toBeNull();
      expect(MemoryCache.get('key2')).toBeNull();
    });

    it('should check if key exists with has()', () => {
      MemoryCache.set('exists', 'value');

      expect(MemoryCache.has('exists')).toBe(true);
      expect(MemoryCache.has('not-exists')).toBe(false);
    });
  });

  describe('TTL (Time-To-Live)', () => {
    it('should respect custom TTL', async () => {
      // 1초 TTL 설정
      MemoryCache.set('short-ttl', 'value', 1);
      expect(MemoryCache.get('short-ttl')).toBe('value');

      // 1.1초 후 만료
      await new Promise((resolve) => setTimeout(resolve, 1100));
      expect(MemoryCache.get('short-ttl')).toBeNull();
    });

    it('should use default TTL when not specified', () => {
      MemoryCache.set('default-ttl', 'value');
      // 기본 TTL은 CACHE_TTL.EXTERNAL_API (30분)
      expect(MemoryCache.get('default-ttl')).toBe('value');
    });

    it('should return null and delete expired entry on get', async () => {
      MemoryCache.set('expires', 'value', 1);
      await new Promise((resolve) => setTimeout(resolve, 1100));

      // get 호출 시 만료된 항목 삭제
      expect(MemoryCache.get('expires')).toBeNull();
      expect(MemoryCache.has('expires')).toBe(false);
    });
  });

  describe('type safety', () => {
    it('should preserve object types', () => {
      interface Product {
        id: string;
        name: string;
        price: number;
      }

      const product: Product = { id: '1', name: 'Test', price: 10000 };
      MemoryCache.set('product', product);

      const retrieved = MemoryCache.get<Product>('product');
      expect(retrieved?.id).toBe('1');
      expect(retrieved?.price).toBe(10000);
    });

    it('should handle arrays', () => {
      const items = [1, 2, 3, 4, 5];
      MemoryCache.set('array', items);

      const retrieved = MemoryCache.get<number[]>('array');
      expect(retrieved).toEqual([1, 2, 3, 4, 5]);
    });
  });
});

describe('CACHE_TTL constants', () => {
  it('should have correct predefined values', () => {
    expect(CACHE_TTL.PRICE).toBe(60 * 15); // 15분
    expect(CACHE_TTL.PRODUCT_LIST).toBe(60 * 10); // 10분
    expect(CACHE_TTL.RECOMMENDATION).toBe(60 * 10); // 10분
    expect(CACHE_TTL.EXTERNAL_API).toBe(60 * 30); // 30분
    expect(CACHE_TTL.FAILURE).toBe(60 * 2); // 2분
  });
});

describe('CacheKeys', () => {
  it('should generate consistent product price keys', () => {
    const key1 = CacheKeys.productPrice('product-123');
    const key2 = CacheKeys.productPrice('product-123');

    expect(key1).toBe(key2);
    expect(key1).toBe('price:product-123');
  });

  it('should generate hashed keys for product names', () => {
    const key1 = CacheKeys.productPriceByName('레고 듀플로', 'LEGO');
    const key2 = CacheKeys.productPriceByName('레고 듀플로', 'LEGO');

    expect(key1).toBe(key2);
    expect(key1).toContain('price:name:');
  });

  it('should handle missing brand in price key', () => {
    const key = CacheKeys.productPriceByName('제품명');
    expect(key).toContain('unknown');
  });

  it('should generate recommendations key', () => {
    const key = CacheKeys.recommendations('user-123');
    expect(key).toBe('recommendations:user-123');
  });

  it('should generate product list key with pagination', () => {
    const key = CacheKeys.productList('toy', 2);
    expect(key).toBe('products:toy:2');
  });

  it('should generate external search key', () => {
    const key = CacheKeys.externalSearch('naver', '유아용 장난감');
    expect(key).toContain('external:naver:');
  });
});

describe('withCache helper', () => {
  beforeEach(() => {
    MemoryCache.clear();
  });

  it('should cache fetcher result', async () => {
    let fetchCount = 0;
    const fetcher = async () => {
      fetchCount++;
      return { data: 'fetched' };
    };

    // 첫 번째 호출 - fetcher 실행
    const result1 = await withCache('test-key', fetcher);
    expect(result1).toEqual({ data: 'fetched' });
    expect(fetchCount).toBe(1);

    // 두 번째 호출 - 캐시에서 반환
    const result2 = await withCache('test-key', fetcher);
    expect(result2).toEqual({ data: 'fetched' });
    expect(fetchCount).toBe(1); // fetcher가 다시 호출되지 않음
  });

  it('should not cache null values', async () => {
    let fetchCount = 0;
    const fetcher = async () => {
      fetchCount++;
      return null;
    };

    await withCache('null-key', fetcher);
    await withCache('null-key', fetcher);

    expect(fetchCount).toBe(2); // null은 캐시되지 않아 매번 fetcher 호출
  });

  it('should respect custom TTL', async () => {
    const fetcher = async () => 'data';

    await withCache('ttl-test', fetcher, 1); // 1초 TTL
    expect(MemoryCache.get('ttl-test')).toBe('data');

    await new Promise((resolve) => setTimeout(resolve, 1100));
    expect(MemoryCache.get('ttl-test')).toBeNull();
  });
});

describe('withCacheAndFailure helper', () => {
  beforeEach(() => {
    MemoryCache.clear();
  });

  it('should return success result on successful fetch', async () => {
    const fetcher = async () => ({ id: 1, name: 'test' });

    const result = await withCacheAndFailure('success-key', fetcher);

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toEqual({ id: 1, name: 'test' });
    }
  });

  it('should cache failure and return error on subsequent calls', async () => {
    let fetchCount = 0;
    const fetcher = async () => {
      fetchCount++;
      throw new Error('API Error');
    };

    // 첫 번째 호출 - 실패
    const result1 = await withCacheAndFailure('fail-key', fetcher);
    expect(result1.success).toBe(false);
    expect(fetchCount).toBe(1);

    // 두 번째 호출 - 캐시된 실패 반환
    const result2 = await withCacheAndFailure('fail-key', fetcher);
    expect(result2.success).toBe(false);
    expect(fetchCount).toBe(1); // fetcher가 다시 호출되지 않음
  });

  it('should use custom isSuccess function', async () => {
    const fetcher = async () => [] as string[]; // 빈 배열 반환

    const result = await withCacheAndFailure('empty-key', fetcher, {
      isSuccess: (data) => Array.isArray(data) && data.length > 0,
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error).toBe('No valid data returned');
    }
  });
});

describe('getCacheStats', () => {
  beforeEach(() => {
    MemoryCache.clear();
  });

  it('should return correct statistics', () => {
    MemoryCache.set('key1', 'value1');
    MemoryCache.set('key2', 'value2');

    const stats = getCacheStats();

    expect(stats.total).toBe(2);
    expect(stats.valid).toBe(2);
    expect(stats.expired).toBe(0);
    expect(stats.maxSize).toBe(1000);
  });

  it('should count expired entries', async () => {
    MemoryCache.set('short', 'value', 1);
    MemoryCache.set('long', 'value', 3600);

    await new Promise((resolve) => setTimeout(resolve, 1100));

    const stats = getCacheStats();
    expect(stats.expired).toBe(1);
    expect(stats.valid).toBe(1);
  });
});

describe('cleanExpiredCache', () => {
  beforeEach(() => {
    MemoryCache.clear();
  });

  it('should remove expired entries', async () => {
    MemoryCache.set('expired1', 'value', 1);
    MemoryCache.set('expired2', 'value', 1);
    MemoryCache.set('valid', 'value', 3600);

    await new Promise((resolve) => setTimeout(resolve, 1100));

    const cleaned = cleanExpiredCache();

    expect(cleaned).toBe(2);
    expect(MemoryCache.has('valid')).toBe(true);
    expect(MemoryCache.has('expired1')).toBe(false);
  });

  it('should return 0 when nothing to clean', () => {
    MemoryCache.set('valid', 'value', 3600);
    const cleaned = cleanExpiredCache();
    expect(cleaned).toBe(0);
  });
});
