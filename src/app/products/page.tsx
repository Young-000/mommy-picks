import Link from 'next/link';
import { Header } from '@/presentation/components/Header';
import { Card, CardContent } from '@/presentation/components/Card';
import { Rating } from '@/presentation/components/Rating';

const CATEGORIES = [
  { id: 'all', name: '전체', emoji: '📋' },
  { id: 'toy', name: '장난감', emoji: '🧸' },
  { id: 'book', name: '책', emoji: '📚' },
  { id: 'feeding', name: '수유용품', emoji: '🍼' },
  { id: 'diaper', name: '기저귀', emoji: '👶' },
  { id: 'clothing', name: '의류', emoji: '👕' },
  { id: 'stroller', name: '유모차', emoji: '🚼' },
  { id: 'furniture', name: '가구', emoji: '🪑' },
  { id: 'etc', name: '기타', emoji: '📦' },
];

// 임시 더미 데이터 (추후 Supabase에서 가져옴)
const SAMPLE_PRODUCTS = [
  {
    id: '1',
    name: '피셔프라이스 점퍼루',
    brand: 'Fisher-Price',
    category: 'toy',
    rating: 4.5,
    reviewCount: 128,
    bestAge: '5-9개월',
    avgUsage: '4.2개월',
  },
  {
    id: '2',
    name: '닥터브라운 젖병 세트',
    brand: "Dr. Brown's",
    category: 'feeding',
    rating: 4.8,
    reviewCount: 256,
    bestAge: '0-6개월',
    avgUsage: '6개월',
  },
  {
    id: '3',
    name: '부가부 폭스 5',
    brand: 'Bugaboo',
    category: 'stroller',
    rating: 4.6,
    reviewCount: 89,
    bestAge: '0-36개월',
    avgUsage: '24개월',
  },
];

export default function ProductsPage() {
  return (
    <div className="min-h-screen bg-gray-50 pb-20 md:pb-0">
      <Header />

      <main className="max-w-4xl mx-auto px-4 py-6">
        {/* 페이지 제목 */}
        <h1 className="text-2xl font-bold text-gray-900 mb-6">제품 목록</h1>

        {/* 카테고리 필터 */}
        <section className="mb-6 -mx-4 px-4">
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
            {CATEGORIES.map((category) => (
              <Link
                key={category.id}
                href={`/products${category.id === 'all' ? '' : `?category=${category.id}`}`}
                className="flex-shrink-0 px-4 py-2 bg-white border border-gray-200 rounded-full text-sm font-medium text-gray-700 hover:border-rose-300 hover:text-rose-600 transition whitespace-nowrap"
              >
                <span className="mr-1">{category.emoji}</span>
                {category.name}
              </Link>
            ))}
          </div>
        </section>

        {/* 정렬 옵션 */}
        <section className="mb-4 flex items-center justify-between">
          <p className="text-gray-600">
            총 <span className="font-semibold text-gray-900">{SAMPLE_PRODUCTS.length}</span>개 제품
          </p>
          <select className="px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white">
            <option value="popular">인기순</option>
            <option value="rating">평점순</option>
            <option value="reviews">리뷰 많은순</option>
            <option value="newest">최신순</option>
          </select>
        </section>

        {/* 제품 목록 */}
        <section className="space-y-4">
          {SAMPLE_PRODUCTS.map((product) => (
            <Link key={product.id} href={`/products/${product.id}`}>
              <Card hoverable className="mb-4">
                <CardContent className="flex gap-4">
                  {/* 제품 이미지 (플레이스홀더) */}
                  <div className="w-24 h-24 bg-gray-100 rounded-xl flex-shrink-0 flex items-center justify-center">
                    <span className="text-4xl">
                      {CATEGORIES.find((c) => c.id === product.category)?.emoji || '📦'}
                    </span>
                  </div>

                  {/* 제품 정보 */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-500 mb-1">{product.brand}</p>
                    <h3 className="font-semibold text-lg text-gray-900 mb-2 truncate">
                      {product.name}
                    </h3>

                    <div className="flex items-center gap-2 mb-2">
                      <Rating value={product.rating} readonly size="sm" />
                      <span className="text-sm text-gray-500">
                        ({product.reviewCount}개 리뷰)
                      </span>
                    </div>

                    <div className="flex gap-3 text-sm">
                      <span className="text-rose-600 font-medium">
                        추천 {product.bestAge}
                      </span>
                      <span className="text-gray-500">
                        평균 {product.avgUsage} 사용
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </section>

        {/* 빈 상태 (제품이 없을 때) */}
        {SAMPLE_PRODUCTS.length === 0 && (
          <Card>
            <CardContent className="text-center py-12">
              <span className="text-5xl mb-4 block">📦</span>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                아직 등록된 제품이 없습니다
              </h3>
              <p className="text-gray-500">
                곧 다양한 육아용품이 등록될 예정이에요!
              </p>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
