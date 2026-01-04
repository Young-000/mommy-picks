import Link from 'next/link';
import { Header } from '@/presentation/components/Header';

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="max-w-6xl mx-auto px-4 py-12">
        <section className="text-center py-16">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            엄마들의 진짜 리뷰
          </h1>
          <p className="text-lg text-gray-600 mb-8">
            연령대별 육아용품 리뷰를 한눈에 확인하세요
          </p>
          <Link
            href="/products"
            className="inline-block bg-pink-600 text-white px-8 py-3 rounded-lg font-medium hover:bg-pink-700 transition"
          >
            제품 둘러보기
          </Link>
        </section>

        <section className="grid md:grid-cols-3 gap-8 py-12">
          <div className="bg-white p-6 rounded-xl shadow-sm">
            <div className="text-3xl mb-4">👶</div>
            <h3 className="font-semibold text-lg mb-2">연령대별 추천</h3>
            <p className="text-gray-600 text-sm">
              아이 월령에 맞는 제품을 쉽게 찾아보세요
            </p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm">
            <div className="text-3xl mb-4">⭐</div>
            <h3 className="font-semibold text-lg mb-2">실사용 후기</h3>
            <p className="text-gray-600 text-sm">
              실제 사용 기간과 함께하는 솔직한 리뷰
            </p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm">
            <div className="text-3xl mb-4">📊</div>
            <h3 className="font-semibold text-lg mb-2">통계 기반 추천</h3>
            <p className="text-gray-600 text-sm">
              최적 사용 연령, 평균 사용 기간 등 데이터 제공
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
