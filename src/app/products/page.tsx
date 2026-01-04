import Link from 'next/link';
import { Header } from '@/presentation/components/Header';

const CATEGORIES = [
  { id: 'toy', name: '장난감', emoji: '🧸' },
  { id: 'book', name: '책', emoji: '📚' },
  { id: 'feeding', name: '수유용품', emoji: '🍼' },
  { id: 'diaper', name: '기저귀', emoji: '👶' },
  { id: 'clothing', name: '의류', emoji: '👕' },
  { id: 'stroller', name: '유모차', emoji: '🚼' },
  { id: 'furniture', name: '가구', emoji: '🪑' },
  { id: 'etc', name: '기타', emoji: '📦' },
];

export default function ProductsPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="max-w-6xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">제품 목록</h1>

        <section className="mb-8">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">카테고리</h2>
          <div className="grid grid-cols-4 md:grid-cols-8 gap-3">
            {CATEGORIES.map((category) => (
              <Link
                key={category.id}
                href={`/products?category=${category.id}`}
                className="flex flex-col items-center p-3 bg-white rounded-lg shadow-sm hover:shadow-md transition"
              >
                <span className="text-2xl mb-1">{category.emoji}</span>
                <span className="text-xs text-gray-600">{category.name}</span>
              </Link>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-gray-700 mb-4">최근 등록된 제품</h2>
          <div className="bg-white rounded-lg shadow-sm p-8 text-center text-gray-500">
            아직 등록된 제품이 없습니다.
            <br />
            <span className="text-sm">관리자가 제품을 등록하면 여기에 표시됩니다.</span>
          </div>
        </section>
      </main>
    </div>
  );
}
