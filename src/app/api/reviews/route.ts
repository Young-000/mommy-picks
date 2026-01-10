import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/data/datasources/supabase/server';
import { withRateLimit } from '@/lib/rate-limit';

// GET: 리뷰 목록 조회
export async function GET(request: NextRequest) {
  // Rate Limiting 체크
  const rateLimit = withRateLimit(request, 'search');
  if (!rateLimit.allowed) {
    return rateLimit.response;
  }
  const { searchParams } = new URL(request.url);
  const productId = searchParams.get('productId');
  const userId = searchParams.get('userId');

  // 필터링 옵션
  const minRating = searchParams.get('minRating');
  const maxRating = searchParams.get('maxRating');
  const ageMin = searchParams.get('ageMin');
  const ageMax = searchParams.get('ageMax');

  // 정렬 옵션 (rating_desc, rating_asc, date_desc, date_asc)
  const sortBy = searchParams.get('sortBy') || 'date_desc';

  // 페이지네이션
  const page = parseInt(searchParams.get('page') || '1', 10);
  const limit = parseInt(searchParams.get('limit') || '20', 10);
  const offset = (page - 1) * limit;

  const supabase = await createServerSupabaseClient();

  let query = supabase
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
      products (id, name, brand, category),
      users (nickname)
    `, { count: 'exact' });

  // 필터링 적용
  if (productId) {
    query = query.eq('product_id', productId);
  }

  if (userId) {
    query = query.eq('user_id', userId);
  }

  // 별점 필터링
  if (minRating) {
    const min = parseInt(minRating, 10);
    if (min >= 1 && min <= 5) {
      query = query.gte('rating', min);
    }
  }

  if (maxRating) {
    const max = parseInt(maxRating, 10);
    if (max >= 1 && max <= 5) {
      query = query.lte('rating', max);
    }
  }

  // 연령대 필터링 (이 연령대에 사용한 리뷰)
  if (ageMin) {
    const min = parseInt(ageMin, 10);
    if (min >= 0) {
      query = query.gte('end_age_month', min);
    }
  }

  if (ageMax) {
    const max = parseInt(ageMax, 10);
    if (max >= 0) {
      query = query.lte('start_age_month', max);
    }
  }

  // 정렬 적용
  switch (sortBy) {
    case 'rating_desc':
      query = query.order('rating', { ascending: false }).order('created_at', { ascending: false });
      break;
    case 'rating_asc':
      query = query.order('rating', { ascending: true }).order('created_at', { ascending: false });
      break;
    case 'date_asc':
      query = query.order('created_at', { ascending: true });
      break;
    case 'date_desc':
    default:
      query = query.order('created_at', { ascending: false });
      break;
  }

  // 페이지네이션 적용
  query = query.range(offset, offset + limit - 1);

  const { data, error, count } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    reviews: data,
    pagination: {
      page,
      limit,
      total: count || 0,
      totalPages: count ? Math.ceil(count / limit) : 0,
    },
  });
}

// POST: 리뷰 작성
export async function POST(request: NextRequest) {
  // Rate Limiting 체크 (쓰기 작업 - 더 엄격)
  const rateLimit = withRateLimit(request, 'write');
  if (!rateLimit.allowed) {
    return rateLimit.response;
  }

  const supabase = await createServerSupabaseClient();

  // 인증 확인
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json(
      { error: '로그인이 필요합니다' },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const { productId, childId, startAgeMonth, endAgeMonth, rating, comment, pros, cons } = body;

    // 유효성 검사
    if (!productId || !childId || startAgeMonth === undefined || endAgeMonth === undefined || !rating) {
      return NextResponse.json(
        { error: '필수 항목을 모두 입력해주세요' },
        { status: 400 }
      );
    }

    if (rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: '별점은 1-5 사이여야 합니다' },
        { status: 400 }
      );
    }

    if (endAgeMonth < startAgeMonth) {
      return NextResponse.json(
        { error: '종료 연령은 시작 연령보다 커야 합니다' },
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

    // 해당 아이가 사용자 소유인지 확인
    const { data: child, error: childError } = await supabase
      .from('children')
      .select('id')
      .eq('id', childId)
      .eq('user_id', user.id)
      .single();

    if (childError || !child) {
      return NextResponse.json(
        { error: '유효하지 않은 아이 정보입니다' },
        { status: 400 }
      );
    }

    // 중복 리뷰 확인 (같은 사용자가 같은 제품에 이미 리뷰 작성했는지)
    const { data: existingReview } = await supabase
      .from('reviews')
      .select('id')
      .eq('user_id', user.id)
      .eq('product_id', productId)
      .single();

    if (existingReview) {
      return NextResponse.json(
        { error: '이미 이 제품에 리뷰를 작성하셨습니다. 리뷰는 수정만 가능합니다.' },
        { status: 409 }
      );
    }

    // 리뷰 생성
    const { data: review, error: insertError } = await supabase
      .from('reviews')
      .insert({
        user_id: user.id,
        product_id: productId,
        child_id: childId,
        start_age_month: startAgeMonth,
        end_age_month: endAgeMonth,
        rating,
        comment: comment || null,
        pros: pros || null,
        cons: cons || null,
      })
      .select()
      .single();

    if (insertError) {
      console.error('Review insert error:', insertError);
      return NextResponse.json(
        { error: '리뷰 작성에 실패했습니다' },
        { status: 500 }
      );
    }

    return NextResponse.json({ review }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: '요청을 처리할 수 없습니다' },
      { status: 400 }
    );
  }
}
