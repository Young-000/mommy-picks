/**
 * API Rate Limiting 구현
 * - 메모리 기반 Rate Limiter
 * - IP 주소별 요청 제한
 * - Sliding Window 알고리즘
 */

interface RateLimitEntry {
  count: number;
  resetTime: number;
}

// 메모리 저장소 (프로덕션에서는 Redis 사용 권장)
const rateLimitStore = new Map<string, RateLimitEntry>();

// 설정
const RATE_LIMIT_CONFIG = {
  // 일반 API 엔드포인트
  default: {
    windowMs: 60 * 1000, // 1분
    maxRequests: 100,    // 분당 100회
  },
  // 인증 관련 (더 엄격)
  auth: {
    windowMs: 60 * 1000,
    maxRequests: 10,     // 분당 10회
  },
  // 검색/조회 (관대)
  search: {
    windowMs: 60 * 1000,
    maxRequests: 200,    // 분당 200회
  },
  // 쓰기 작업 (중간)
  write: {
    windowMs: 60 * 1000,
    maxRequests: 30,     // 분당 30회
  },
};

export type RateLimitType = keyof typeof RATE_LIMIT_CONFIG;

interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  resetTime: number;
  retryAfter?: number;
}

/**
 * Rate Limit 체크
 */
export function checkRateLimit(
  identifier: string,
  type: RateLimitType = 'default'
): RateLimitResult {
  const config = RATE_LIMIT_CONFIG[type];
  const now = Date.now();
  const key = `${type}:${identifier}`;

  // 기존 엔트리 조회
  let entry = rateLimitStore.get(key);

  // 윈도우가 만료되었거나 없으면 새로 생성
  if (!entry || now > entry.resetTime) {
    entry = {
      count: 0,
      resetTime: now + config.windowMs,
    };
  }

  // 요청 카운트 증가
  entry.count++;
  rateLimitStore.set(key, entry);

  const remaining = Math.max(0, config.maxRequests - entry.count);
  const success = entry.count <= config.maxRequests;

  return {
    success,
    limit: config.maxRequests,
    remaining,
    resetTime: entry.resetTime,
    retryAfter: success ? undefined : Math.ceil((entry.resetTime - now) / 1000),
  };
}

/**
 * IP 주소 추출 헬퍼
 */
export function getClientIP(request: Request): string {
  // Vercel/Cloudflare 등 프록시 환경
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }

  const realIP = request.headers.get('x-real-ip');
  if (realIP) {
    return realIP;
  }

  // 기본값 (로컬 개발)
  return '127.0.0.1';
}

/**
 * Rate Limit 미들웨어 (API Route에서 사용)
 */
export function withRateLimit(
  request: Request,
  type: RateLimitType = 'default'
): { allowed: boolean; headers: Record<string, string>; response?: Response } {
  const ip = getClientIP(request);
  const result = checkRateLimit(ip, type);

  const headers: Record<string, string> = {
    'X-RateLimit-Limit': result.limit.toString(),
    'X-RateLimit-Remaining': result.remaining.toString(),
    'X-RateLimit-Reset': result.resetTime.toString(),
  };

  if (!result.success) {
    headers['Retry-After'] = result.retryAfter?.toString() || '60';

    return {
      allowed: false,
      headers,
      response: new Response(
        JSON.stringify({
          error: 'Too Many Requests',
          message: '요청이 너무 많습니다. 잠시 후 다시 시도해주세요.',
          retryAfter: result.retryAfter,
        }),
        {
          status: 429,
          headers: {
            'Content-Type': 'application/json',
            ...headers,
          },
        }
      ),
    };
  }

  return { allowed: true, headers };
}

/**
 * 만료된 엔트리 정리 (메모리 관리)
 */
export function cleanupExpiredEntries(): number {
  const now = Date.now();
  let cleaned = 0;

  for (const [key, entry] of rateLimitStore.entries()) {
    if (now > entry.resetTime) {
      rateLimitStore.delete(key);
      cleaned++;
    }
  }

  return cleaned;
}

// 5분마다 자동 정리
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    cleanupExpiredEntries();
  }, 5 * 60 * 1000);
}
