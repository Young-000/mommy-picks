import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/data/datasources/supabase/server';

// GET: 현재 로그인 사용자 정보 조회
export async function GET() {
  const supabase = await createServerSupabaseClient();

  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json(
      { user: null },
      { status: 200 }
    );
  }

  // 사용자 프로필 정보 조회
  const { data: profile, error: profileError } = await supabase
    .from('users')
    .select('*')
    .eq('id', user.id)
    .single();

  if (profileError) {
    // 프로필이 없으면 기본 정보 생성
    const { data: newProfile, error: createError } = await supabase
      .from('users')
      .insert({
        id: user.id,
        email: user.email!,
        nickname: user.email!.split('@')[0],
      })
      .select()
      .single();

    if (createError) {
      console.error('Profile create error:', createError);
      return NextResponse.json(
        { user: { id: user.id, email: user.email } },
        { status: 200 }
      );
    }

    return NextResponse.json({ user: newProfile });
  }

  return NextResponse.json({ user: profile });
}
