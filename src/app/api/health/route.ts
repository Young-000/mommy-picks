import { NextResponse } from 'next/server';
import { getHealthCheckResponse } from '@/lib/startup';

/**
 * Health Check API
 * 서비스 상태 및 외부 연동 설정 확인
 */
export async function GET() {
  const health = getHealthCheckResponse();

  const statusCode =
    health.status === 'healthy' ? 200 : health.status === 'degraded' ? 200 : 503;

  return NextResponse.json(health, { status: statusCode });
}
