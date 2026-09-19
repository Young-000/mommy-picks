import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { Header } from '@/presentation/components/Header';
import { Card, CardContent } from '@/presentation/components/Card';
import { Button } from '@/presentation/components/Button';
import { PriceComparison } from '@/presentation/components/PriceComparison';
import { PriceHistoryChart } from '@/presentation/components/PriceHistoryChart';
import { BookmarkButton } from '@/presentation/components/BookmarkButton';
import { SafetyCertBadge, SafetyCertSummary } from '@/presentation/components/SafetyCertBadge';
import { AgeDistributionChart } from '@/presentation/components/AgeDistributionChart';
import ShareButton from '@/presentation/components/ShareButton';
import { createServerSupabaseClient } from '@/data/datasources/supabase/server';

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

const CATEGORY_NAME: Record<string, string> = {
  toy: '장난감',
  book: '책',
  feeding: '수유용품',
  diaper: '기저귀',
  clothing: '의류',
  stroller: '유모차',
  furniture: '가구',
  etc: '기타',
};

type ReviewRow = {
  id: string;
  rating: number;
  comment: string | null;
  pros: string | null;
  cons: string | null;
  start_age_month: number;
  end_age_month: number;
  created_at: string;
  users: { nickname: string }[] | null;
};

type Review = {
  id: string;
  rating: number;
  comment: string | null;
  pros: string | null;
  cons: string | null;
  start_age_month: number;
  end_age_month: number;
  created_at: string;
  nickname: string | null;
};

type Product = {
  id: string;
  name: string;
  brand: string;
  category: string;
  image_url: string | null;
  recommended_age_start: number | null;
  recommended_age_end: number | null;
  // 확장 필드
  lowest_price: number | null;
  highest_price: number | null;
  price_updated_at: string | null;
  safety_cert_number: string | null;
  safety_cert_type: string | null;
  manufacturer: string | null;
  origin_country: string | null;
};

async function getProduct(id: string) {
  const supabase = await createServerSupabaseClient();

  const { data: product, error } = await supabase
    .from('products')
    .select('*')
    .eq('id', id)
    .single();

  if (error || !product) {
    return null;
  }

  return product as Product;
}

async function getReviews(productId: string): Promise<Review[]> {
  const supabase = await createServerSupabaseClient();

  const { data: reviews, error } = await supabase
    .from('reviews')
    .select(`
      id,
      rating,
      comment,
      pros,
      cons,
      start_age_month,
      end_age_month,
      created_at,
      users (nickname)
    `)
    .eq('product_id', productId)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching reviews:', error);
    return [];
  }

  return (reviews || []).map((row: unknown) => {
    const reviewRow = row as ReviewRow;
    return {
      id: reviewRow.id,
      rating: reviewRow.rating,
      comment: reviewRow.comment,
      pros: reviewRow.pros,
      cons: reviewRow.cons,
      start_age_month: reviewRow.start_age_month,
      end_age_month: reviewRow.end_age_month,
      created_at: reviewRow.created_at,
      nickname: reviewRow.users?.[0]?.nickname ?? null,
    };
  });
}

function calculateStats(reviews: Review[]) {
  if (reviews.length === 0) {
    return {
      avgRating: 0,
      reviewCount: 0,
      avgStartAge: null,
      avgUsagePeriod: null,
      ratingDistribution: [0, 0, 0, 0, 0],
      ageRatings: [],
    };
  }

  const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
  const avgStartAge = reviews.reduce((sum, r) => sum + r.start_age_month, 0) / reviews.length;
  const avgUsagePeriod = reviews.reduce((sum, r) => sum + (r.end_age_month - r.start_age_month), 0) / reviews.length;

  const ratingDistribution = [5, 4, 3, 2, 1].map(
    (star) => reviews.filter((r) => r.rating === star).length
  );

  const ageGroups = [
    { range: '0-3개월', min: 0, max: 3 },
    { range: '3-6개월', min: 3, max: 6 },
    { range: '6-12개월', min: 6, max: 12 },
    { range: '12개월+', min: 12, max: 999 },
  ];

  const ageRatings = ageGroups.map((group) => {
    const groupReviews = reviews.filter(
      (r) => r.start_age_month >= group.min && r.start_age_month < group.max
    );
    const count = groupReviews.length;
    const rating = count > 0
      ? groupReviews.reduce((sum, r) => sum + r.rating, 0) / count
      : 0;
    return { ...group, rating, count };
  }).filter((g) => g.count > 0);

  return {
    avgRating: Math.round(avgRating * 10) / 10,
    reviewCount: reviews.length,
    avgStartAge: Math.round(avgStartAge * 10) / 10,
    avgUsagePeriod: Math.round(avgUsagePeriod * 10) / 10,
    ratingDistribution,
    ageRatings,
  };
}

