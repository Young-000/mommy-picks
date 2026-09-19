import Link from 'next/link';
import Image from 'next/image';
import { Header } from '@/presentation/components/Header';
import { Card, CardContent } from '@/presentation/components/Card';
import { Button } from '@/presentation/components/Button';
import { PersonalizedRecommendations } from '@/presentation/components/PersonalizedRecommendations';
import { TrendingKeywords } from '@/presentation/components/TrendingKeywords';
import { createServerSupabaseClient, isSupabaseConfigured } from '@/data/datasources/supabase/server';

// 샘플 데이터 (Supabase 미설정 시 사용)
const SAMPLE_PRODUCTS = [
  { id: 'sample-1', name: '닥터브라운 젖병 세트', brand: '닥터브라운', category: 'feeding', image_url: null, reviewCount: 156, avgRating: 4.8 },
  { id: 'sample-2', name: '레고 듀플로 블록', brand: '레고', category: 'toy', image_url: null, reviewCount: 234, avgRating: 4.9 },
  { id: 'sample-3', name: '스토케 익스플로리 유모차', brand: '스토케', category: 'stroller', image_url: null, reviewCount: 89, avgRating: 4.7 },
  { id: 'sample-4', name: '팸퍼스 프리미엄 기저귀', brand: '팸퍼스', category: 'diaper', image_url: null, reviewCount: 312, avgRating: 4.6 },
  { id: 'sample-5', name: '사운드북 세이펜', brand: '세이펜', category: 'book', image_url: null, reviewCount: 178, avgRating: 4.5 },
  { id: 'sample-6', name: '코모토모 젖병', brand: '코모토모', category: 'feeding', image_url: null, reviewCount: 267, avgRating: 4.8 },
  { id: 'sample-7', name: '하베브릭스 원목블록', brand: '하베브릭스', category: 'toy', image_url: null, reviewCount: 145, avgRating: 4.7 },
  { id: 'sample-8', name: '부가부 폭스5', brand: '부가부', category: 'stroller', image_url: null, reviewCount: 92, avgRating: 4.9 },
];

const SAMPLE_BRANDS = [
  { brand: '닥터브라운', productCount: 15, reviewCount: 423, avgRating: 4.8 },
  { brand: '레고', productCount: 28, reviewCount: 567, avgRating: 4.9 },
  { brand: '스토케', productCount: 8, reviewCount: 234, avgRating: 4.7 },
  { brand: '팸퍼스', productCount: 12, reviewCount: 456, avgRating: 4.6 },
  { brand: '코모토모', productCount: 6, reviewCount: 289, avgRating: 4.8 },
  { brand: '하기스', productCount: 10, reviewCount: 378, avgRating: 4.5 },
];

const POPULAR_CATEGORIES = [
  { id: 'toy', name: '장난감', emoji: '🧸', color: 'from-pink-500 to-rose-500' },
  { id: 'book', name: '책', emoji: '📚', color: 'from-blue-500 to-indigo-500' },
  { id: 'feeding', name: '수유용품', emoji: '🍼', color: 'from-amber-500 to-orange-500' },
  { id: 'stroller', name: '유모차', emoji: '🚼', color: 'from-green-500 to-emerald-500' },
  { id: 'diaper', name: '기저귀', emoji: '👶', color: 'from-purple-500 to-violet-500' },
  { id: 'furniture', name: '가구', emoji: '🪑', color: 'from-cyan-500 to-teal-500' },
];

const AGE_GROUPS = [
  { id: 'newborn', name: '신생아', range: '0-3개월', min: 0, max: 3 },
  { id: 'infant', name: '영아', range: '4-12개월', min: 4, max: 12 },
  { id: 'toddler', name: '돌 전후', range: '12-24개월', min: 12, max: 24 },
  { id: 'preschool', name: '유아', range: '2-4세', min: 24, max: 48 },
  { id: 'kid', name: '어린이', range: '4세+', min: 48, max: 144 },
];

type ProductWithReviews = {
  id: string;
  name: string;
  brand: string;
  category: string;
  image_url: string | null;
  reviews: { rating: number }[];
};

