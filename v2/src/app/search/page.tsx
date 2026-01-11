'use client';

import { useState, useEffect, Suspense, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { AGE_GROUPS } from '@/lib/supabase';

interface Product {
  id: string;
  name: string;
  brand: string | null;
  lowest_price: number | null;
  image_url: string | null;
  category: string | null;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

const CATEGORIES = [
  { id: 'all', name: '전체' },
  { id: 'toy', name: '장난감' },
  { id: 'book', name: '책/교구' },
  { id: 'feeding', name: '수유용품' },
  { id: 'diaper', name: '기저귀' },
  { id: 'stroller', name: '유모차' },
  { id: 'furniture', name: '가구' },
];

const SORT_OPTIONS = [
  { id: 'popular', name: '인기순' },
  { id: 'price_asc', name: '가격 낮은순' },
  { id: 'price_desc', name: '가격 높은순' },
  { id: 'newest', name: '최신순' },
];

function SearchContent() {
  const searchParams = useSearchParams();
  const query = searchParams.get('q') || '';

  const [products, setProducts] = useState<Product[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedAge, setSelectedAge] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState('popular');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [currentPage, setCurrentPage] = useState(1);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (query) params.set('q', query);
      if (selectedCategory !== 'all') params.set('category', selectedCategory);
      if (selectedAge) {
        const ageGroup = AGE_GROUPS.find(a => a.id === selectedAge);
        if (ageGroup) {
          params.set('ageMin', String(ageGroup.min));
          params.set('ageMax', String(ageGroup.max));
        }
      }
      params.set('sortBy', sortBy);
      params.set('page', String(currentPage));
      params.set('limit', '20');

      const response = await fetch(`/api/search?${params.toString()}`);
      const data = await response.json();

      if (response.ok) {
        setProducts(data.products || []);
        setPagination(data.pagination || null);
      } else {
        console.error('Search error:', data.error);
        setProducts([]);
      }
    } catch (error) {
      console.error('Fetch error:', error);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [query, selectedCategory, selectedAge, sortBy, currentPage]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // 필터 변경 시 페이지 초기화
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategory, selectedAge, sortBy]);

  const handleCategoryChange = (categoryId: string) => {
    setSelectedCategory(categoryId);
  };

  const handleAgeChange = (ageId: string | null) => {
    setSelectedAge(ageId);
  };

  const handleSortChange = (sort: string) => {
    setSortBy(sort);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      {/* 검색 결과 헤더 */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          {query ? `"${query}" 검색 결과` : '전체 제품'}
        </h1>
        <p className="text-gray-500">
          {loading ? '검색 중...' : `${pagination?.total || 0}개의 제품을 찾았습니다`}
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* 사이드바 필터 - 데스크톱 */}
        <aside className="hidden lg:block w-64 shrink-0">
          <div className="sticky top-32 space-y-6">
            {/* 카테고리 필터 */}
            <div className="bg-white rounded-xl border border-gray-100 p-4">
              <h3 className="font-bold text-gray-900 mb-3">카테고리</h3>
              <div className="space-y-2">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => handleCategoryChange(cat.id)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                      selectedCategory === cat.id
                        ? 'bg-pink-100 text-pink-600 font-medium'
                        : 'hover:bg-gray-50 text-gray-700'
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            {/* 연령 필터 */}
            <div className="bg-white rounded-xl border border-gray-100 p-4">
              <h3 className="font-bold text-gray-900 mb-3">연령</h3>
              <div className="space-y-2">
                <button
                  onClick={() => handleAgeChange(null)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                    selectedAge === null
                      ? 'bg-pink-100 text-pink-600 font-medium'
                      : 'hover:bg-gray-50 text-gray-700'
                  }`}
                >
                  전체
                </button>
                {AGE_GROUPS.map((age) => (
                  <button
                    key={age.id}
                    onClick={() => handleAgeChange(age.id)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors flex justify-between ${
                      selectedAge === age.id
                        ? 'bg-pink-100 text-pink-600 font-medium'
                        : 'hover:bg-gray-50 text-gray-700'
                    }`}
                  >
                    <span>{age.name}</span>
                    <span className="text-gray-400 text-xs">{age.range}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </aside>

        {/* 메인 컨텐츠 */}
        <div className="flex-1">
          {/* 모바일 필터 */}
          <div className="lg:hidden mb-4 flex gap-2 overflow-x-auto pb-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => handleCategoryChange(cat.id)}
                className={`px-4 py-2 rounded-full text-sm whitespace-nowrap transition-colors ${
                  selectedCategory === cat.id
                    ? 'bg-pink-500 text-white'
                    : 'bg-gray-100 text-gray-700'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {/* 정렬 및 뷰 옵션 */}
          <div className="flex justify-between items-center mb-4 pb-4 border-b">
            <div className="flex gap-2 overflow-x-auto">
              {SORT_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => handleSortChange(opt.id)}
                  className={`px-3 py-1.5 rounded-lg text-sm transition-colors whitespace-nowrap ${
                    sortBy === opt.id
                      ? 'bg-gray-900 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {opt.name}
                </button>
              ))}
            </div>

            <div className="flex gap-1 shrink-0 ml-2">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-lg ${viewMode === 'grid' ? 'bg-gray-200' : 'hover:bg-gray-100'}`}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                </svg>
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-lg ${viewMode === 'list' ? 'bg-gray-200' : 'hover:bg-gray-100'}`}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
            </div>
          </div>

          {/* 제품 목록 */}
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="w-8 h-8 border-4 border-pink-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-20">
              <div className="text-6xl mb-4">🔍</div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">검색 결과가 없습니다</h3>
              <p className="text-gray-500 mb-4">다른 검색어로 시도해보세요</p>
              <Link
                href="/"
                className="inline-block px-6 py-2 bg-pink-500 text-white rounded-lg hover:bg-pink-600 transition-colors"
              >
                홈으로 가기
              </Link>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
              {products.map((product) => (
                <Link
                  key={product.id}
                  href={`/product/${product.id}`}
                  className="group bg-white rounded-xl border border-gray-100 hover:border-pink-200 hover:shadow-lg transition-all overflow-hidden"
                >
                  <div className="aspect-square bg-gray-100 flex items-center justify-center relative">
                    {product.image_url ? (
                      <Image
                        src={product.image_url}
                        alt={product.name}
                        fill
                        className="object-cover"
                        sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
                      />
                    ) : (
                      <span className="text-4xl">🧸</span>
                    )}
                  </div>
                  <div className="p-4">
                    {product.brand && (
                      <p className="text-xs text-pink-500 font-medium mb-1">{product.brand}</p>
                    )}
                    <h3 className="font-medium text-gray-900 text-sm mb-2 line-clamp-2 group-hover:text-pink-600">
                      {product.name}
                    </h3>
                    <p className="font-bold text-gray-900">
                      {product.lowest_price ? `${product.lowest_price.toLocaleString()}원` : '가격 미정'}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {products.map((product) => (
                <Link
                  key={product.id}
                  href={`/product/${product.id}`}
                  className="group flex gap-4 bg-white rounded-xl border border-gray-100 hover:border-pink-200 hover:shadow-lg transition-all p-4"
                >
                  <div className="w-24 h-24 bg-gray-100 rounded-lg flex items-center justify-center shrink-0 relative overflow-hidden">
                    {product.image_url ? (
                      <Image
                        src={product.image_url}
                        alt={product.name}
                        fill
                        className="object-cover"
                        sizes="96px"
                      />
                    ) : (
                      <span className="text-3xl">🧸</span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    {product.brand && (
                      <p className="text-xs text-pink-500 font-medium mb-1">{product.brand}</p>
                    )}
                    <h3 className="font-medium text-gray-900 mb-2 group-hover:text-pink-600 line-clamp-2">
                      {product.name}
                    </h3>
                    <p className="font-bold text-gray-900">
                      {product.lowest_price ? `${product.lowest_price.toLocaleString()}원` : '가격 미정'}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}

          {/* 페이지네이션 */}
          {pagination && pagination.totalPages > 1 && (
            <div className="flex justify-center items-center gap-2 mt-8">
              <button
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="px-4 py-2 rounded-lg bg-gray-100 text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-200 transition-colors"
              >
                이전
              </button>
              <span className="px-4 py-2 text-gray-600">
                {currentPage} / {pagination.totalPages}
              </span>
              <button
                onClick={() => setCurrentPage(p => Math.min(pagination.totalPages, p + 1))}
                disabled={currentPage === pagination.totalPages}
                className="px-4 py-2 rounded-lg bg-gray-100 text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-200 transition-colors"
              >
                다음
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="w-8 h-8 border-4 border-pink-500 border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <SearchContent />
    </Suspense>
  );
}
