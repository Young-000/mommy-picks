import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/data/datasources/supabase/server';

type RouteParams = {
  params: Promise<{ productId: string }>;
};

// GET: 특정 제품 북마크 여부 확인
export async function GET(request: NextRequest, { params }: RouteParams) {
  const { productId } = await params;
  const supabase = await createServerSupabaseClient();

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ isBookmarked: false });
  }

  const { data: bookmark } = await supabase
    .from('bookmarks')
    .select('id')
    .eq('user_id', user.id)
    .eq('product_id', productId)
    .single();

  return NextResponse.json({ isBookmarked: !!bookmark });
}

// DELETE: 북마크 삭제
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  const { productId } = await params;
  const supabase = await createServerSupabaseClient();

  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json(
      { error: '로그인이 필요합니다' },
      { status: 401 }
    );
  }

  const { error: deleteError } = await supabase
    .from('bookmarks')
    .delete()
    .eq('user_id', user.id)
    .eq('product_id', productId);

  if (deleteError) {
    console.error('Bookmark delete error:', deleteError);
    return NextResponse.json(
      { error: '북마크 삭제에 실패했습니다' },
      { status: 500 }
    );
  }

  return NextResponse.json({ success: true });
}
