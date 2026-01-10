import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/data/datasources/supabase/server';

/**
 * 가격 알림 목록 조회
 * GET /api/price-alerts
 */
export async function GET() {
  try {
    const supabase = await createServerSupabaseClient();

    // 현재 사용자 확인
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: '로그인이 필요합니다' },
        { status: 401 }
      );
    }

    // 사용자의 가격 알림 목록 조회
    const { data: alerts, error } = await supabase
      .from('price_alerts')
      .select(`
        id,
        target_price,
        current_lowest_price,
        is_active,
        notification_sent,
        notification_sent_at,
        created_at,
        products (
          id,
          name,
          brand,
          image_url,
          lowest_price
        )
      `)
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('[PriceAlerts] Query error:', error);
      return NextResponse.json(
        { error: '알림 목록을 불러올 수 없습니다' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      count: alerts?.length || 0,
      alerts: alerts || [],
    });
  } catch (error) {
    console.error('[PriceAlerts] Error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * 가격 알림 설정
 * POST /api/price-alerts
 * Body: { productId, targetPrice, email? }
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient();
    const body = await request.json();

    const { productId, targetPrice, email } = body;

    // 필수 필드 검증
    if (!productId || !targetPrice) {
      return NextResponse.json(
        { error: 'productId와 targetPrice가 필요합니다' },
        { status: 400 }
      );
    }

    if (targetPrice <= 0) {
      return NextResponse.json(
        { error: '유효한 가격을 입력해주세요' },
        { status: 400 }
      );
    }

    // 현재 사용자 확인 (선택적)
    const { data: { user } } = await supabase.auth.getUser();

    // 로그인하지 않은 경우 이메일 필수
    if (!user && !email) {
      return NextResponse.json(
        { error: '로그인하거나 이메일을 입력해주세요' },
        { status: 400 }
      );
    }

    // 제품 존재 확인 및 현재 최저가 조회
    const { data: product, error: productError } = await supabase
      .from('products')
      .select('id, name, lowest_price')
      .eq('id', productId)
      .single();

    if (productError || !product) {
      return NextResponse.json(
        { error: '제품을 찾을 수 없습니다' },
        { status: 404 }
      );
    }

    // 기존 알림 확인 (중복 방지)
    // Supabase query builder는 immutable이므로 결과를 재할당해야 함
    let existingQuery = supabase
      .from('price_alerts')
      .select('id')
      .eq('product_id', productId)
      .eq('is_active', true);

    if (user) {
      existingQuery = existingQuery.eq('user_id', user.id);
    } else if (email) {
      existingQuery = existingQuery.eq('email', email);
    }

    const { data: existing } = await existingQuery.maybeSingle();

    if (existing) {
      // 기존 알림 업데이트
      const { error: updateError } = await supabase
        .from('price_alerts')
        .update({
          target_price: targetPrice,
          current_lowest_price: product.lowest_price,
          notification_sent: false,
        })
        .eq('id', existing.id);

      if (updateError) {
        console.error('[PriceAlerts] Update error:', updateError);
        return NextResponse.json(
          { error: '알림 업데이트에 실패했습니다' },
          { status: 500 }
        );
      }

      return NextResponse.json({
        success: true,
        message: '가격 알림이 업데이트되었습니다',
        alertId: existing.id,
        updated: true,
      });
    }

    // 새 알림 생성
    const { data: newAlert, error: insertError } = await supabase
      .from('price_alerts')
      .insert({
        user_id: user?.id || null,
        product_id: productId,
        target_price: targetPrice,
        current_lowest_price: product.lowest_price,
        email: !user ? email : null,
      })
      .select('id')
      .single();

    if (insertError) {
      console.error('[PriceAlerts] Insert error:', insertError);
      return NextResponse.json(
        { error: '알림 설정에 실패했습니다' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: '가격 알림이 설정되었습니다',
      alertId: newAlert.id,
      productName: product.name,
      targetPrice,
      currentLowestPrice: product.lowest_price,
    });
  } catch (error) {
    console.error('[PriceAlerts] POST Error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * 가격 알림 삭제
 * DELETE /api/price-alerts?id=xxx
 */
export async function DELETE(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient();
    const { searchParams } = new URL(request.url);
    const alertId = searchParams.get('id');

    if (!alertId) {
      return NextResponse.json(
        { error: '알림 ID가 필요합니다' },
        { status: 400 }
      );
    }

    // 현재 사용자 확인
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: '로그인이 필요합니다' },
        { status: 401 }
      );
    }

    // 알림 삭제 (본인 것만)
    const { error: deleteError } = await supabase
      .from('price_alerts')
      .delete()
      .eq('id', alertId)
      .eq('user_id', user.id);

    if (deleteError) {
      console.error('[PriceAlerts] Delete error:', deleteError);
      return NextResponse.json(
        { error: '알림 삭제에 실패했습니다' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: '가격 알림이 삭제되었습니다',
    });
  } catch (error) {
    console.error('[PriceAlerts] DELETE Error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
