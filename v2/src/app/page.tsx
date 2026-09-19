import Link from 'next/link';
import { POPULAR_CHARACTERS, AGE_GROUPS } from '@/lib/supabase';

// 카테고리 데이터
const CATEGORIES = [
  { id: 'toy', name: '장난감', emoji: '🧸', color: 'from-pink-400 to-rose-500', count: 2340 },
  { id: 'book', name: '책/교구', emoji: '📚', color: 'from-blue-400 to-indigo-500', count: 856 },
  { id: 'feeding', name: '수유용품', emoji: '🍼', color: 'from-amber-400 to-orange-500', count: 432 },
  { id: 'diaper', name: '기저귀', emoji: '👶', color: 'from-purple-400 to-violet-500', count: 287 },
  { id: 'stroller', name: '유모차', emoji: '🚼', color: 'from-green-400 to-emerald-500', count: 156 },
  { id: 'furniture', name: '가구', emoji: '🪑', color: 'from-cyan-400 to-teal-500', count: 198 },
];

// 인기 검색어
const TRENDING_SEARCHES = [
  '뽀로로 피아노', '핑크퐁 사운드북', '레고 듀플로', '타요 버스',
  '아기상어 인형', '콩순이 병원놀이', '헬로카봇 변신'
];

export default function Home() {
  return (
    <div className="pb-12">
      {/* 히어로 섹션 */}
      <section className="bg-gradient-to-br from-pink-50 via-white to-blue-50 py-16 md:py-24">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            육아용품, 쉽게 찾자!
          </h1>
          <p className="text-lg md:text-xl text-gray-600 mb-8">
            캐릭터별, 연령별로 깔끔하게 정리된<br className="md:hidden" />
            육아용품 검색 서비스
          </p>

          {/* 인기 검색어 */}
          <div className="flex flex-wrap justify-center gap-2 max-w-2xl mx-auto">
            {TRENDING_SEARCHES.map((term) => (
              <Link
                key={term}
                href={`/search?q=${encodeURIComponent(term)}`}
                className="px-4 py-2 bg-white hover:bg-pink-50 text-gray-700 hover:text-pink-600 rounded-full text-sm shadow-sm border border-gray-100 hover:border-pink-200 transition-all"
              >
                {term}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 인기 캐릭터 섹션 */}
      <section className="max-w-7xl mx-auto px-4 py-12">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">
            🎭 인기 캐릭터
          </h2>
          <Link href="/characters" className="text-sm text-pink-500 hover:text-pink-600">
            전체보기 →
          </Link>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3">
          {POPULAR_CHARACTERS.slice(0, 16).map((char, index) => (
            <Link
              key={char.name_en}
              href={`/character/${char.name_en}`}
              className="group flex flex-col items-center p-4 bg-white rounded-2xl border border-gray-100 hover:border-pink-200 hover:shadow-lg transition-all"
            >
              <div className="w-12 h-12 md:w-16 md:h-16 bg-gradient-to-br from-pink-100 to-purple-100 rounded-full flex items-center justify-center text-2xl md:text-3xl mb-2 group-hover:scale-110 transition-transform">
                {['🐧', '🦈', '🚌', '🤖', '🦸', '👧', '🚗', '🐛', '🍞', '👻', '⚡', '✈️', '🎀', '🌈', '🎪', '🎨'][index % 16]}
              </div>
              <span className="text-sm font-medium text-gray-700 group-hover:text-pink-600 text-center">
                {char.name}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 연령별 섹션 */}
      <section className="bg-gray-50 py-12">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            👶 연령별 추천
          </h2>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {AGE_GROUPS.map((age) => (
              <Link
                key={age.id}
                href={`/age/${age.id}`}
                className="group p-6 bg-white rounded-2xl border border-gray-100 hover:border-pink-200 hover:shadow-lg transition-all text-center"
              >
                <div className="text-3xl mb-2">
                  {age.id === 'newborn' && '🍼'}
                  {age.id === 'infant' && '🧒'}
                  {age.id === 'toddler' && '🚶'}
                  {age.id === 'preschool' && '🎨'}
                  {age.id === 'kid' && '🎒'}
                </div>
                <h3 className="font-bold text-gray-900 group-hover:text-pink-600">
                  {age.name}
                </h3>
                <p className="text-sm text-gray-500">{age.range}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 카테고리 섹션 */}
      <section className="max-w-7xl mx-auto px-4 py-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          📦 카테고리
        </h2>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.id}
              href={`/category/${cat.id}`}
              className="group relative overflow-hidden rounded-2xl bg-white border border-gray-100 hover:border-transparent hover:shadow-xl transition-all"
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${cat.color} opacity-0 group-hover:opacity-100 transition-opacity`} />
              <div className="relative p-6 text-center">
                <div className="text-4xl mb-2">{cat.emoji}</div>
                <h3 className="font-bold text-gray-900 group-hover:text-white transition-colors">
                  {cat.name}
                </h3>
                <p className="text-sm text-gray-500 group-hover:text-white/80 transition-colors">
                  {cat.count.toLocaleString()}개
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 제품 종류 예시 섹션 */}
      <section className="bg-gradient-to-br from-pink-50 to-purple-50 py-12">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            🎯 이런 것도 찾아보세요
          </h2>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { name: '뽀로로 피아노', emoji: '🎹', query: '뽀로로 피아노' },
              { name: '핑크퐁 사운드북', emoji: '📖', query: '핑크퐁 사운드북' },
              { name: '레고 듀플로', emoji: '🧱', query: '레고 듀플로' },
              { name: '타요 자동차', emoji: '🚗', query: '타요 자동차' },
              { name: '콩순이 인형', emoji: '👧', query: '콩순이 인형' },
              { name: '아기상어 장난감', emoji: '🦈', query: '아기상어' },
              { name: '헬로카봇 변신', emoji: '🤖', query: '헬로카봇' },
              { name: '주방놀이 세트', emoji: '🍳', query: '주방놀이' },
            ].map((item) => (
              <Link
                key={item.name}
                href={`/search?q=${encodeURIComponent(item.query)}`}
                className="flex items-center gap-3 p-4 bg-white rounded-xl hover:shadow-lg transition-all border border-white hover:border-pink-200"
              >
                <span className="text-2xl">{item.emoji}</span>
                <span className="font-medium text-gray-700">{item.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 특징 섹션 */}
      <section className="max-w-7xl mx-auto px-4 py-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">
          ✨ 왜 베이비픽인가요?
        </h2>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="text-center p-6">
            <div className="w-16 h-16 bg-pink-100 rounded-full flex items-center justify-center text-3xl mx-auto mb-4">
              🎭
            </div>
            <h3 className="font-bold text-lg mb-2">캐릭터별 정리</h3>
            <p className="text-gray-600 text-sm">
              뽀로로, 핑크퐁, 타요 등<br />
              인기 캐릭터별로 깔끔하게 정리
            </p>
          </div>

          <div className="text-center p-6">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center text-3xl mx-auto mb-4">
              👶
            </div>
            <h3 className="font-bold text-lg mb-2">연령별 필터</h3>
            <p className="text-gray-600 text-sm">
              신생아부터 어린이까지<br />
              우리 아이 나이에 맞는 제품
            </p>
          </div>

          <div className="text-center p-6">
            <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center text-3xl mx-auto mb-4">
              🔍
            </div>
            <h3 className="font-bold text-lg mb-2">쉬운 검색</h3>
            <p className="text-gray-600 text-sm">
              광고 없이 깔끔한 검색 결과<br />
              원하는 제품을 빠르게
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
