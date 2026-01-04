import Link from 'next/link';
import { Header } from '@/presentation/components/Header';
import { Card, CardContent } from '@/presentation/components/Card';
import { Button } from '@/presentation/components/Button';

const POPULAR_CATEGORIES = [
  { id: 'toy', name: '장난감', emoji: '🧸', description: '발달에 도움되는 장난감' },
  { id: 'book', name: '책', emoji: '📚', description: '연령별 추천 도서' },
  { id: 'feeding', name: '수유용품', emoji: '🍼', description: '젖병, 분유, 이유식' },
  { id: 'stroller', name: '유모차', emoji: '🚼', description: '외출 필수템' },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50 pb-20 md:pb-0">
      <Header />

      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* 히어로 섹션 */}
        <section className="bg-gradient-to-br from-rose-50 to-orange-50 rounded-3xl p-8 md:p-12 mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4 leading-tight">
            엄마들이 직접 써보고<br />
            추천하는 육아용품
          </h1>
          <p className="text-lg text-gray-600 mb-8 leading-relaxed">
            아이 월령에 맞는 제품을 찾고,<br className="md:hidden" />
            실제 사용 후기를 확인하세요.
          </p>
          <Link href="/products">
            <Button size="lg">
              제품 둘러보기
            </Button>
          </Link>
        </section>

        {/* 인기 카테고리 */}
        <section className="mb-10">
          <h2 className="text-xl font-bold text-gray-900 mb-5">인기 카테고리</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {POPULAR_CATEGORIES.map((category) => (
              <Link key={category.id} href={`/products?category=${category.id}`}>
                <Card hoverable className="h-full">
                  <CardContent className="text-center py-6">
                    <span className="text-4xl mb-3 block">{category.emoji}</span>
                    <h3 className="font-semibold text-lg text-gray-900 mb-1">
                      {category.name}
                    </h3>
                    <p className="text-sm text-gray-500">{category.description}</p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </section>

        {/* 서비스 특징 */}
        <section className="mb-10">
          <h2 className="text-xl font-bold text-gray-900 mb-5">왜 Mommy Picks인가요?</h2>
          <div className="space-y-4">
            <Card>
              <CardContent className="flex items-start gap-4">
                <span className="text-3xl">📊</span>
                <div>
                  <h3 className="font-semibold text-lg text-gray-900 mb-1">
                    연령대별 평점
                  </h3>
                  <p className="text-gray-600">
                    같은 제품도 아이 월령에 따라 만족도가 달라요.<br />
                    우리 아이에게 맞는 시기인지 확인하세요.
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="flex items-start gap-4">
                <span className="text-3xl">⏱️</span>
                <div>
                  <h3 className="font-semibold text-lg text-gray-900 mb-1">
                    실제 사용 기간
                  </h3>
                  <p className="text-gray-600">
                    얼마나 오래 쓸 수 있는지 미리 알 수 있어요.<br />
                    가성비 좋은 제품을 찾아보세요.
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="flex items-start gap-4">
                <span className="text-3xl">💬</span>
                <div>
                  <h3 className="font-semibold text-lg text-gray-900 mb-1">
                    솔직한 후기
                  </h3>
                  <p className="text-gray-600">
                    광고 없는 실제 사용자들의 진짜 후기.<br />
                    장단점을 꼼꼼히 확인하세요.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* CTA */}
        <section className="text-center py-8">
          <p className="text-gray-600 mb-4">
            사용해본 육아용품이 있으신가요?
          </p>
          <Link href="/login">
            <Button variant="outline" size="lg">
              리뷰 남기러 가기
            </Button>
          </Link>
        </section>
      </main>
    </div>
  );
}
