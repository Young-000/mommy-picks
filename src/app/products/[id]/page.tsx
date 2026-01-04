import Link from 'next/link';
import { Header } from '@/presentation/components/Header';
import { Card, CardContent } from '@/presentation/components/Card';
import { Button } from '@/presentation/components/Button';
import { Rating } from '@/presentation/components/Rating';

// 임시 더미 데이터
const SAMPLE_PRODUCT = {
  id: '1',
  name: '피셔프라이스 점퍼루',
  brand: 'Fisher-Price',
  category: 'toy',
  rating: 4.5,
  reviewCount: 128,
  description: '아기가 뛰면서 놀 수 있는 점프 장난감입니다. 다양한 장난감과 음악이 포함되어 있어요.',
  stats: {
    bestAge: '5-9개월',
    avgUsage: '4.2개월',
    avgStartAge: 5.3,
  },
  ageRatings: [
    { range: '0-3개월', rating: 2.5, count: 8 },
    { range: '3-6개월', rating: 3.8, count: 32 },
    { range: '6-9개월', rating: 4.8, count: 56 },
    { range: '9-12개월', rating: 4.2, count: 28 },
    { range: '12개월+', rating: 3.0, count: 4 },
  ],
};

const SAMPLE_REVIEWS = [
  {
    id: '1',
    userName: '행복**',
    childAge: '7개월',
    usagePeriod: '5개월',
    rating: 5,
    comment: '6개월부터 사용했는데 아이가 정말 좋아해요! 다리 근육 발달에도 좋은 것 같아요.',
    createdAt: '2024.01.15',
  },
  {
    id: '2',
    userName: '사랑**',
    childAge: '5개월',
    usagePeriod: '3개월',
    rating: 4,
    comment: '처음엔 발이 안 닿아서 수건 깔아줬어요. 6개월 넘으니까 완전 잘 놀아요.',
    createdAt: '2024.01.10',
  },
];

export default function ProductDetailPage() {
  return (
    <div className="min-h-screen bg-gray-50 pb-20 md:pb-0">
      <Header />

      <main className="max-w-4xl mx-auto px-4 py-6">
        {/* 뒤로가기 */}
        <Link href="/products" className="inline-flex items-center text-gray-600 mb-4 hover:text-gray-900">
          ← 목록으로
        </Link>

        {/* 제품 기본 정보 */}
        <Card className="mb-6">
          <CardContent>
            <div className="flex gap-4 mb-4">
              <div className="w-28 h-28 bg-gray-100 rounded-xl flex-shrink-0 flex items-center justify-center">
                <span className="text-5xl">🧸</span>
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-1">{SAMPLE_PRODUCT.brand}</p>
                <h1 className="text-xl font-bold text-gray-900 mb-2">
                  {SAMPLE_PRODUCT.name}
                </h1>
                <div className="flex items-center gap-2">
                  <Rating value={SAMPLE_PRODUCT.rating} readonly size="sm" showValue />
                  <span className="text-sm text-gray-500">
                    ({SAMPLE_PRODUCT.reviewCount}개 리뷰)
                  </span>
                </div>
              </div>
            </div>
            <p className="text-gray-600">{SAMPLE_PRODUCT.description}</p>
          </CardContent>
        </Card>

        {/* 핵심 통계 */}
        <Card className="mb-6">
          <CardContent>
            <h2 className="text-lg font-bold text-gray-900 mb-4">핵심 정보</h2>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div className="bg-rose-50 rounded-xl p-4">
                <p className="text-sm text-gray-600 mb-1">추천 시작 월령</p>
                <p className="text-xl font-bold text-rose-600">
                  {SAMPLE_PRODUCT.stats.avgStartAge}개월
                </p>
              </div>
              <div className="bg-orange-50 rounded-xl p-4">
                <p className="text-sm text-gray-600 mb-1">최적 사용 시기</p>
                <p className="text-xl font-bold text-orange-600">
                  {SAMPLE_PRODUCT.stats.bestAge}
                </p>
              </div>
              <div className="bg-blue-50 rounded-xl p-4">
                <p className="text-sm text-gray-600 mb-1">평균 사용 기간</p>
                <p className="text-xl font-bold text-blue-600">
                  {SAMPLE_PRODUCT.stats.avgUsage}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 연령대별 평점 */}
        <Card className="mb-6">
          <CardContent>
            <h2 className="text-lg font-bold text-gray-900 mb-4">연령대별 만족도</h2>
            <div className="space-y-3">
              {SAMPLE_PRODUCT.ageRatings.map((item) => (
                <div key={item.range} className="flex items-center gap-3">
                  <span className="w-20 text-sm text-gray-600">{item.range}</span>
                  <div className="flex-1 bg-gray-100 rounded-full h-3 overflow-hidden">
                    <div
                      className="h-full bg-rose-500 rounded-full"
                      style={{ width: `${(item.rating / 5) * 100}%` }}
                    />
                  </div>
                  <span className="w-16 text-sm font-medium text-gray-700">
                    ★ {item.rating.toFixed(1)} ({item.count})
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* 리뷰 작성 CTA */}
        <Card className="mb-6 bg-gradient-to-r from-rose-50 to-orange-50 border-rose-200">
          <CardContent className="text-center">
            <p className="text-gray-700 mb-3">이 제품을 사용해보셨나요?</p>
            <Link href="/login">
              <Button>리뷰 작성하기</Button>
            </Link>
          </CardContent>
        </Card>

        {/* 리뷰 목록 */}
        <section>
          <h2 className="text-lg font-bold text-gray-900 mb-4">
            리뷰 ({SAMPLE_PRODUCT.reviewCount})
          </h2>
          <div className="space-y-4">
            {SAMPLE_REVIEWS.map((review) => (
              <Card key={review.id}>
                <CardContent>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-gray-900">{review.userName}</span>
                      <span className="text-sm text-gray-500">
                        · 아이 {review.childAge} · {review.usagePeriod} 사용
                      </span>
                    </div>
                    <Rating value={review.rating} readonly size="sm" />
                  </div>
                  <p className="text-gray-700 leading-relaxed">{review.comment}</p>
                  <p className="text-sm text-gray-400 mt-3">{review.createdAt}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* 더보기 버튼 */}
          <div className="text-center mt-6">
            <Button variant="outline" fullWidth>
              리뷰 더보기
            </Button>
          </div>
        </section>
      </main>
    </div>
  );
}
