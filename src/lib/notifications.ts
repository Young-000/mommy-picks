/**
 * 알림 시스템
 * - 가격 하락 알림
 * - 이메일/푸시 알림 발송
 * - 알림 기록 관리
 */

import { createServerSupabaseClient } from '@/data/datasources/supabase/server';

// 알림 유형
export type NotificationType =
  | 'price_drop'      // 가격 하락
  | 'price_alert'     // 목표가 도달
  | 'new_review'      // 새 리뷰
  | 'review_reply'    // 리뷰 댓글
  | 'trend_alert'     // 트렌드 알림
  | 'system';         // 시스템 알림

export interface NotificationPayload {
  type: NotificationType;
  userId: string;
  title: string;
  body: string;
  data?: {
    productId?: string;
    productName?: string;
    oldPrice?: number;
    newPrice?: number;
    discountPercent?: number;
    link?: string;
  };
}

export interface NotificationResult {
  success: boolean;
  channels: {
    database: boolean;
    email: boolean;
    push: boolean;
  };
  error?: string;
}

// 이메일 서비스 설정 (Resend, SendGrid 등)
const EMAIL_API_KEY = process.env.EMAIL_API_KEY;
const EMAIL_FROM = process.env.EMAIL_FROM || 'noreply@mommypicks.kr';
const EMAIL_ENABLED = process.env.EMAIL_ENABLED === 'true';

// 푸시 알림 설정 (Firebase 등)
const PUSH_ENABLED = process.env.PUSH_ENABLED === 'true';

/**
 * 알림 발송 (통합)
 */
export async function sendNotification(
  payload: NotificationPayload
): Promise<NotificationResult> {
  const result: NotificationResult = {
    success: false,
    channels: {
      database: false,
      email: false,
      push: false,
    },
  };

  try {
    // 1. DB에 알림 기록 저장 (항상 수행)
    result.channels.database = await saveNotificationToDb(payload);

    // 2. 사용자 알림 설정 확인
    const preferences = await getUserNotificationPreferences(payload.userId);

    // 3. 이메일 발송
    if (EMAIL_ENABLED && preferences.emailEnabled) {
      result.channels.email = await sendEmailNotification(payload, preferences.email);
    }

    // 4. 푸시 알림 발송
    if (PUSH_ENABLED && preferences.pushEnabled) {
      result.channels.push = await sendPushNotification(payload, preferences.pushToken);
    }

    result.success = result.channels.database;
  } catch (error) {
    console.error('[Notification] Send error:', error);
    result.error = error instanceof Error ? error.message : 'Unknown error';
  }

  return result;
}

/**
 * DB에 알림 저장
 */
async function saveNotificationToDb(payload: NotificationPayload): Promise<boolean> {
  try {
    const supabase = await createServerSupabaseClient();

    const { error } = await supabase.from('notifications').insert({
      user_id: payload.userId,
      type: payload.type,
      title: payload.title,
      body: payload.body,
      data: payload.data || {},
      is_read: false,
    });

    return !error;
  } catch (error) {
    console.error('[Notification] DB save error:', error);
    return false;
  }
}

/**
 * 사용자 알림 설정 조회
 */
async function getUserNotificationPreferences(userId: string): Promise<{
  emailEnabled: boolean;
  pushEnabled: boolean;
  email: string | null;
  pushToken: string | null;
}> {
  try {
    const supabase = await createServerSupabaseClient();

    const { data: user } = await supabase
      .from('users')
      .select('email, notification_email, notification_push, push_token')
      .eq('id', userId)
      .single();

    return {
      emailEnabled: user?.notification_email ?? true,
      pushEnabled: user?.notification_push ?? false,
      email: user?.email || null,
      pushToken: user?.push_token || null,
    };
  } catch {
    return {
      emailEnabled: false,
      pushEnabled: false,
      email: null,
      pushToken: null,
    };
  }
}

/**
 * 이메일 알림 발송
 */
async function sendEmailNotification(
  payload: NotificationPayload,
  email: string | null
): Promise<boolean> {
  if (!email || !EMAIL_API_KEY) return false;

  try {
    // Resend API 사용 예시
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${EMAIL_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: EMAIL_FROM,
        to: email,
        subject: payload.title,
        html: generateEmailHtml(payload),
      }),
    });

    return response.ok;
  } catch (error) {
    console.error('[Notification] Email send error:', error);
    return false;
  }
}

/**
 * 푸시 알림 발송
 */
async function sendPushNotification(
  payload: NotificationPayload,
  pushToken: string | null
): Promise<boolean> {
  if (!pushToken) return false;

  // Firebase Cloud Messaging 예시
  // 실제 구현 시 firebase-admin 사용
  console.log('[Notification] Push notification would be sent to:', pushToken);
  return true;
}

