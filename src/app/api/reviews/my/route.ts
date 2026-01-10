import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/data/datasources/supabase/server';

// GET: 내 리뷰 목록 조회
export async function GET() {
  const supabase = await createServerSupabaseClient();

  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json(
      { error: '로그인이 필요합니다' },
      { status: 401 }
    );
  }

  const { data: reviews, error } = await supabase
    .from('reviews')
    .select(`
      id,
      rating,
      comment,
      pros,
      cons,
      start_age_month,
      end_age_month,
      created_at,
      products (
        id,
        name,
        brand,
        category,
        image_url
      )
    `)
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching my reviews:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ reviews: reviews || [] });
}
