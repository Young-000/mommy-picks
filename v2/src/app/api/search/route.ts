import { NextRequest, NextResponse } from 'next/server';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { searchCharacterProducts, naverShoppingAPI } from '@/lib/naver-shopping';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get('q') || '';
  const source = searchParams.get('source') || 'all'; // 'db', 'naver', 'all'

  // 네이버 실시간 검색만 요청한 경우
  if (source === 'naver' && query) {
    try {
      const naverProducts = await searchCharacterProducts(query);
      return NextResponse.json({
        products: naverProducts,
        source: 'naver',
        pagination: { page: 1, limit: naverProducts.length, total: naverProducts.length, totalPages: 1 },
      });
    } catch (error) {
      console.error('[Search API] Naver search error:', error);
      return NextResponse.json({ error: 'Naver search failed', products: [] }, { status: 500 });
    }
  }

  if (!isSupabaseConfigured()) {
    // DB 미설정시 네이버만 검색
    if (query) {
      const naverProducts = await searchCharacterProducts(query);
      return NextResponse.json({
        products: naverProducts,
        source: 'naver',
        pagination: { page: 1, limit: naverProducts.length, total: naverProducts.length, totalPages: 1 },
      });
    }
    return NextResponse.json({
      products: [],
      pagination: { page: 1, limit: 20, total: 0, totalPages: 0 },
      error: 'Database not configured'
    });
  }
  const category = searchParams.get('category') || 'all';
  const ageMin = searchParams.get('ageMin');
  const ageMax = searchParams.get('ageMax');
  const sortBy = searchParams.get('sortBy') || 'popular';
  const page = parseInt(searchParams.get('page') || '1', 10);
  const limit = parseInt(searchParams.get('limit') || '20', 10);
  const offset = (page - 1) * limit;

  try {
    let dbQuery = supabase
      .from('products')
      .select('*', { count: 'exact' });

    // 검색어 필터
    if (query) {
      dbQuery = dbQuery.or(`name.ilike.%${query}%,brand.ilike.%${query}%`);
    }

    // 카테고리 필터
    if (category && category !== 'all') {
      dbQuery = dbQuery.eq('category', category);
    }

    // 연령 필터
    if (ageMin) {
      dbQuery = dbQuery.gte('recommended_age_end', parseInt(ageMin, 10));
    }
    if (ageMax) {
      dbQuery = dbQuery.lte('recommended_age_start', parseInt(ageMax, 10));
    }

    // 정렬
    switch (sortBy) {
      case 'price_asc':
        dbQuery = dbQuery.order('lowest_price', { ascending: true, nullsFirst: false });
        break;
      case 'price_desc':
        dbQuery = dbQuery.order('lowest_price', { ascending: false, nullsFirst: false });
        break;
      case 'newest':
        dbQuery = dbQuery.order('created_at', { ascending: false });
        break;
      case 'popular':
      default:
        dbQuery = dbQuery.order('created_at', { ascending: false });
        break;
    }

    // 페이지네이션
    dbQuery = dbQuery.range(offset, offset + limit - 1);

    const { data, error, count } = await dbQuery;

    if (error) {
      console.error('[Search API] Error:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // DB 결과가 부족하고 검색어가 있으면 네이버 결과로 보충
    let products = data || [];
    let naverProducts: typeof products = [];

    if (query && source === 'all' && products.length < 10) {
      try {
        naverProducts = await searchCharacterProducts(query);
        // DB에 없는 제품만 추가 (이름 기준 중복 제거)
        const existingNames = new Set(products.map((p) => p.name.toLowerCase()));
        const uniqueNaverProducts = naverProducts.filter(
          (np) => !existingNames.has(np.name.toLowerCase())
        );
        products = [...products, ...uniqueNaverProducts.slice(0, 10 - products.length)];
      } catch (e) {
        console.warn('[Search API] Naver fallback failed:', e);
      }
    }

    return NextResponse.json({
      products,
      source: naverProducts.length > 0 ? 'mixed' : 'db',
      pagination: {
        page,
        limit,
        total: count || 0,
        totalPages: count ? Math.ceil(count / limit) : 0,
      },
    });
  } catch (error) {
    console.error('[Search API] Unexpected error:', error);
    // DB 실패시 네이버로 폴백
    if (query) {
      try {
        const naverProducts = await searchCharacterProducts(query);
        return NextResponse.json({
          products: naverProducts,
          source: 'naver',
          pagination: { page: 1, limit: naverProducts.length, total: naverProducts.length, totalPages: 1 },
        });
      } catch (e) {
        console.error('[Search API] Naver fallback also failed:', e);
      }
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