/**
 * 이메일 HTML 생성
 */
function generateEmailHtml(payload: NotificationPayload): string {
  const { type, title, body, data } = payload;

  let extraContent = '';
  if (type === 'price_drop' && data) {
    extraContent = `
      <div style="background: #f0fdf4; padding: 16px; border-radius: 8px; margin: 16px 0;">
        <p style="margin: 0; font-size: 14px; color: #166534;">
          💰 ${data.productName}
        </p>
        <p style="margin: 8px 0 0; font-size: 18px; font-weight: bold; color: #15803d;">
          ${data.oldPrice?.toLocaleString()}원 → ${data.newPrice?.toLocaleString()}원
          <span style="color: #dc2626; font-size: 14px;">
            (-${data.discountPercent}%)
          </span>
        </p>
      </div>
    `;
  }

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <title>${title}</title>
      </head>
      <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: linear-gradient(135deg, #ec4899 0%, #f97316 100%); padding: 24px; border-radius: 12px 12px 0 0;">
          <h1 style="margin: 0; color: white; font-size: 24px;">Mommy Picks</h1>
          <p style="margin: 8px 0 0; color: rgba(255,255,255,0.9); font-size: 14px;">엄마들의 육아용품 바이블</p>
        </div>

        <div style="border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 12px 12px; padding: 24px;">
          <h2 style="margin: 0 0 16px; font-size: 20px; color: #1f2937;">${title}</h2>
          <p style="margin: 0; color: #4b5563; line-height: 1.6;">${body}</p>

          ${extraContent}

          ${data?.link ? `
            <a href="${data.link}" style="display: inline-block; margin-top: 20px; padding: 12px 24px; background: #ec4899; color: white; text-decoration: none; border-radius: 8px; font-weight: 500;">
              자세히 보기 →
            </a>
          ` : ''}
        </div>

        <p style="margin-top: 24px; font-size: 12px; color: #9ca3af; text-align: center;">
          이 메일은 Mommy Picks에서 발송되었습니다.<br>
          알림 설정은 마이페이지에서 변경할 수 있습니다.
        </p>
      </body>
    </html>
  `;
}

/**
 * 가격 하락 알림 생성 및 발송
 */
export async function notifyPriceDrop(
  userId: string,
  productId: string,
  productName: string,
  oldPrice: number,
  newPrice: number
): Promise<NotificationResult> {
  const discountPercent = Math.round(((oldPrice - newPrice) / oldPrice) * 100);

  return sendNotification({
    type: 'price_drop',
    userId,
    title: '🎉 관심 상품 가격 하락!',
    body: `${productName}의 가격이 ${discountPercent}% 하락했습니다.`,
    data: {
      productId,
      productName,
      oldPrice,
      newPrice,
      discountPercent,
      link: `/products/${productId}`,
    },
  });
}

/**
 * 목표가 도달 알림
 */
export async function notifyPriceAlert(
  userId: string,
  productId: string,
  productName: string,
  targetPrice: number,
  currentPrice: number
): Promise<NotificationResult> {
  return sendNotification({
    type: 'price_alert',
    userId,
    title: '🔔 목표가 도달!',
    body: `${productName}이(가) 설정하신 가격(${targetPrice.toLocaleString()}원) 이하로 떨어졌습니다. 현재 ${currentPrice.toLocaleString()}원`,
    data: {
      productId,
      productName,
      newPrice: currentPrice,
      link: `/products/${productId}`,
    },
  });
}

/**
 * 대기 중인 가격 알림 처리
 */
export async function processePriceAlerts(): Promise<{
  processed: number;
  notified: number;
}> {
  const supabase = await createServerSupabaseClient();

  // 활성화된 알림 조회
  const { data: alerts } = await supabase
    .from('price_alerts')
    .select('*, products(name, price)')
    .eq('is_active', true);

  if (!alerts) return { processed: 0, notified: 0 };

  let notified = 0;

  for (const alert of alerts) {
    const currentPrice = (alert.products as { price: number })?.price;
    const productName = (alert.products as { name: string })?.name;

    if (currentPrice && currentPrice <= alert.target_price) {
      // 알림 발송
      await notifyPriceAlert(
        alert.user_id,
        alert.product_id,
        productName || '제품',
        alert.target_price,
        currentPrice
      );

      // 알림 비활성화 (일회성)
      await supabase
        .from('price_alerts')
        .update({ is_active: false, notified_at: new Date().toISOString() })
        .eq('id', alert.id);

      notified++;
    }
  }

  return { processed: alerts.length, notified };
}
