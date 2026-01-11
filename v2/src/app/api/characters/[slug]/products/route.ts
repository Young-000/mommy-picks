import { NextRequest, NextResponse } from 'next/server';
import { supabase, isSupabaseConfigured, POPULAR_CHARACTERS } from '@/lib/supabase';

type Props = {
  params: Promise<{ slug: string }>;
};

export async function GET(request: NextRequest, { params }: Props) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({
      character: null,
      products: [],
      pagination: { page: 1, limit: 20, total: 0, totalPages: 0 },
      error: 'Database not configured'
    });
  }

  const { slug } = await params;
  const { searchParams } = new URL(request.url);

  const category = searchParams.get('category') || 'all';
  const sortBy = searchParams.get('sortBy') || 'popular';
  const page = parseInt(searchParams.get('page') || '1', 10);
  const limit = parseInt(searchParams.get('limit') || '20', 10);
  const offset = (page - 1) * limit;

  // 캐릭터 찾기
  const character = POPULAR_CHARACTERS.find((c) => c.name_en === slug);
  if (!character) {
    return NextResponse.json({ error: 'Character not found' }, { status: 404 });
  }

  try {
    let dbQuery = supabase
      .from('products')
      .select('*', { count: 'exact' })
      .or(`name.ilike.%${character.name}%,brand.ilike.%${character.name}%`);

    // 카테고리 필터
    if (category && category !== 'all') {
      dbQuery = dbQuery.eq('category', category);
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
      console.error('[Character Products API] Error:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      character: {
        name: character.name,
        name_en: character.name_en,
      },
      products: data || [],
      pagination: {
        page,
        limit,
        total: count || 0,
        totalPages: count ? Math.ceil(count / limit) : 0,
      },
    });
  } catch (error) {
    console.error('[Character Products API] Unexpected error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
