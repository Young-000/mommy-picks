-- 가격 알림 테이블
CREATE TABLE IF NOT EXISTS public.price_alerts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    target_price INTEGER NOT NULL,
    current_lowest_price INTEGER,
    is_active BOOLEAN DEFAULT TRUE,
    notification_sent BOOLEAN DEFAULT FALSE,
    notification_sent_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    -- 비로그인 사용자를 위한 이메일 필드
    email VARCHAR(255),
    -- 제약조건: user_id 또는 email 중 하나는 필수
    CONSTRAINT price_alert_contact CHECK (user_id IS NOT NULL OR email IS NOT NULL)
);

-- 인덱스
CREATE INDEX IF NOT EXISTS idx_price_alerts_product
ON price_alerts(product_id, is_active);

CREATE INDEX IF NOT EXISTS idx_price_alerts_user
ON price_alerts(user_id, is_active);

CREATE INDEX IF NOT EXISTS idx_price_alerts_active
ON price_alerts(is_active, notification_sent);

-- RLS 정책
ALTER TABLE price_alerts ENABLE ROW LEVEL SECURITY;

-- 로그인 사용자: 본인 알림만 조회/수정 가능
CREATE POLICY "Users can view own price alerts"
ON price_alerts FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert price alerts"
ON price_alerts FOR INSERT
WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Users can update own price alerts"
ON price_alerts FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own price alerts"
ON price_alerts FOR DELETE
USING (auth.uid() = user_id);

-- 트리거
CREATE TRIGGER price_alerts_updated_at
BEFORE UPDATE ON price_alerts
FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- 코멘트
COMMENT ON TABLE price_alerts IS '가격 알림 설정';
COMMENT ON COLUMN price_alerts.target_price IS '목표 가격 (이 가격 이하가 되면 알림)';
COMMENT ON COLUMN price_alerts.current_lowest_price IS '알림 설정 당시 최저가';
COMMENT ON COLUMN price_alerts.notification_sent IS '알림 발송 여부';
