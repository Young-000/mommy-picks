import Link from 'next/link';
import Image from 'next/image';
import type { Metadata } from 'next';
import { Header } from '@/presentation/components/Header';
import { Card, CardContent } from '@/presentation/components/Card';
import { createServerSupabaseClient } from '@/data/datasources/supabase/server';

export const metadata: Metadata = {
  title: '육아용품 찾기',
  description: '카테고리별, 연령대별로 육아용품을 찾아보세요. 엄마들의 실사용 리뷰와 별점으로 최적의 제품을 선택하세요.',
};

const CATEGORIES = [
  { id: 'all', name: '전체' },
  { id: 'toy', name: '장난감', emoji: '🧸' },
  { id: 'book', name: '책', emoji: '📚' },
  { id: 'feeding', name: '수유용품', emoji: '🍼' },
  { id: 'diaper', name: '기저귀', emoji: '👶' },
  { id: 'clothing', name: '의류', emoji: '👕' },
  { id: 'stroller', name: '유모차', emoji: '🚼' },
  { id: 'furniture', name: '가구', emoji: '🪑' },
  { id: 'etc', name: '기타', emoji: '📦' },
];

const AGE_GROUPS = [
  { id: 'all', name: '전체', min: 0, max: 999 },
  { id: 'newborn', name: '신생아', min: 0, max: 3 },
  { id: 'infant', name: '영아', min: 4, max: 12 },
  { id: 'toddler', name: '돌 전후', min: 12, max: 24 },
  { id: 'preschool', name: '유아', min: 24, max: 48 },
  { id: 'kid', name: '어린이', min: 48, max: 144 },
];

const CATEGORY_EMOJI: Record<string, string> = {
  toy: '🧸',
  book: '📚',
  feeding: '🍼',
  diaper: '👶',
  clothing: '👕',
  stroller: '🚼',
  furniture: '🪑',
  etc: '📦',
};

type ProductWithStats = {
  id: string;
  name: string;
  brand: string;
  category: string;
  image_url: string | null;
  recommended_age_start: number | null;
  recommended_age_end: number | null;
  created_at?: string;
  rating: number;
  reviewCount: number;
};

type FilterParams = {
  category?: string;
  brand?: string;
  age_min?: string;
  age_max?: string;
  sort?: string;
  search?: string;
};

interface ProductFromDB {
  id: string;
  name: string;
  brand: string;
  category: string;
  image_url: string | null;
  recommended_age_start: number | null;
  recommended_age_end: number | null;
  created_at: string;
  reviews: { rating: number }[];
}

