import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/data/datasources/supabase/server';

// GET: 북마크 목록 조회
export async function GET() {
  const supabase = await createServerSupabaseClient();

  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json(
      { error: '로그인이 필요합니다' },
      { status: 401 }
    );
  }

  const { data: bookmarks, error } = await supabase
    .from('bookmarks')
    .select(`
      id,
      created_at,
      products (
        id,
        name,
        brand,
        category,
        image_url,
        recommended_age_start,
        recommended_age_end
      )
    `)
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Bookmarks fetch error:', error);
    return NextResponse.json(
      { error: '북마크를 불러오는데 실패했습니다' },
      { status: 500 }
    );
  }

  return NextResponse.json({ bookmarks });
}

// POST: 북마크 추가
export async function POST(request: NextRequest) {
  const supabase = await createServerSupabaseClient();

  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json(
      { error: '로그인이 필요합니다' },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const { productId } = body;

    if (!productId) {
      return NextResponse.json(
        { error: '제품 ID가 필요합니다' },
        { status: 400 }
      );
    }

    // 제품 존재 여부 확인
    const { data: product, error: productError } = await supabase
      .from('products')
      .select('id')
      .eq('id', productId)
      .single();

    if (productError || !product) {
      return NextResponse.json(
        { error: '존재하지 않는 제품입니다' },
        { status: 404 }
      );
    }

    // 중복 확인
    const { data: existing } = await supabase
      .from('bookmarks')
      .select('id')
      .eq('user_id', user.id)
      .eq('product_id', productId)
      .single();

    if (existing) {
      return NextResponse.json(
        { error: '이미 북마크한 제품입니다' },
        { status: 409 }
      );
    }

    // 북마크 추가
    const { data: bookmark, error: insertError } = await supabase
      .from('bookmarks')
      .insert({
        user_id: user.id,
        product_id: productId,
      })
      .select()
      .single();

    if (insertError) {
      console.error('Bookmark insert error:', insertError);
      return NextResponse.json(
        { error: '북마크 추가에 실패했습니다' },
        { status: 500 }
      );
    }

    return NextResponse.json({ bookmark }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: '요청을 처리할 수 없습니다' },
      { status: 400 }
    );
  }
}
