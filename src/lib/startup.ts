/**
 * 애플리케이션 시작 시 환경변수 및 설정 검증
 */

import { naverShoppingAPI } from '@/data/external/naver-shopping';
import { coupangAPI } from '@/data/external/coupang-api';
import { danawaAPI } from '@/data/external/danawa-api';
import { publicDataAPI } from '@/data/external/public-data-api';
import { communityTrends } from '@/data/external/community-trends';

interface ConfigStatus {
  name: string;
  configured: boolean;
  requiredEnvVars: string[];
  status: 'ok' | 'warning' | 'error';
  message: string;
}

/**
 * 모든 외부 서비스 설정 상태 확인
 */
export function checkAllConfigurations(): ConfigStatus[] {
  const configs: ConfigStatus[] = [];

  // Supabase
  const supabaseConfigured =
    !!process.env.NEXT_PUBLIC_SUPABASE_URL &&
    !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  configs.push({
    name: 'Supabase',
    configured: supabaseConfigured,
    requiredEnvVars: ['NEXT_PUBLIC_SUPABASE_URL', 'NEXT_PUBLIC_SUPABASE_ANON_KEY'],
    status: supabaseConfigured ? 'ok' : 'error',
    message: supabaseConfigured
      ? '데이터베이스 연결 준비됨'
      : '⚠️ Supabase 설정 필요 - 앱이 작동하지 않습니다',
  });

  // 네이버 쇼핑 API
  const naverConfigured = naverShoppingAPI.isConfigured();
  configs.push({
    name: '네이버 쇼핑 API',
    configured: naverConfigured,
    requiredEnvVars: ['NAVER_CLIENT_ID', 'NAVER_CLIENT_SECRET'],
    status: naverConfigured ? 'ok' : 'warning',
    message: naverConfigured
      ? '가격 비교 활성화됨 (일 25,000건 제한)'
      : '미설정 - 네이버 가격 비교 비활성화',
  });

  // 쿠팡 API
  const coupangConfigured = coupangAPI.isConfigured();
  configs.push({
    name: '쿠팡 파트너스 API',
    configured: coupangConfigured,
    requiredEnvVars: ['COUPANG_ACCESS_KEY', 'COUPANG_SECRET_KEY', 'COUPANG_PARTNER_ID'],
    status: coupangConfigured ? 'ok' : 'warning',
    message: coupangConfigured
      ? '쿠팡 가격 비교 활성화됨'
      : '미설정 - 쿠팡 가격 비교 비활성화',
  });

  // 다나와 API
  const danawaConfigured = danawaAPI.isConfigured();
  configs.push({
    name: '다나와 API',
    configured: danawaConfigured,
    requiredEnvVars: ['DANAWA_ENABLED'],
    status: danawaConfigured ? 'ok' : 'warning',
    message: danawaConfigured
      ? '다나와 가격 비교 활성화됨'
      : '미설정 - 다나와 가격 비교 비활성화',
  });

  // 공공데이터 API (KC인증, 리콜정보)
  const publicDataConfigured = publicDataAPI.isConfigured();
  configs.push({
    name: '공공데이터 API',
    configured: publicDataConfigured,
    requiredEnvVars: ['DATA_GO_KR_API_KEY'],
    status: publicDataConfigured ? 'ok' : 'warning',
    message: publicDataConfigured
      ? 'KC인증/리콜정보 조회 활성화됨'
      : '미설정 - 기본 안전정보만 제공',
  });

  // 커뮤니티 트렌드 (네이버 카페/데이터랩)
  const communityConfigured = communityTrends.isConfigured();
  configs.push({
    name: '커뮤니티 트렌드',
    configured: communityConfigured,
    requiredEnvVars: ['NAVER_CAFE_API_KEY', 'NAVER_DATALAB_API_KEY'],
    status: communityConfigured ? 'ok' : 'warning',
    message: communityConfigured
      ? '실시간 맘카페 트렌드 수집 활성화됨'
      : '미설정 - 기본 트렌드 데이터 사용',
  });

  return configs;
}

/**
 * 시작 시 설정 상태 로깅
 */
export function logStartupStatus(): void {
  const configs = checkAllConfigurations();
  const timestamp = new Date().toISOString();

  console.log('\n╔═══════════════════════════════════════════════════════════╗');
  console.log('║            🍼 Mommy Picks - 서비스 시작 상태              ║');
  console.log('╠═══════════════════════════════════════════════════════════╣');
  console.log(`║  시작 시간: ${timestamp}            ║`);
  console.log('╠═══════════════════════════════════════════════════════════╣');

  for (const config of configs) {
    const statusIcon =
      config.status === 'ok' ? '✅' : config.status === 'warning' ? '⚠️' : '❌';
    console.log(`║  ${statusIcon} ${config.name.padEnd(20)} ${config.message.slice(0, 30).padEnd(30)} ║`);
  }

  console.log('╚═══════════════════════════════════════════════════════════╝\n');

  // 심각한 에러가 있으면 경고
  const hasErrors = configs.some((c) => c.status === 'error');
  if (hasErrors) {
    console.error('❌ 필수 설정이 누락되었습니다. .env.local 파일을 확인해주세요.');
  }

  // 가격 비교 소스가 하나도 없으면 경고
  const priceSourcesConfigured = configs
    .filter((c) => ['네이버 쇼핑 API', '쿠팡 파트너스 API', '다나와 API'].includes(c.name))
    .some((c) => c.configured);

  if (!priceSourcesConfigured) {
    console.warn('⚠️ 가격 비교 소스가 설정되지 않았습니다. 가격 비교 기능이 작동하지 않습니다.');
    console.warn('   .env.local.example 파일을 참고하여 API 키를 설정해주세요.');
  }
}

/**
 * API 상태 체크 엔드포인트용 응답 생성
 */
export function getHealthCheckResponse(): {
  status: 'healthy' | 'degraded' | 'unhealthy';
  services: ConfigStatus[];
  timestamp: string;
} {
  const configs = checkAllConfigurations();
  const hasErrors = configs.some((c) => c.status === 'error');
  const hasWarnings = configs.some((c) => c.status === 'warning');

  return {
    status: hasErrors ? 'unhealthy' : hasWarnings ? 'degraded' : 'healthy',
    services: configs,
    timestamp: new Date().toISOString(),
  };
}