async function getProducts(params: FilterParams): Promise<ProductWithStats[]> {
  const supabase = await createServerSupabaseClient();

  // 검색어를 안전하게 이스케이프 처리
  const sanitizeSearchQuery = (query: string): string => {
    return query.replace(/[%_\\]/g, '\\$&');
  };

  let query = supabase
    .from('products')
    .select(`
      id,
      name,
      brand,
      category,
      image_url,
      recommended_age_start,
      recommended_age_end,
      created_at,
      reviews (rating)
    `)
    .order('created_at', { ascending: false });

  // 카테고리 필터 (AND 조건)
  if (params.category && params.category !== 'all') {
    query = query.eq('category', params.category);
  }

  // 브랜드 필터 (AND 조건)
  if (params.brand) {
    query = query.eq('brand', params.brand);
  }

  // 검색어 필터 - 이름 또는 브랜드에서 검색 (OR 조건을 하나의 그룹으로)
  if (params.search) {
    const sanitized = sanitizeSearchQuery(params.search);
    query = query.or(`name.ilike.%${sanitized}%,brand.ilike.%${sanitized}%`);
  }

  // 연령 필터는 DB에서 처리하지 않고 클라이언트에서 필터링
  // Supabase의 .or()를 여러 번 사용하면 조건이 꼬이기 때문

  const { data, error } = await query;

  if (error) {
    console.error('Error fetching products:', error);
    return [];
  }

  // 연령 필터 파라미터 파싱
  const ageMin = params.age_min ? parseInt(params.age_min, 10) : null;
  const ageMax = params.age_max ? parseInt(params.age_max, 10) : null;

  let products = (data as ProductFromDB[] || []).map((product: ProductFromDB) => {
    const reviews = product.reviews || [];
    const reviewCount = reviews.length;
    const avgRating = reviewCount > 0
      ? reviews.reduce((sum: number, r: { rating: number }) => sum + r.rating, 0) / reviewCount
      : 0;

    return {
      id: product.id,
      name: product.name,
      brand: product.brand,
      category: product.category,
      image_url: product.image_url,
      recommended_age_start: product.recommended_age_start,
      recommended_age_end: product.recommended_age_end,
      created_at: product.created_at,
      rating: Math.round(avgRating * 10) / 10,
      reviewCount,
    };
  });

  // 연령 필터 - 클라이언트에서 AND 조건으로 필터링
  if (ageMin !== null || ageMax !== null) {
    products = products.filter((p: ProductWithStats) => {
      // 권장 연령이 없으면 모든 연령에 적합하다고 간주
      if (p.recommended_age_start === null && p.recommended_age_end === null) {
        return true;
      }
      const productMin = p.recommended_age_start ?? 0;
      const productMax = p.recommended_age_end ?? 999;
      const filterMin = ageMin ?? 0;
      const filterMax = ageMax ?? 999;
      // 제품 연령 범위와 필터 범위가 겹치는지 확인
      return productMin <= filterMax && productMax >= filterMin;
    });
  }

  const sortBy = params.sort || 'popular';
  if (sortBy === 'rating') {
    products.sort((a: ProductWithStats, b: ProductWithStats) => b.rating - a.rating);
  } else if (sortBy === 'reviews') {
    products.sort((a: ProductWithStats, b: ProductWithStats) => b.reviewCount - a.reviewCount);
  } else if (sortBy === 'newest') {
    // 최신순: created_at 기준 내림차순
    products.sort((a, b) => {
      const dateA = new Date(a.created_at || 0).getTime();
      const dateB = new Date(b.created_at || 0).getTime();
      return dateB - dateA;
    });
  } else if (sortBy === 'popular') {
    products.sort((a, b) => (b.reviewCount * b.rating) - (a.reviewCount * a.rating));
  }

  return products;
}

async function getPopularBrands() {
  const supabase = await createServerSupabaseClient();

  const { data } = await supabase
    .from('products')
    .select('brand, reviews(rating)');

  if (!data) return [];

  const brandMap = new Map<string, { count: number; reviewCount: number }>();
  for (const product of data) {
    const reviews = (product as { brand: string; reviews: { rating: number }[] }).reviews || [];
    const current = brandMap.get(product.brand) || { count: 0, reviewCount: 0 };
    current.count += 1;
    current.reviewCount += reviews.length;
    brandMap.set(product.brand, current);
  }

  return Array.from(brandMap.entries())
    .map(([brand, stats]) => ({ brand, ...stats }))
    .filter((b) => b.reviewCount >= 1)
    .sort((a, b) => b.reviewCount - a.reviewCount)
    .slice(0, 8);
}

function formatAgeRange(start: number | null, end: number | null): string {
  if (start === null && end === null) return '';
  if (start === null) return `~${end}개월`;
  if (end === null) return `${start}개월~`;
  if (end >= 12) {
    const startYears = Math.floor(start / 12);
    const endYears = Math.floor(end / 12);
    if (start >= 12 && startYears === endYears) {
      return `${startYears}세`;
    }
    if (start >= 12) {
      return `${startYears}-${endYears}세`;
    }
  }
  return `${start}-${end}개월`;
}

type PageProps = {
  searchParams: Promise<FilterParams>;
};

