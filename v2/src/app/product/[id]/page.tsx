import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';

interface Product {
  id: string;
  name: string;
  brand: string | null;
  lowest_price: number | null;
  highest_price: number | null;
  image_url: string | null;
  category: string | null;
  description: string | null;
  affiliate_url: string | null;
  external_source: string | null;
  recommended_age_start: number | null;
  recommended_age_end: number | null;
  created_at: string;
}

type Props = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { id } = await params;

  const { data: product } = await supabase
    .from('products')
    .select('name, brand')
    .eq('id', id)
    .single();

  if (!product) {
    return { title: '제품을 찾을 수 없습니다' };
  }

  return {
    title: `${product.name} | 베이비픽`,
    description: `${product.brand ? `${product.brand}의 ` : ''}${product.name} - 상세 정보와 가격을 확인하세요.`,
  };
}

async function getProduct(id: string): Promise<Product | null> {
  if (!isSupabaseConfigured()) {
    return null;
  }

  try {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      console.error('[Product Page] Error:', error);
      return null;
    }

    return data;
  } catch (error) {
    console.error('[Product Page] Unexpected error:', error);
    return null;
  }
}

async function getRelatedProducts(product: Product): Promise<Product[]> {
  if (!isSupabaseConfigured()) {
    return [];
  }

  try {
    // 같은 브랜드나 카테고리의 제품 가져오기
    let query = supabase
      .from('products')
      .select('id, name, brand, lowest_price, image_url, category')
      .neq('id', product.id)
      .limit(8);

    if (product.brand) {
      query = query.ilike('brand', `%${product.brand}%`);
    } else if (product.category) {
      query = query.eq('category', product.category);
    }

    const { data, error } = await query;

    if (error) {
      console.error('[Related Products] Error:', error);
      return [];
    }

    return (data || []) as Product[];
  } catch (error) {
    console.error('[Related Products] Unexpected error:', error);
    return [];
  }
}

function formatAge(start: number | null, end: number | null): string {
  if (start === null && end === null) return '전 연령';
  if (start !== null && end !== null) {
    if (start === end) return `${start}개월`;
    return `${start}~${end}개월`;
  }
  if (start !== null) return `${start}개월 이상`;
  if (end !== null) return `${end}개월 이하`;
  return '전 연령';
}

export default async function ProductPage({ params }: Props) {
  const { id } = await params;

  const product = await getProduct(id);
  if (!product) {
    notFound();
  }

  const relatedProducts = await getRelatedProducts(product);

  return (
    <div className="pb-12">
      {/* 브레드크럼 */}
      <div className="max-w-7xl mx-auto px-4 py-4">
        <nav className="flex items-center gap-2 text-sm text-gray-500">
          <Link href="/" className="hover:text-pink-500">홈</Link>
          <span>/</span>
          {product.category && (
            <>
              <Link
                href={`/search?category=${product.category}`}
                className="hover:text-pink-500"
              >
                {product.category}
              </Link>
              <span>/</span>
            </>
          )}
          <span className="text-gray-900 truncate max-w-[200px]">{product.name}</span>
        </nav>
      </div>

      {/* 제품 상세 */}
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex flex-col md:flex-row gap-8">
          {/* 이미지 */}
          <div className="md:w-1/2">
            <div className="aspect-square bg-gray-100 rounded-2xl flex items-center justify-center relative overflow-hidden">
              {product.image_url ? (
                <Image
                  src={product.image_url}
                  alt={product.name}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 50vw"
                  priority
                />
              ) : (
                <span className="text-8xl">🧸</span>
              )}
            </div>
          </div>

          {/* 정보 */}
          <div className="md:w-1/2">
            {product.brand && (
              <Link
                href={`/search?q=${encodeURIComponent(product.brand)}`}
                className="inline-block text-sm text-pink-500 font-medium mb-2 hover:text-pink-600"
              >
                {product.brand}
              </Link>
            )}

            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">
              {product.name}
            </h1>

            <div className="text-3xl font-bold text-gray-900 mb-6">
              {product.lowest_price ? `${product.lowest_price.toLocaleString()}원` : '가격 미정'}
              {product.highest_price && product.highest_price !== product.lowest_price && (
                <span className="text-lg text-gray-500 ml-2">
                  ~ {product.highest_price.toLocaleString()}원
                </span>
              )}
            </div>

            {/* 제품 정보 테이블 */}
            <div className="bg-gray-50 rounded-xl p-4 mb-6">
              <h3 className="font-bold text-gray-900 mb-3">제품 정보</h3>
              <dl className="space-y-2">
                {product.brand && (
                  <div className="flex justify-between">
                    <dt className="text-gray-500">브랜드</dt>
                    <dd className="font-medium text-gray-900">{product.brand}</dd>
                  </div>
                )}
                {product.category && (
                  <div className="flex justify-between">
                    <dt className="text-gray-500">카테고리</dt>
                    <dd className="font-medium text-gray-900">{product.category}</dd>
                  </div>
                )}
                <div className="flex justify-between">
                  <dt className="text-gray-500">권장 연령</dt>
                  <dd className="font-medium text-gray-900">
                    {formatAge(product.recommended_age_start, product.recommended_age_end)}
                  </dd>
                </div>
                {product.external_source && (
                  <div className="flex justify-between">
                    <dt className="text-gray-500">출처</dt>
                    <dd className="font-medium text-gray-900">{product.external_source}</dd>
                  </div>
                )}
              </dl>
            </div>

            {/* 외부 링크 버튼 */}
            {product.affiliate_url && (
              <a
                href={product.affiliate_url}
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full py-4 bg-pink-500 text-white text-center font-bold rounded-xl hover:bg-pink-600 transition-colors"
              >
                구매하러 가기
              </a>
            )}

            {/* 설명 */}
            {product.description && (
              <div className="mt-6">
                <h3 className="font-bold text-gray-900 mb-2">제품 설명</h3>
                <p className="text-gray-600 whitespace-pre-line">{product.description}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 관련 제품 */}
      {relatedProducts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 mt-12">
          <h2 className="text-xl font-bold text-gray-900 mb-6">
            관련 제품
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {relatedProducts.map((p) => (
              <Link
                key={p.id}
                href={`/product/${p.id}`}
                className="group bg-white rounded-xl border border-gray-100 hover:border-pink-200 hover:shadow-lg transition-all overflow-hidden"
              >
                <div className="aspect-square bg-gray-100 flex items-center justify-center relative">
                  {p.image_url ? (
                    <Image
                      src={p.image_url}
                      alt={p.name}
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 50vw, 25vw"
                    />
                  ) : (
                    <span className="text-4xl">🧸</span>
                  )}
                </div>
                <div className="p-4">
                  {p.brand && (
                    <p className="text-xs text-pink-500 font-medium mb-1">{p.brand}</p>
                  )}
                  <h3 className="font-medium text-gray-900 text-sm mb-2 line-clamp-2 group-hover:text-pink-600">
                    {p.name}
                  </h3>
                  <p className="font-bold text-gray-900">
                    {p.lowest_price ? `${p.lowest_price.toLocaleString()}원` : '가격 미정'}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