async function getStats() {
  // Supabase 미설정 시 샘플 통계 반환
  if (!isSupabaseConfigured()) {
    return {
      productCount: 1250,
      reviewCount: 8420,
      brandCount: 156,
      ageMentionCount: 2045,
      analyzedProductCount: 50,
    };
  }

  try {
    const supabase = await createServerSupabaseClient();

    const [productsResult, reviewsResult, brandsResult, ageMentionsResult, analyzedProductsResult] =
      await Promise.all([
        supabase.from('products').select('id', { count: 'exact', head: true }),
        supabase.from('reviews').select('id', { count: 'exact', head: true }),
        supabase.from('products').select('brand'),
        supabase.from('product_age_mentions').select('id', { count: 'exact', head: true }),
        supabase.rpc('get_analyzed_product_count'),
      ]);

    const uniqueBrands = new Set((brandsResult.data || []).map((p: { brand: string }) => p.brand));
    const analyzedProductCount =
      typeof analyzedProductsResult.data === 'number' ? analyzedProductsResult.data : 0;

    return {
      productCount: productsResult.count || 0,
      reviewCount: reviewsResult.count || 0,
      brandCount: uniqueBrands.size,
      ageMentionCount: ageMentionsResult.count || 0,
      analyzedProductCount,
    };
  } catch (error) {
    console.error('[Home] Failed to fetch stats:', error);
    return {
      productCount: 1250,
      reviewCount: 8420,
      brandCount: 156,
      ageMentionCount: 2045,
      analyzedProductCount: 50,
    };
  }
}

async function getPopularProducts() {
  // Supabase 미설정 시 샘플 제품 반환
  if (!isSupabaseConfigured()) {
    return SAMPLE_PRODUCTS;
  }

  try {
    const supabase = await createServerSupabaseClient();

    const { data } = await supabase
      .from('products')
      .select(`
        id,
        name,
        brand,
        category,
        image_url,
        reviews (rating)
      `)
      .limit(100);

    if (!data || data.length === 0) return SAMPLE_PRODUCTS;

    const productsWithStats = (data as ProductWithReviews[])
      .map((product) => {
        const reviews = product.reviews || [];
        const reviewCount = reviews.length;
        const avgRating = reviewCount > 0
          ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount
          : 0;
        return { ...product, reviewCount, avgRating };
      })
      .filter((p) => p.reviewCount >= 1)
      .sort((a, b) => {
        const scoreA = a.reviewCount * a.avgRating;
        const scoreB = b.reviewCount * b.avgRating;
        return scoreB - scoreA;
      })
      .slice(0, 8);

    return productsWithStats.length > 0 ? productsWithStats : SAMPLE_PRODUCTS;
  } catch (error) {
    console.error('[Home] Failed to fetch popular products:', error);
    return SAMPLE_PRODUCTS;
  }
}

async function getTopBrands() {
  // Supabase 미설정 시 샘플 브랜드 반환
  if (!isSupabaseConfigured()) {
    return SAMPLE_BRANDS;
  }

  try {
    const supabase = await createServerSupabaseClient();

    const { data } = await supabase
      .from('products')
      .select(`
        brand,
        reviews (rating)
      `);

    if (!data || data.length === 0) return SAMPLE_BRANDS;

    const brandMap = new Map<string, { count: number; totalRating: number; reviewCount: number }>();

    for (const product of data) {
      const reviews = (product as { brand: string; reviews: { rating: number }[] }).reviews || [];
      const current = brandMap.get(product.brand) || { count: 0, totalRating: 0, reviewCount: 0 };
      current.count += 1;
      current.reviewCount += reviews.length;
      current.totalRating += reviews.reduce((sum, r) => sum + r.rating, 0);
      brandMap.set(product.brand, current);
    }

    const brands = Array.from(brandMap.entries())
      .map(([brand, stats]) => ({
        brand,
        productCount: stats.count,
        reviewCount: stats.reviewCount,
        avgRating: stats.reviewCount > 0 ? stats.totalRating / stats.reviewCount : 0,
      }))
      .filter((b) => b.reviewCount >= 2)
      .sort((a, b) => b.reviewCount - a.reviewCount)
      .slice(0, 6);

    return brands.length > 0 ? brands : SAMPLE_BRANDS;
  } catch (error) {
    console.error('[Home] Failed to fetch top brands:', error);
    return SAMPLE_BRANDS;
  }
}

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

