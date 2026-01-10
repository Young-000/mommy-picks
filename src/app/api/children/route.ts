import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/data/datasources/supabase/server';

interface Child {
  id: string;
  user_id: string;
  nickname: string;
  birth_month: string;
  created_at: string;
}

// GET: 내 아이 목록 조회
export async function GET() {
  const supabase = await createServerSupabaseClient();

  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json(
      { error: '로그인이 필요합니다' },
      { status: 401 }
    );
  }

  const { data: children, error } = await supabase
    .from('children')
    .select('*')
    .eq('user_id', user.id)
    .order('birth_month', { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // 월령 계산 추가 (일(day)까지 고려한 정확한 계산)
  const childrenWithAge = (children as Child[]).map((child: Child) => {
    const birthDate = new Date(child.birth_month);
    const now = new Date();

    // 기본 월 차이 계산
    let months = (now.getFullYear() - birthDate.getFullYear()) * 12 +
      (now.getMonth() - birthDate.getMonth());

    // 아직 해당 월의 생일이 지나지 않았으면 1개월 감소
    if (now.getDate() < birthDate.getDate()) {
      months -= 1;
    }

    return {
      ...child,
      ageInMonths: Math.max(0, months),
    };
  });

  return NextResponse.json({ children: childrenWithAge });
}

// POST: 아이 등록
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
    const { nickname, birthMonth } = body;

    if (!nickname || !birthMonth) {
      return NextResponse.json(
        { error: '아이 이름과 생년월을 입력해주세요' },
        { status: 400 }
      );
    }

    // 날짜 형식 검증 (YYYY-MM 형식 권장)
    const dateRegex = /^\d{4}-\d{2}(-\d{2})?$/;
    if (!dateRegex.test(birthMonth)) {
      return NextResponse.json(
        { error: '생년월은 YYYY-MM 형식으로 입력해주세요' },
        { status: 400 }
      );
    }

    // 날짜 유효성 검사
    const birthDate = new Date(birthMonth);
    if (isNaN(birthDate.getTime())) {
      return NextResponse.json(
        { error: '유효한 생년월을 입력해주세요' },
        { status: 400 }
      );
    }

    const now = new Date();

    // 미래 날짜 체크
    if (birthDate > now) {
      return NextResponse.json(
        { error: '생년월은 현재보다 이전이어야 합니다' },
        { status: 400 }
      );
    }

    // 너무 오래된 날짜 체크 (12년 이상)
    const maxAge = new Date();
    maxAge.setFullYear(maxAge.getFullYear() - 12);
    if (birthDate < maxAge) {
      return NextResponse.json(
        { error: '12세 이하 아이만 등록할 수 있습니다' },
        { status: 400 }
      );
    }

    const { data: child, error: insertError } = await supabase
      .from('children')
      .insert({
        user_id: user.id,
        nickname,
        birth_month: birthMonth,
      })
      .select()
      .single();

    if (insertError) {
      console.error('Child insert error:', insertError);
      return NextResponse.json(
        { error: '아이 등록에 실패했습니다' },
        { status: 500 }
      );
    }

    return NextResponse.json({ child }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: '요청을 처리할 수 없습니다' },
      { status: 400 }
    );
  }
}
