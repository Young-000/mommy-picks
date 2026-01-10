import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/data/datasources/supabase/server';
import { withRateLimit } from '@/lib/rate-limit';
import { MemoryCache } from '@/data/datasources/cache';

// 자동완성 캐시 TTL (10분)
const SUGGESTION_CACHE_TTL = 10 * 60;

// GET: 검색 자동완성
export async function GET(request: NextRequest) {
  // Rate Limiting 체크
  const rateLimit = withRateLimit(request, 'search');
  if (!rateLimit.allowed) {
    return rateLimit.response;
  }

  const { searchParams } = new URL(request.url);
  const query = searchParams.get('q')?.trim() || '';

  if (query.length < 2) {
    return NextResponse.json({ suggestions: [] }, { headers: rateLimit.headers });
  }

  // 캐시 확인
  const cacheKey = `suggestions:${query.toLowerCase()}`;
  const cached = MemoryCache.get<object>(cacheKey);
  if (cached) {
    return NextResponse.json(cached, {
      headers: { ...rateLimit.headers, 'Cache-Control': 'public, max-age=600' },
    });
  }

  const supabase = await createServerSupabaseClient();

  // 제품 검색 (이름, 브랜드)
  const { data: products } = await supabase
    .from('products')
    .select('id, name, brand, category, image_url')
    .or(`name.ilike.%${query}%,brand.ilike.%${query}%`)
    .limit(5);

  // 브랜드 검색 (고유 브랜드만)
  const { data: brands } = await supabase
    .from('products')
    .select('brand')
    .ilike('brand', `%${query}%`)
    .limit(10);

  const brandStrings: string[] = (brands || []).map((b: { brand: string }) => b.brand as string);
  const uniqueBrands: string[] = Array.from(new Set<string>(brandStrings)).slice(0, 3);

  // 인기 검색어 (트렌드에서)
  const { data: trends } = await supabase
    .from('trends')
    .select('keyword')
    .ilike('keyword', `%${query}%`)
    .order('mention_count', { ascending: false })
    .limit(3);

  interface ProductSuggestion {
    id: string;
    name: string;
    brand: string;
    category: string;
    image_url: string | null;
  }

  const response = {
    suggestions: {
      products: (products || []).map((p: ProductSuggestion) => ({
        type: 'product',
        id: p.id,
        name: p.name,
        brand: p.brand,
        category: p.category,
        imageUrl: p.image_url,
      })),
      brands: uniqueBrands.map((brand: string) => ({
        type: 'brand',
        name: brand,
      })),
      keywords: (trends || []).map((t: { keyword: string }) => ({
        type: 'keyword',
        name: t.keyword,
      })),
    },
    query,
  };

  // 캐시에 저장
  MemoryCache.set(cacheKey, response, SUGGESTION_CACHE_TTL);

  return NextResponse.json(response, {
    headers: { ...rateLimit.headers, 'Cache-Control': 'public, max-age=600' },
  });
}
