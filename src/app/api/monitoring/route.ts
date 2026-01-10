import { NextRequest, NextResponse } from 'next/server';
import { getMonitoringData } from '@/lib/monitoring';
import { withRateLimit } from '@/lib/rate-limit';

/**
 * 모니터링 데이터 API
 * GET /api/monitoring - 성능 메트릭 및 에러 로그 조회
 */
export async function GET(request: NextRequest) {
  const rateLimit = withRateLimit(request, 'default');
  if (!rateLimit.allowed) {
    return rateLimit.response;
  }

  // 간단한 인증 (프로덕션에서는 더 강화 필요)
  const authHeader = request.headers.get('x-monitoring-key');
  const monitoringKey = process.env.MONITORING_API_KEY;

  if (monitoringKey && authHeader !== monitoringKey) {
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401, headers: rateLimit.headers }
    );
  }

  try {
    const data = getMonitoringData();

    return NextResponse.json({
      success: true,
      data,
      timestamp: new Date().toISOString(),
    }, { headers: rateLimit.headers });
  } catch (error) {
    console.error('[Monitoring API] Error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500, headers: rateLimit.headers }
    );
  }
}
