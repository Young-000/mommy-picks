import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { POPULAR_CHARACTERS, isSupabaseConfigured } from '@/lib/supabase';
import { supabase } from '@/lib/supabase';

// 캐릭터별 설명 데이터
const CHARACTER_INFO: Record<string, { description: string; emoji: string; color: string }> = {
  'pororo': {
    description: '펭귄 뽀로로와 친구들! 대한민국 대표 유아 캐릭터',
    emoji: '🐧',
    color: 'from-blue-400 to-cyan-500',
  },
  'pinkfong': {
    description: '핑크퐁과 함께하는 신나는 동요와 교육 콘텐츠',
    emoji: '🦊',
    color: 'from-pink-400 to-rose-500',
  },
  'kongsuni': {
    description: '콩순이와 함께하는 따뜻한 이야기',
    emoji: '👧',
    color: 'from-purple-400 to-violet-500',
  },
  'tayo': {
    description: '꼬마버스 타요와 친구들의 모험',
    emoji: '🚌',
    color: 'from-blue-500 to-indigo-500',
  },
  'robocar-poli': {
    description: '구조대 로보카폴리와 친구들',
    emoji: '🚗',
    color: 'from-blue-400 to-blue-600',
  },
  'baby-shark': {
    description: '아기상어 뚜루루뚜루! 전세계적으로 인기있는 캐릭터',
    emoji: '🦈',
    color: 'from-yellow-400 to-orange-500',
  },
  'carrie': {
    description: '캐리와 함께하는 신나는 놀이',
    emoji: '🎀',
    color: 'from-pink-400 to-pink-600',
  },
  'hello-carbot': {
    description: '헬로카봇 변신 로봇!',
    emoji: '🤖',
    color: 'from-red-400 to-red-600',
  },
  'tobot': {
    description: '또봇 변신 자동차 로봇',
    emoji: '🚙',
    color: 'from-gray-600 to-gray-800',
  },
  'larva': {
    description: '라바 애벌레 친구들의 코믹 일상',
    emoji: '🐛',
    color: 'from-yellow-400 to-yellow-600',
  },
};

const PRODUCT_CATEGORIES = [
  { id: 'all', name: '전체', emoji: '📦' },
  { id: 'toy', name: '장난감', emoji: '🧸' },
  { id: 'book', name: '책/교구', emoji: '📚' },
  { id: 'clothing', name: '의류', emoji: '👕' },
  { id: 'etc', name: '기타', emoji: '🎁' },
];

interface Product {
  id: string;
  name: string;
  brand: string | null;
  lowest_price: number | null;
  image_url: string | null;
  category: string | null;
}

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  return POPULAR_CHARACTERS.map((char) => ({
    slug: char.name_en,
  }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const character = POPULAR_CHARACTERS.find((c) => c.name_en === slug);

  if (!character) {
    return { title: '캐릭터를 찾을 수 없습니다' };
  }

  return {
    title: `${character.name} 제품 모음 | 베이비픽`,
    description: `${character.name} 캐릭터의 모든 육아용품을 한눈에! 장난감, 책, 의류 등 다양한 제품을 찾아보세요.`,
  };
}

async function getCharacterProducts(characterName: string): Promise<{ products: Product[]; count: number }> {
  if (!isSupabaseConfigured()) {
    return { products: [], count: 0 };
  }

  try {
    const { data, error, count } = await supabase
      .from('products')
      .select('id, name, brand, lowest_price, image_url, category', { count: 'exact' })
      .or(`name.ilike.%${characterName}%,brand.ilike.%${characterName}%`)
      .order('created_at', { ascending: false })
      .limit(24);

    if (error) {
      console.error('[Character Page] Error fetching products:', error);
      return { products: [], count: 0 };
    }

    return { products: data || [], count: count || 0 };
  } catch (error) {
    console.error('[Character Page] Unexpected error:', error);
    return { products: [], count: 0 };
  }
}

export default async function CharacterPage({ params }: Props) {
  const { slug } = await params;

  const character = POPULAR_CHARACTERS.find((c) => c.name_en === slug);
  if (!character) {
    notFound();
  }

  const info = CHARACTER_INFO[slug] || {
    description: `${character.name} 캐릭터 상품을 찾아보세요`,
    emoji: '🎭',
    color: 'from-pink-400 to-purple-500',
  };

  // DB에서 실제 제품 가져오기
  const { products, count } = await getCharacterProducts(character.name);

  return (
    <div className="pb-12">
      {/* 캐릭터 헤더 */}
      <section className={`bg-gradient-to-r ${info.color} py-12 md:py-16`}>
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 md:w-28 md:h-28 bg-white/20 backdrop-blur rounded-2xl flex items-center justify-center text-5xl md:text-6xl">
              {info.emoji}
            </div>
            <div className="text-white">
              <h1 className="text-3xl md:text-4xl font-bold mb-2">
                {character.name}
              </h1>
              <p className="text-white/80 text-sm md:text-base">
                {info.description}
              </p>
              <p className="text-white/60 text-sm mt-2">
                총 {count}개 제품
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 카테고리 필터 */}
      <section className="border-b bg-white sticky top-28 z-40">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex gap-2 py-4 overflow-x-auto">
            {PRODUCT_CATEGORIES.map((cat) => (
              <Link
                key={cat.id}
                href={cat.id === 'all'
                  ? `/character/${slug}`
                  : `/search?q=${encodeURIComponent(character.name)}&category=${cat.id}`
                }
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm whitespace-nowrap transition-colors ${
                  cat.id === 'all'
                    ? 'bg-pink-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <span>{cat.emoji}</span>
                {cat.name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 제품 목록 */}
      <section className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-gray-900">
            {character.name} 제품
          </h2>
          <Link
            href={`/search?q=${encodeURIComponent(character.name)}`}
            className="text-sm text-pink-500 hover:text-pink-600"
          >
            전체보기 →
          </Link>
        </div>

        {products.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">{info.emoji}</div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              아직 등록된 제품이 없습니다
            </h3>
            <p className="text-gray-500 mb-4">
              곧 {character.name} 제품이 추가될 예정입니다
            </p>
            <Link
              href="/"
              className="inline-block px-6 py-2 bg-pink-500 text-white rounded-lg hover:bg-pink-600 transition-colors"
            >
              홈으로 가기
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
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
                    <span className="text-4xl">{info.emoji}</span>
                  )}
                </div>
                <div className="p-4">
                  <p className="text-xs text-pink-500 font-medium mb-1">{character.name}</p>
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
        )}
      </section>

      {/* 관련 캐릭터 */}
      <section className="bg-gray-50 py-12">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-xl font-bold text-gray-900 mb-6">
            다른 캐릭터도 찾아보세요
          </h2>
          <div className="grid grid-cols-4 md:grid-cols-8 gap-3">
            {POPULAR_CHARACTERS.filter((c) => c.name_en !== slug)
              .slice(0, 8)
              .map((char) => {
                const charInfo = CHARACTER_INFO[char.name_en];
                return (
                  <Link
                    key={char.name_en}
                    href={`/character/${char.name_en}`}
                    className="group flex flex-col items-center p-3 bg-white rounded-xl hover:shadow-md transition-all"
                  >
                    <div className="w-12 h-12 bg-gradient-to-br from-pink-100 to-purple-100 rounded-full flex items-center justify-center text-2xl mb-2 group-hover:scale-110 transition-transform">
                      {charInfo?.emoji || '🎭'}
                    </div>
                    <span className="text-xs font-medium text-gray-700 text-center">
                      {char.name}
                    </span>
                  </Link>
                );
              })}
          </div>
        </div>
      </section>
    </div>
  );
}