export default async function Home() {
  const [stats, popularProducts, topBrands] = await Promise.all([
    getStats(),
    getPopularProducts(),
    getTopBrands(),
  ]);

  return (
    <div className="min-h-screen bg-gray-50 pb-24 md:pb-8">
      <Header />

      <main className="max-w-5xl mx-auto px-4 py-6">
        {/* 히어로 섹션 - Wirecutter 스타일 */}
        <section className="bg-gradient-to-br from-rose-600 via-rose-500 to-orange-500 rounded-3xl p-8 md:p-12 mb-8 text-white relative overflow-hidden">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIj48cGF0aCBkPSJNMzYgMzRjMC0yLjIxLTEuNzktNC00LTRzLTQgMS43OS00IDQgMS43OSA0IDQgNCA0LTEuNzkgNC00eiIvPjwvZz48L2c+PC9zdmc+')] opacity-30" />
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-4">
              <span className="bg-white/20 px-3 py-1 rounded-full text-sm font-medium">
                신뢰할 수 있는 리뷰
              </span>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold mb-4 leading-tight">
              엄마들의 솔직한<br />육아용품 리뷰
            </h1>
            <p className="text-white/90 text-lg mb-6 max-w-md">
              {stats.productCount.toLocaleString()}개 제품의 {stats.reviewCount.toLocaleString()}개 리뷰를 확인하세요
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/products">
                <Button className="bg-white text-rose-600 hover:bg-gray-100 px-6 py-3 text-base font-semibold">
                  제품 둘러보기
                </Button>
              </Link>
              <Link href="/login">
                <Button variant="outline" className="border-white/50 text-white hover:bg-white/10 px-6 py-3 text-base">
                  리뷰 작성하기
                </Button>
              </Link>
            </div>
          </div>
          <div className="absolute right-8 bottom-0 text-[120px] opacity-20 hidden md:block">
            👶
          </div>
        </section>

        {/* 통계 카드 */}
        <section className="grid grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-2xl p-4 text-center shadow-sm border border-gray-100">
            <p className="text-3xl font-bold text-gray-900">{stats.productCount.toLocaleString()}</p>
            <p className="text-sm text-gray-500">등록된 제품</p>
          </div>
          <div className="bg-white rounded-2xl p-4 text-center shadow-sm border border-gray-100">
            <p className="text-3xl font-bold text-rose-600">{stats.reviewCount.toLocaleString()}</p>
            <p className="text-sm text-gray-500">솔직한 리뷰</p>
          </div>
          <div className="bg-white rounded-2xl p-4 text-center shadow-sm border border-gray-100">
            <p className="text-3xl font-bold text-gray-900">{stats.brandCount}</p>
            <p className="text-sm text-gray-500">브랜드</p>
          </div>
        </section>

        {/* 연령별 가이드 배너 - 새 기능 홍보 */}
        <section className="mb-8">
          <Link href="/age-guide">
            <div className="bg-gradient-to-r from-blue-50 via-indigo-50 to-purple-50 border border-indigo-100 rounded-2xl p-6 hover:shadow-lg transition-all group">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="bg-indigo-100 text-indigo-700 text-xs font-bold px-2 py-1 rounded-full">NEW</span>
                    <span className="text-sm text-indigo-600">커뮤니티 데이터 분석</span>
                  </div>
                  <h2 className="text-xl font-bold text-gray-900 mb-1">연령별 육아용품 가이드</h2>
                  <p className="text-gray-600 text-sm">
                    <strong className="text-indigo-600">{stats.analyzedProductCount}개</strong> 제품의{' '}
                    <strong className="text-indigo-600">{stats.ageMentionCount.toLocaleString()}개</strong> 커뮤니티 언급을 분석했어요!
                  </p>
                </div>
                <div className="text-4xl group-hover:scale-110 transition-transform">
                  👶📊
                </div>
              </div>
            </div>
          </Link>
        </section>

        {/* 연령별 빠른 검색 */}
        <section className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900">연령대로 찾기</h2>
            <Link href="/age-guide" className="text-sm text-rose-600 font-medium hover:underline">
              연령별 가이드 →
            </Link>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
            {AGE_GROUPS.map((age) => (
              <Link
                key={age.id}
                href={`/products?age_min=${age.min}&age_max=${age.max}`}
                className="flex-shrink-0"
              >
                <div className="bg-white border-2 border-gray-100 rounded-2xl px-5 py-4 hover:border-rose-300 hover:shadow-md transition-all text-center min-w-[100px]">
                  <p className="font-bold text-gray-900 text-lg">{age.name}</p>
                  <p className="text-sm text-gray-500">{age.range}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* 맞춤 추천 (로그인 + 아이 등록 사용자만) */}
        <PersonalizedRecommendations />

        {/* 실시간 인기 키워드 트렌드 */}
        <section className="mb-8">
          <TrendingKeywords limit={10} showCategoryTabs={true} />
        </section>

        {/* 카테고리 - 그리드 레이아웃 */}
        <section className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900">카테고리</h2>
            <Link href="/products" className="text-sm text-rose-600 font-medium hover:underline">
              전체 보기
            </Link>
          </div>
          <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
            {POPULAR_CATEGORIES.map((category) => (
              <Link key={category.id} href={`/products?category=${category.id}`}>
                <div className="bg-white border border-gray-100 rounded-2xl p-4 hover:shadow-lg hover:border-rose-200 transition-all text-center group">
                  <div className={`w-14 h-14 mx-auto mb-2 rounded-xl bg-gradient-to-br ${category.color} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                    <span className="text-2xl">{category.emoji}</span>
                  </div>
                  <span className="text-sm font-medium text-gray-700">{category.name}</span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* 인기 제품 - 개선된 그리드 */}
        {popularProducts.length > 0 && (
          <section className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900">인기 제품</h2>
              <Link href="/products?sort=popular" className="text-sm text-rose-600 font-medium hover:underline">
                더보기
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {popularProducts.map((product, index) => (
                <Link key={product.id} href={`/products/${product.id}`}>
                  <Card hoverable className="h-full group">
                    <CardContent className="p-0">
                      <div className="relative">
                        <div className="relative w-full aspect-square bg-gray-100 rounded-t-2xl flex items-center justify-center overflow-hidden">
                          {product.image_url ? (
                            <Image
                              src={product.image_url}
                              alt={product.name}
                              fill
                              sizes="(max-width: 768px) 100vw, 25vw"
                              className="object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                          ) : (
                            <span className="text-5xl">{CATEGORY_EMOJI[product.category] || '📦'}</span>
                          )}
                        </div>
                        {index < 3 && (
                          <span className="absolute top-2 left-2 bg-rose-600 text-white text-xs font-bold px-2 py-1 rounded-full">
                            TOP {index + 1}
                          </span>
                        )}
                      </div>
                      <div className="p-4">
                        <p className="text-xs font-medium text-rose-600 mb-1">{product.brand}</p>
                        <h3 className="font-semibold text-sm text-gray-900 line-clamp-2 leading-snug mb-2 min-h-[40px]">
                          {product.name}
                        </h3>
                        <div className="flex items-center gap-1">
                          <div className="flex">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <span
                                key={star}
                                className={`text-xs ${
                                  star <= Math.round(product.avgRating)
                                    ? 'text-yellow-400'
                                    : 'text-gray-200'
                                }`}
                              >
                                ★
                              </span>
                            ))}
                          </div>
                          <span className="text-sm font-bold text-gray-900">{product.avgRating.toFixed(1)}</span>
                          <span className="text-xs text-gray-400">({product.reviewCount})</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* 인기 브랜드 - 개선된 디자인 */}
        {topBrands.length > 0 && (
          <section className="mb-8">
            <h2 className="text-xl font-bold text-gray-900 mb-4">인기 브랜드</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {topBrands.map((brand, index) => (
                <Link key={brand.brand} href={`/products?brand=${encodeURIComponent(brand.brand)}`}>
                  <Card hoverable className="h-full">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold ${
                          index === 0 ? 'bg-yellow-500' :
                          index === 1 ? 'bg-gray-400' :
                          index === 2 ? 'bg-amber-600' : 'bg-gray-300'
                        }`}>
                          {index + 1}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-gray-900 truncate">{brand.brand}</p>
                          <p className="text-xs text-gray-500">{brand.productCount}개 제품</p>
                        </div>
                        <div className="text-right">
                          <div className="flex items-center gap-1">
                            <span className="text-yellow-500">★</span>
                            <span className="font-bold text-gray-900">{brand.avgRating.toFixed(1)}</span>
                          </div>
                          <p className="text-xs text-gray-400">{brand.reviewCount} 리뷰</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* 서비스 특징 - Wirecutter 스타일 */}
        <section className="mb-8">
          <Card className="bg-gradient-to-br from-gray-900 to-gray-800 border-0">
            <CardContent className="p-8">
              <h2 className="text-xl font-bold text-white mb-6 text-center">왜 Mommy Picks인가요?</h2>
              <div className="grid grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="w-14 h-14 mx-auto mb-3 bg-rose-500/20 rounded-2xl flex items-center justify-center">
                    <span className="text-2xl">📊</span>
                  </div>
                  <p className="font-medium text-white mb-1">연령대별 평점</p>
                  <p className="text-sm text-gray-400">우리 아이에게 맞는 제품인지 확인</p>
                </div>
                <div className="text-center">
                  <div className="w-14 h-14 mx-auto mb-3 bg-blue-500/20 rounded-2xl flex items-center justify-center">
                    <span className="text-2xl">⏱️</span>
                  </div>
                  <p className="font-medium text-white mb-1">실제 사용 기간</p>
                  <p className="text-sm text-gray-400">얼마나 오래 쓸 수 있는지 참고</p>
                </div>
                <div className="text-center">
                  <div className="w-14 h-14 mx-auto mb-3 bg-green-500/20 rounded-2xl flex items-center justify-center">
                    <span className="text-2xl">💬</span>
                  </div>
                  <p className="font-medium text-white mb-1">솔직한 후기</p>
                  <p className="text-sm text-gray-400">실제 사용자의 생생한 경험담</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* CTA - 개선된 디자인 */}
        <section className="bg-gradient-to-r from-rose-50 to-orange-50 rounded-2xl p-8 text-center">
          <h2 className="text-xl font-bold text-gray-900 mb-2">사용해본 육아용품이 있으신가요?</h2>
          <p className="text-gray-600 mb-4">다른 부모님들에게 도움이 되는 리뷰를 남겨주세요</p>
          <Link href="/login">
            <Button className="px-8 py-3 text-base">리뷰 작성하기</Button>
          </Link>
        </section>
      </main>
    </div>
  );
}
