import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/data/datasources/supabase/server';
import { withRateLimit } from '@/lib/rate-limit';

// GET: 내 알림 목록 조회
export async function GET(request: NextRequest) {
  const rateLimit = withRateLimit(request, 'search');
  if (!rateLimit.allowed) {
    return rateLimit.response;
  }

  const supabase = await createServerSupabaseClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json(
      { error: '로그인이 필요합니다' },
      { status: 401, headers: rateLimit.headers }
    );
  }

  const { searchParams } = new URL(request.url);
  const unreadOnly = searchParams.get('unread') === 'true';
  const page = parseInt(searchParams.get('page') || '1', 10);
  const limit = parseInt(searchParams.get('limit') || '20', 10);
  const offset = (page - 1) * limit;

  let query = supabase
    .from('notifications')
    .select('*', { count: 'exact' })
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  if (unreadOnly) {
    query = query.eq('is_read', false);
  }

  query = query.range(offset, offset + limit - 1);

  const { data: notifications, error, count } = await query;

  if (error) {
    return NextResponse.json(
      { error: '알림 조회에 실패했습니다' },
      { status: 500, headers: rateLimit.headers }
    );
  }

  // 읽지 않은 알림 수
  const { count: unreadCount } = await supabase
    .from('notifications')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', user.id)
    .eq('is_read', false);

  return NextResponse.json({
    notifications: notifications || [],
    unreadCount: unreadCount || 0,
    pagination: {
      page,
      limit,
      total: count || 0,
      totalPages: count ? Math.ceil(count / limit) : 0,
    },
  }, { headers: rateLimit.headers });
}

// PATCH: 알림 읽음 처리
export async function PATCH(request: NextRequest) {
  const rateLimit = withRateLimit(request, 'write');
  if (!rateLimit.allowed) {
    return rateLimit.response;
  }

  const supabase = await createServerSupabaseClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json(
      { error: '로그인이 필요합니다' },
      { status: 401, headers: rateLimit.headers }
    );
  }

  try {
    const body = await request.json();
    const { notificationId, markAll } = body;

    if (markAll) {
      // 전체 읽음 처리
      const { error } = await supabase
        .from('notifications')
        .update({ is_read: true, read_at: new Date().toISOString() })
        .eq('user_id', user.id)
        .eq('is_read', false);

      if (error) throw error;

      return NextResponse.json(
        { success: true, message: '모든 알림을 읽음 처리했습니다' },
        { headers: rateLimit.headers }
      );
    }

    if (notificationId) {
      // 단일 알림 읽음 처리
      const { error } = await supabase
        .from('notifications')
        .update({ is_read: true, read_at: new Date().toISOString() })
        .eq('id', notificationId)
        .eq('user_id', user.id);

      if (error) throw error;

      return NextResponse.json(
        { success: true },
        { headers: rateLimit.headers }
      );
    }

    return NextResponse.json(
      { error: 'notificationId 또는 markAll이 필요합니다' },
      { status: 400, headers: rateLimit.headers }
    );
  } catch {
    return NextResponse.json(
      { error: '알림 업데이트에 실패했습니다' },
      { status: 500, headers: rateLimit.headers }
    );
  }
}
