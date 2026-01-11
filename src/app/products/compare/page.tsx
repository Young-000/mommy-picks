'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Header } from '@/presentation/components/Header';
import { Card, CardContent } from '@/presentation/components/Card';
import { Button } from '@/presentation/components/Button';

interface Product {
  id: string;
  name: string;
  brand: string;
  category: string;
  image_url: string | null;
  lowest_price: number | null;
  highest_price: number | null;
  safety_cert_number: string | null;
  safety_cert_type: string | null;
  recommended_age_start: number | null;
  recommended_age_end: number | null;
}

interface ProductStats {
  avgRating: number;
  reviewCount: number;
  avgStartAge: number | null;
  avgUsagePeriod: number | null;
}

interface CompareProduct extends Product {
  stats: ProductStats;
}

const CATEGORY_EMOJI: Record<string, string> = {
  toy: '🧸', book: '📚', feeding: '🍼', diaper: '👶',
  clothing: '👕', stroller: '🚼', furniture: '🪑', etc: '📦',
};

function ComparePageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [products, setProducts] = useState<CompareProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [searching, setSearching] = useState(false);

  // URL에서 제품 ID들 가져오기
  const productIds = searchParams.get('ids')?.split(',').filter(Boolean) || [];

  useEffect(() => {
    const loadProducts = async () => {
      if (productIds.length === 0) {
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const fetchedProducts: CompareProduct[] = [];
        for (const id of productIds.slice(0, 4)) {
          const res = await fetch(`/api/products/${id}`);
          if (res.ok) {
            const data = await res.json();
            fetchedProducts.push(data);
          }
        }
        setProducts(fetchedProducts);
      } catch (error) {
        console.error('Failed to fetch products:', error);
      } finally {
        setLoading(false);
      }
    };

    loadProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const fetchedProducts: CompareProduct[] = [];

      for (const id of productIds.slice(0, 4)) { // 최대 4개
        const res = await fetch(`/api/products/${id}`);
        if (res.ok) {
          const data = await res.json();
          fetchedProducts.push(data);
        }
      }

      setProducts(fetchedProducts);
    } catch (error) {
      console.error('Failed to fetch products:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;

    setSearching(true);
    try {
      const res = await fetch(`/api/products?search=${encodeURIComponent(searchQuery)}&limit=5`);
      if (res.ok) {
        const data = await res.json();
        // 이미 비교 중인 제품 제외
        setSearchResults(
          (data.products || []).filter(
            (p: Product) => !productIds.includes(p.id)
          )
        );
      }
    } catch (error) {
      console.error('Search failed:', error);
    } finally {
      setSearching(false);
    }
  };

  const addProduct = (productId: string) => {
    if (productIds.length >= 4) {
      alert('최대 4개까지 비교할 수 있습니다.');
      return;
    }
    const newIds = [...productIds, productId];
    router.push(`/products/compare?ids=${newIds.join(',')}`);
    setSearchQuery('');
    setSearchResults([]);
  };

  const removeProduct = (productId: string) => {
    const newIds = productIds.filter((id) => id !== productId);
    if (newIds.length > 0) {
      router.push(`/products/compare?ids=${newIds.join(',')}`);
    } else {
      router.push('/products/compare');
    }
  };

  const renderCompareRow = (
    label: string,
    getValue: (p: CompareProduct) => React.ReactNode,
    highlight?: 'highest' | 'lowest'
  ) => {
    let highlightIndex = -1;

    if (highlight && products.length > 1) {
      const values = products.map((p) => {
        const val = getValue(p);
        return typeof val === 'number' ? val : parseFloat(String(val)) || 0;
      });

      if (highlight === 'highest') {
        highlightIndex = values.indexOf(Math.max(...values));
      } else {
        const nonZeroValues = values.filter((v) => v > 0);
        if (nonZeroValues.length > 0) {
          const minVal = Math.min(...nonZeroValues);
          highlightIndex = values.indexOf(minVal);
        }
      }
    }

    return (
      <tr className="border-b border-gray-100">
        <td className="py-4 px-4 text-sm font-medium text-gray-600 bg-gray-50 w-32">
          {label}
        </td>
        {products.map((product, idx) => (
          <td
            key={product.id}
            className={`py-4 px-4 text-center ${
              highlightIndex === idx ? 'bg-green-50 font-bold text-green-700' : ''
            }`}
          >
            {getValue(product)}
          </td>
        ))}
        {/* 빈 셀 채우기 */}
        {Array.from({ length: 4 - products.length }).map((_, i) => (
          <td key={`empty-${i}`} className="py-4 px-4 bg-gray-50" />
        ))}
      </tr>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-24 md:pb-8">
      <Header />

      <main className="max-w-6xl mx-auto px-4 py-6">
        {/* 페이지 헤더 */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">제품 비교</h1>
          <p className="text-gray-600">
            최대 4개의 제품을 나란히 비교해보세요
          </p>
        </div>

        {/* 제품 추가 검색 */}
        {productIds.length < 4 && (
          <Card className="mb-6">
            <CardContent className="p-4">
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="비교할 제품 검색..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  className="flex-1 px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
                <Button onClick={handleSearch} disabled={searching}>
                  {searching ? '검색 중...' : '검색'}
                </Button>
              </div>

              {/* 검색 결과 */}
              {searchResults.length > 0 && (
                <div className="mt-3 border-t pt-3">
                  <p className="text-sm text-gray-500 mb-2">검색 결과</p>
                  <div className="space-y-2">
                    {searchResults.map((product) => (
                      <button
                        key={product.id}
                        onClick={() => addProduct(product.id)}
                        className="w-full flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg transition text-left"
                      >
                        <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                          {product.image_url ? (
                            <img
                              src={product.image_url}
                              alt={product.name}
                              className="w-full h-full object-cover rounded-lg"
                            />
                          ) : (
                            <span>{CATEGORY_EMOJI[product.category] || '📦'}</span>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-gray-900 truncate">{product.name}</p>
                          <p className="text-sm text-gray-500">{product.brand}</p>
                        </div>
                        <span className="text-rose-600 text-sm">+ 추가</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {loading ? (
          <Card>
            <CardContent className="p-8 text-center">
              <div className="animate-pulse">
                <div className="h-8 bg-gray-200 rounded w-1/3 mx-auto mb-4" />
                <div className="h-4 bg-gray-200 rounded w-1/2 mx-auto" />
              </div>
            </CardContent>
          </Card>
        ) : products.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <div className="w-20 h-20 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                <span className="text-4xl">⚖️</span>
              </div>
              <h2 className="text-xl font-bold text-gray-900 mb-2">
                비교할 제품을 추가해주세요
              </h2>
              <p className="text-gray-500 mb-6">
                제품 검색으로 비교하고 싶은 제품을 찾아 추가하세요
              </p>
              <Link href="/products">
                <Button>제품 둘러보기</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="p-4 bg-gray-50 w-32" />
                    {products.map((product) => (
                      <th key={product.id} className="p-4 text-center min-w-[200px]">
                        <div className="relative">
                          <button
                            onClick={() => removeProduct(product.id)}
                            className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full text-xs hover:bg-red-600 transition"
                            aria-label="제품 제거"
                          >
                            ×
                          </button>
                          <Link href={`/products/${product.id}`}>
                            <div className="w-24 h-24 mx-auto mb-3 bg-gray-100 rounded-xl overflow-hidden">
                              {product.image_url ? (
                                <img
                                  src={product.image_url}
                                  alt={product.name}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                  <span className="text-4xl">
                                    {CATEGORY_EMOJI[product.category] || '📦'}
                                  </span>
                                </div>
                              )}
                            </div>
                            <p className="font-bold text-gray-900 text-sm line-clamp-2 hover:text-rose-600">
                              {product.name}
                            </p>
                            <p className="text-xs text-gray-500">{product.brand}</p>
                          </Link>
                        </div>
                      </th>
                    ))}
                    {/* 빈 열 */}
                    {Array.from({ length: 4 - products.length }).map((_, i) => (
                      <th key={`empty-header-${i}`} className="p-4 bg-gray-50 min-w-[200px]">
                        <button
                          onClick={() => document.querySelector('input')?.focus()}
                          className="w-24 h-24 mx-auto border-2 border-dashed border-gray-300 rounded-xl flex items-center justify-center hover:border-rose-400 transition"
                        >
                          <span className="text-2xl text-gray-400">+</span>
                        </button>
                        <p className="text-sm text-gray-400 mt-2">제품 추가</p>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {renderCompareRow('평점', (p) => (
                    <div className="flex items-center justify-center gap-1">
                      <span className="text-yellow-400">★</span>
                      <span className="font-bold">{p.stats?.avgRating?.toFixed(1) || '-'}</span>
                      <span className="text-gray-400 text-sm">({p.stats?.reviewCount || 0})</span>
                    </div>
                  ), 'highest')}

                  {renderCompareRow('최저가', (p) => (
                    p.lowest_price
                      ? `${p.lowest_price.toLocaleString()}원`
                      : '-'
                  ), 'lowest')}

                  {renderCompareRow('안전인증', (p) => (
                    p.safety_cert_type ? (
                      <span className="inline-flex items-center gap-1 text-green-600">
                        <span>✓</span> {p.safety_cert_type}
                      </span>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )
                  ))}

                  {renderCompareRow('권장 연령', (p) => {
                    if (p.recommended_age_start !== null && p.recommended_age_end !== null) {
                      return `${p.recommended_age_start}~${p.recommended_age_end}개월`;
                    }
                    if (p.stats?.avgStartAge) {
                      return `평균 ${p.stats.avgStartAge}개월`;
                    }
                    return '-';
                  })}

                  {renderCompareRow('평균 사용기간', (p) => (
                    p.stats?.avgUsagePeriod
                      ? `${p.stats.avgUsagePeriod}개월`
                      : '-'
                  ), 'highest')}

                  {renderCompareRow('상세보기', (p) => (
                    <Link href={`/products/${p.id}`}>
                      <Button variant="outline" className="text-sm">
                        상세 →
                      </Button>
                    </Link>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </main>
    </div>
  );
}

// Loading fallback
function ComparePageLoading() {
  return (
    <div className="min-h-screen bg-gray-50 pb-24 md:pb-8">
      <Header />
      <main className="max-w-6xl mx-auto px-4 py-6">
        <div className="mb-6">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-2 animate-pulse" />
          <div className="h-4 bg-gray-200 rounded w-1/2 animate-pulse" />
        </div>
        <Card>
          <CardContent className="p-8 text-center">
            <div className="animate-pulse">
              <div className="h-8 bg-gray-200 rounded w-1/3 mx-auto mb-4" />
              <div className="h-4 bg-gray-200 rounded w-1/2 mx-auto" />
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

export default function ComparePage() {
  return (
    <Suspense fallback={<ComparePageLoading />}>
      <ComparePageContent />
    </Suspense>
  );
}