function formatDate(dateString: string) {
  const date = new Date(dateString);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (days === 0) return '오늘';
  if (days === 1) return '어제';
  if (days < 7) return `${days}일 전`;
  if (days < 30) return `${Math.floor(days / 7)}주 전`;
  if (days < 365) return `${Math.floor(days / 30)}개월 전`;
  return `${Math.floor(days / 365)}년 전`;
}

function maskNickname(nickname: string) {
  if (nickname.length <= 2) return nickname + '**';
  return nickname.slice(0, 2) + '**';
}

type PageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const product = await getProduct(id);

  if (!product) {
    return {
      title: '제품을 찾을 수 없습니다',
    };
  }

  const categoryName = CATEGORY_NAME[product.category] || product.category;

  return {
    title: `${product.name} - ${product.brand}`,
    description: `${product.brand} ${product.name} 리뷰 및 사용 후기. ${categoryName} 카테고리에서 엄마들이 직접 선택한 제품입니다.`,
    openGraph: {
      title: `${product.name} - ${product.brand} | Mommy Picks`,
      description: `${product.brand} ${product.name} 리뷰 및 사용 후기. 엄마들이 직접 선택한 육아용품.`,
      images: product.image_url ? [product.image_url] : undefined,
    },
  };
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { id } = await params;
  const product = await getProduct(id);

  if (!product) {
    notFound();
  }

  const reviews = await getReviews(id);
  const stats = calculateStats(reviews);
  const maxDistribution = Math.max(...stats.ratingDistribution, 1);

  return (
    <div className="min-h-screen bg-gray-50 pb-24 md:pb-8">
      <Header />

      <main className="max-w-5xl mx-auto px-4 py-6">
        {/* 브레드크럼 네비게이션 - Wirecutter 스타일 */}
        <nav className="flex items-center gap-2 text-sm mb-6">
          <Link href="/products" className="text-gray-500 hover:text-gray-700">
            제품
          </Link>
          <span className="text-gray-300">/</span>
          <Link
            href={`/products?category=${product.category}`}
            className="text-gray-500 hover:text-gray-700"
          >
            {CATEGORY_NAME[product.category] || product.category}
          </Link>
          <span className="text-gray-300">/</span>
          <span className="text-gray-900 font-medium truncate max-w-[200px]">{product.name}</span>
        </nav>

        {/* 제품 기본 정보 - 더 크고 명확하게 */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 mb-6 overflow-hidden">
          <div className="md:flex">
            {/* 제품 이미지 - 더 크게 */}
            <div className="relative md:w-80 h-64 md:h-80 bg-gray-100 flex-shrink-0 flex items-center justify-center overflow-hidden">
              {product.image_url ? (
                <Image
                  src={product.image_url}
                  alt={product.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 320px"
                  className="object-cover"
                />
              ) : (
                <span className="text-8xl">{CATEGORY_EMOJI[product.category] || '📦'}</span>
              )}
            </div>

            {/* 제품 정보 */}
            <div className="flex-1 p-6 md:p-8">
              <div className="flex items-center gap-2 mb-3 flex-wrap">
                <Link
                  href={`/products?brand=${encodeURIComponent(product.brand)}`}
                  className="text-sm font-medium text-rose-600 bg-rose-50 px-3 py-1 rounded-full hover:bg-rose-100 transition"
                >
                  {product.brand}
                </Link>
                <span className="text-sm text-gray-400">
                  {CATEGORY_NAME[product.category] || product.category}
                </span>
                {/* 안전 인증 배지 */}
                <SafetyCertBadge
                  certNumber={product.safety_cert_number}
                  certType={product.safety_cert_type}
                  size="sm"
                />
              </div>

              <div className="flex items-start justify-between gap-4 mb-4">
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900 leading-tight">
                  {product.name}
                </h1>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <ShareButton
                    title={`${product.brand} ${product.name}`}
                    description={`${CATEGORY_NAME[product.category] || product.category} | 평점 ${stats.avgRating}점 (${stats.reviewCount}개 리뷰)`}
                    imageUrl={product.image_url || undefined}
                    productId={product.id}
                  />
                  <Link href={`/products/compare?ids=${product.id}`} title="제품 비교하기">
                    <Button variant="outline" className="px-3">
                      <span className="text-lg">⚖️</span>
                    </Button>
                  </Link>
                  <BookmarkButton productId={product.id} />
                </div>
              </div>

              {/* 별점 표시 - 크게 */}
              <div className="flex items-center gap-4 mb-6">
                <div className="flex items-center gap-2">
                  <div className="flex">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <span
                        key={star}
                        className={`text-2xl ${
                          star <= Math.round(stats.avgRating)
                            ? 'text-yellow-400'
                            : 'text-gray-200'
                        }`}
                      >
                        ★
                      </span>
                    ))}
                  </div>
                  <span className="text-3xl font-bold text-gray-900">{stats.avgRating.toFixed(1)}</span>
                </div>
                <span className="text-gray-500">리뷰 {stats.reviewCount}개</span>
              </div>

              {/* 핵심 통계 - 인라인 */}
              {stats.reviewCount > 0 && (
                <div className="flex gap-4">
                  <div className="flex items-center gap-2">
                    <div className="w-10 h-10 bg-rose-100 rounded-full flex items-center justify-center">
                      <span className="text-lg">👶</span>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">평균 시작</p>
                      <p className="font-bold text-gray-900">{stats.avgStartAge}개월</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                      <span className="text-lg">⏱️</span>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">평균 사용</p>
                      <p className="font-bold text-gray-900">{stats.avgUsagePeriod}개월</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 2단 레이아웃 */}
        <div className="md:flex gap-6">
          {/* 왼쪽: 리뷰 통계 */}
          <div className="md:w-80 flex-shrink-0 space-y-4 mb-6 md:mb-0">
            {/* 별점 분포 - 개선된 디자인 */}
            {stats.reviewCount > 0 && (
              <Card>
                <CardContent className="p-5">
                  <h3 className="text-base font-bold text-gray-900 mb-4">별점 분포</h3>
                  <div className="space-y-3">
                    {[5, 4, 3, 2, 1].map((star, index) => {
                      const count = stats.ratingDistribution[index];
                      const percentage = (count / stats.reviewCount) * 100;
                      return (
                        <div key={star} className="flex items-center gap-3">
                          <div className="flex items-center gap-1 w-12">
                            <span className="text-yellow-400">★</span>
                            <span className="text-sm font-medium text-gray-700">{star}</span>
                          </div>
                          <div className="flex-1 h-3 bg-gray-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-yellow-400 to-yellow-500 rounded-full transition-all duration-500"
                              style={{ width: `${(count / maxDistribution) * 100}%` }}
                            />
                          </div>
                          <span className="text-sm text-gray-500 w-10 text-right">
                            {percentage.toFixed(0)}%
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* 연령대별 만족도 - 개선된 디자인 */}
            {stats.ageRatings.length > 1 && (
              <Card>
                <CardContent className="p-5">
                  <h3 className="text-base font-bold text-gray-900 mb-4">연령대별 만족도</h3>
                  <div className="space-y-3">
                    {stats.ageRatings.map((item) => (
                      <div key={item.range} className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">{item.range}</span>
                        <div className="flex items-center gap-2">
                          <div className="flex">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <span
                                key={star}
                                className={`text-xs ${
                                  star <= Math.round(item.rating)
                                    ? 'text-yellow-400'
                                    : 'text-gray-200'
                                }`}
                              >
                                ★
                              </span>
                            ))}
                          </div>
                          <span className="text-sm font-bold text-gray-900 w-8">
                            {item.rating.toFixed(1)}
                          </span>
                          <span className="text-xs text-gray-400">({item.count})</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* 커뮤니티 연령 분석 - 신규 */}
            <AgeDistributionChart productId={product.id} productName={product.name} />

            {/* 안전 인증 정보 */}
            <SafetyCertSummary
              certNumber={product.safety_cert_number}
              certType={product.safety_cert_type}
              manufacturer={product.manufacturer}
              originCountry={product.origin_country}
            />

            {/* 가격 비교 */}
            <PriceComparison productId={product.id} />

            {/* 가격 히스토리 */}
            <PriceHistoryChart productId={product.id} />

            {/* 리뷰 작성 CTA */}
            <Card className="bg-gradient-to-br from-rose-500 to-orange-500 border-0">
              <CardContent className="p-5 text-center">
                <p className="text-white font-medium mb-3">이 제품을 사용해보셨나요?</p>
                <Link href={`/products/${product.id}/review`}>
                  <Button
                    variant="outline"
                    className="bg-white text-rose-600 border-0 hover:bg-rose-50"
                  >
                    리뷰 작성하기
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>

          {/* 오른쪽: 리뷰 목록 */}
          <div className="flex-1">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-gray-900">
                리뷰 <span className="text-rose-600">{stats.reviewCount}</span>개
              </h2>
            </div>

            {reviews.length === 0 ? (
              <Card>
                <CardContent className="text-center py-16">
                  <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                    <span className="text-3xl">💬</span>
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 mb-2">아직 리뷰가 없어요</h3>
                  <p className="text-gray-500 mb-4">첫 번째 리뷰를 작성해 주세요!</p>
                  <Link href={`/products/${product.id}/review`}>
                    <Button>리뷰 작성하기</Button>
                  </Link>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {reviews.map((review) => (
                  <Card key={review.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-5">
                      {/* 리뷰 헤더 */}
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-rose-100 to-orange-100 rounded-full flex items-center justify-center">
                            <span className="text-lg">👤</span>
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">
                              {review.nickname ? maskNickname(review.nickname) : '익명'}
                            </p>
                            <div className="flex items-center gap-2 text-xs text-gray-500">
                              <span>{review.start_age_month}~{review.end_age_month}개월 사용</span>
                              <span>·</span>
                              <span>{formatDate(review.created_at)}</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <span
                              key={star}
                              className={`text-lg ${
                                star <= review.rating ? 'text-yellow-400' : 'text-gray-200'
                              }`}
                            >
                              ★
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* 장점/단점 */}
                      {(review.pros || review.cons) && (
                        <div className="mt-3 pl-13 grid grid-cols-1 md:grid-cols-2 gap-3">
                          {review.pros && (
                            <div className="bg-green-50 rounded-lg p-3">
                              <p className="text-xs font-semibold text-green-700 mb-1 flex items-center gap-1">
                                <span>👍</span> 좋은 점
                              </p>
                              <p className="text-sm text-green-800">{review.pros}</p>
                            </div>
                          )}
                          {review.cons && (
                            <div className="bg-red-50 rounded-lg p-3">
                              <p className="text-xs font-semibold text-red-700 mb-1 flex items-center gap-1">
                                <span>👎</span> 아쉬운 점
                              </p>
                              <p className="text-sm text-red-800">{review.cons}</p>
                            </div>
                          )}
                        </div>
                      )}

                      {/* 리뷰 내용 */}
                      {review.comment && (
                        <p className="text-gray-700 leading-relaxed pl-13 mt-3">{review.comment}</p>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