export default async function ProductsPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const [products, popularBrands] = await Promise.all([
    getProducts(params),
    getPopularBrands(),
  ]);

  const currentCategory = params.category || 'all';
  const currentBrand = params.brand || '';
  const currentSort = params.sort || 'popular';
  const hasAgeFilter = params.age_min || params.age_max;
  const searchQuery = params.search || '';

  const buildUrl = (newParams: Partial<FilterParams>) => {
    const merged = { ...params, ...newParams };
    const queryParts: string[] = [];
    if (merged.search) queryParts.push(`search=${encodeURIComponent(merged.search)}`);
    if (merged.category && merged.category !== 'all') queryParts.push(`category=${merged.category}`);
    if (merged.brand) queryParts.push(`brand=${encodeURIComponent(merged.brand)}`);
    if (merged.age_min) queryParts.push(`age_min=${merged.age_min}`);
    if (merged.age_max) queryParts.push(`age_max=${merged.age_max}`);
    if (merged.sort && merged.sort !== 'popular') queryParts.push(`sort=${merged.sort}`);
    return `/products${queryParts.length > 0 ? '?' + queryParts.join('&') : ''}`;
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-24 md:pb-8">
      <Header />

      <main className="max-w-5xl mx-auto px-4 py-6">
        {/* 검색 결과 표시 */}
        {searchQuery && (
          <div className="mb-4 flex items-center gap-2">
            <span className="text-gray-600">
              &ldquo;<span className="font-semibold text-gray-900">{searchQuery}</span>&rdquo; 검색 결과
            </span>
            <Link
              href="/products"
              className="text-sm text-rose-600 hover:underline"
            >
              초기화
            </Link>
          </div>
        )}

        {/* 페이지 제목 */}
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl font-bold text-gray-900">
            {currentBrand || (searchQuery ? '검색 결과' : '제품 목록')}
          </h1>
          {(currentBrand || hasAgeFilter) && !searchQuery && (
            <Link href="/products" className="text-sm text-rose-600 hover:underline">
              필터 초기화
            </Link>
          )}
        </div>

        {/* 필터 영역 - 개선된 디자인 */}
        <div className="bg-white rounded-2xl p-4 mb-6 shadow-sm border border-gray-100">
          {/* 카테고리 */}
          <div className="mb-4">
            <p className="text-xs font-medium text-gray-500 mb-2">카테고리</p>
            <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
              {CATEGORIES.map((cat) => (
                <Link
                  key={cat.id}
                  href={buildUrl({ category: cat.id, brand: undefined })}
                  className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition whitespace-nowrap ${
                    currentCategory === cat.id
                      ? 'bg-rose-600 text-white shadow-md'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {cat.emoji && <span className="mr-1">{cat.emoji}</span>}
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>

          {/* 연령 */}
          <div className="mb-4">
            <p className="text-xs font-medium text-gray-500 mb-2">연령대</p>
            <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
              {AGE_GROUPS.map((age) => {
                const isActive = age.id === 'all'
                  ? !hasAgeFilter
                  : (params.age_min === String(age.min) && params.age_max === String(age.max));
                return (
                  <Link
                    key={age.id}
                    href={age.id === 'all'
                      ? buildUrl({ age_min: undefined, age_max: undefined })
                      : buildUrl({ age_min: String(age.min), age_max: String(age.max) })
                    }
                    className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition whitespace-nowrap ${
                      isActive
                        ? 'bg-blue-600 text-white shadow-md'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {age.name}
                  </Link>
                );
              })}
            </div>
          </div>

          {/* 브랜드 */}
          {!currentBrand && popularBrands.length > 0 && (
            <div>
              <p className="text-xs font-medium text-gray-500 mb-2">인기 브랜드</p>
              <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
                {popularBrands.map((b) => (
                  <Link
                    key={b.brand}
                    href={buildUrl({ brand: b.brand })}
                    className="flex-shrink-0 px-3 py-1.5 bg-white border-2 border-gray-200 rounded-full text-sm text-gray-700 hover:border-rose-300 hover:text-rose-600 transition whitespace-nowrap"
                  >
                    {b.brand}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* 정렬 및 결과 수 */}
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-gray-600">
            총 <span className="font-bold text-gray-900">{products.length}</span>개 제품
          </p>
          <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
            {['popular', 'rating', 'reviews', 'newest'].map((sort) => {
              const labels: Record<string, string> = {
                popular: '인기순',
                rating: '평점순',
                reviews: '리뷰순',
                newest: '최신순',
              };
              return (
                <Link
                  key={sort}
                  href={buildUrl({ sort })}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition ${
                    currentSort === sort
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  {labels[sort]}
                </Link>
              );
            })}
          </div>
        </div>

        {/* 제품 목록 - 개선된 카드 디자인 */}
        <div className="grid gap-4 md:grid-cols-2">
          {products.map((product) => (
            <Link key={product.id} href={`/products/${product.id}`}>
              <Card hoverable className="h-full">
                <CardContent className="p-0">
                  <div className="flex">
                    {/* 제품 이미지 - 더 크게 */}
                    <div className="relative w-32 h-32 md:w-36 md:h-36 bg-gray-100 flex-shrink-0 flex items-center justify-center overflow-hidden rounded-l-2xl">
                      {product.image_url ? (
                        <Image
                          src={product.image_url}
                          alt={product.name}
                          fill
                          sizes="(max-width: 768px) 128px, 144px"
                          className="object-cover"
                        />
                      ) : (
                        <span className="text-5xl">
                          {CATEGORY_EMOJI[product.category] || '📦'}
                        </span>
                      )}
                    </div>

                    {/* 제품 정보 - 더 명확한 계층 */}
                    <div className="flex-1 p-4 flex flex-col justify-between min-w-0">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs font-medium text-rose-600 bg-rose-50 px-2 py-0.5 rounded">
                            {product.brand}
                          </span>
                          {(product.recommended_age_start !== null || product.recommended_age_end !== null) && (
                            <span className="text-xs text-gray-500">
                              {formatAgeRange(product.recommended_age_start, product.recommended_age_end)}
                            </span>
                          )}
                        </div>
                        <h3 className="font-semibold text-base text-gray-900 line-clamp-2 leading-snug">
                          {product.name}
                        </h3>
                      </div>

                      {/* 별점 및 리뷰 - 더 눈에 띄게 */}
                      <div className="flex items-center gap-3 mt-2">
                        <div className="flex items-center gap-1">
                          <div className="flex">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <span
                                key={star}
                                className={`text-sm ${
                                  star <= Math.round(product.rating)
                                    ? 'text-yellow-400'
                                    : 'text-gray-200'
                                }`}
                              >
                                ★
                              </span>
                            ))}
                          </div>
                          <span className="text-sm font-bold text-gray-900">
                            {product.rating.toFixed(1)}
                          </span>
                        </div>
                        <span className="text-sm text-gray-500">
                          리뷰 {product.reviewCount}개
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        {/* 빈 상태 - 개선된 디자인 */}
        {products.length === 0 && (
          <Card className="mt-8">
            <CardContent className="text-center py-16">
              <div className="w-20 h-20 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                <span className="text-4xl">🔍</span>
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">
                {searchQuery ? `"${searchQuery}"에 대한 검색 결과가 없습니다` : '검색 결과가 없습니다'}
              </h3>
              <p className="text-gray-500 mb-6">
                다른 검색어나 필터 조건으로 찾아보세요
              </p>
              <Link
                href="/products"
                className="inline-flex items-center gap-2 px-6 py-3 bg-rose-600 text-white font-medium rounded-full hover:bg-rose-700 transition"
              >
                전체 제품 보기
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
