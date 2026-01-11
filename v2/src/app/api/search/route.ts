import { NextRequest, NextResponse } from 'next/server';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';

export async function GET(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({
      products: [],
      pagination: { page: 1, limit: 20, total: 0, totalPages: 0 },
      error: 'Database not configured'
    });
  }
  const { searchParams } = new URL(request.url);
  const query = searchParams.get('q') || '';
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

    return NextResponse.json({
      products: data || [],
      pagination: {
        page,
        limit,
        total: count || 0,
        totalPages: count ? Math.ceil(count / limit) : 0,
      },
    });
  } catch (error) {
    console.error('[Search API] Unexpected error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
