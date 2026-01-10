import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/data/datasources/supabase/server';

type RouteParams = {
  params: Promise<{ id: string }>;
};

// GET: 단일 리뷰 조회
export async function GET(request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const supabase = await createServerSupabaseClient();

  const { data: review, error } = await supabase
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
      updated_at,
      products (id, name, brand, category, image_url),
      users (nickname)
    `)
    .eq('id', id)
    .single();

  if (error || !review) {
    return NextResponse.json(
      { error: '리뷰를 찾을 수 없습니다' },
      { status: 404 }
    );
  }

  return NextResponse.json({ review });
}

// PATCH: 리뷰 수정
export async function PATCH(request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const supabase = await createServerSupabaseClient();

  // 인증 확인
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json(
      { error: '로그인이 필요합니다' },
      { status: 401 }
    );
  }

  // 리뷰 소유권 확인
  const { data: existingReview, error: fetchError } = await supabase
    .from('reviews')
    .select('id, user_id')
    .eq('id', id)
    .single();

  if (fetchError || !existingReview) {
    return NextResponse.json(
      { error: '리뷰를 찾을 수 없습니다' },
      { status: 404 }
    );
  }

  if (existingReview.user_id !== user.id) {
    return NextResponse.json(
      { error: '본인의 리뷰만 수정할 수 있습니다' },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();
    const { rating, comment, pros, cons, startAgeMonth, endAgeMonth } = body;

    // 유효성 검사
    if (rating !== undefined && (rating < 1 || rating > 5)) {
      return NextResponse.json(
        { error: '별점은 1-5 사이여야 합니다' },
        { status: 400 }
      );
    }

    if (startAgeMonth !== undefined && endAgeMonth !== undefined && endAgeMonth < startAgeMonth) {
      return NextResponse.json(
        { error: '종료 연령은 시작 연령보다 커야 합니다' },
        { status: 400 }
      );
    }

    // 업데이트할 필드 구성
    const updateData: Record<string, unknown> = {};
    if (rating !== undefined) updateData.rating = rating;
    if (comment !== undefined) updateData.comment = comment || null;
    if (pros !== undefined) updateData.pros = pros || null;
    if (cons !== undefined) updateData.cons = cons || null;
    if (startAgeMonth !== undefined) updateData.start_age_month = startAgeMonth;
    if (endAgeMonth !== undefined) updateData.end_age_month = endAgeMonth;

    const { data: review, error: updateError } = await supabase
      .from('reviews')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (updateError) {
      console.error('Review update error:', updateError);
      return NextResponse.json(
        { error: '리뷰 수정에 실패했습니다' },
        { status: 500 }
      );
    }

    return NextResponse.json({ review });
  } catch {
    return NextResponse.json(
      { error: '요청을 처리할 수 없습니다' },
      { status: 400 }
    );
  }
}

// DELETE: 리뷰 삭제
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const supabase = await createServerSupabaseClient();

  // 인증 확인
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json(
      { error: '로그인이 필요합니다' },
      { status: 401 }
    );
  }

  // 리뷰 소유권 확인
  const { data: existingReview, error: fetchError } = await supabase
    .from('reviews')
    .select('id, user_id')
    .eq('id', id)
    .single();

  if (fetchError || !existingReview) {
    return NextResponse.json(
      { error: '리뷰를 찾을 수 없습니다' },
      { status: 404 }
    );
  }

  if (existingReview.user_id !== user.id) {
    return NextResponse.json(
      { error: '본인의 리뷰만 삭제할 수 있습니다' },
      { status: 403 }
    );
  }

  const { error: deleteError } = await supabase
    .from('reviews')
    .delete()
    .eq('id', id);

  if (deleteError) {
    console.error('Review delete error:', deleteError);
    return NextResponse.json(
      { error: '리뷰 삭제에 실패했습니다' },
      { status: 500 }
    );
  }

  return NextResponse.json({ success: true });
}
