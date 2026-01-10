/**
 * 외부 API 호출을 위한 재시도 및 에러 핸들링 유틸리티
 */

export interface RetryOptions {
  maxRetries?: number;
  delayMs?: number;
  backoffMultiplier?: number;
  onRetry?: (attempt: number, error: Error) => void;
}

const DEFAULT_OPTIONS: Required<RetryOptions> = {
  maxRetries: 3,
  delayMs: 1000,
  backoffMultiplier: 2,
  onRetry: () => {},
};

/**
 * 재시도 로직이 포함된 함수 실행기
 */
export async function withRetry<T>(
  fn: () => Promise<T>,
  options: RetryOptions = {}
): Promise<T> {
  const opts = { ...DEFAULT_OPTIONS, ...options };
  let lastError: Error | null = null;

  for (let attempt = 1; attempt <= opts.maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));

      if (attempt < opts.maxRetries) {
        opts.onRetry(attempt, lastError);

        // 지수 백오프 대기
        const delay = opts.delayMs * Math.pow(opts.backoffMultiplier, attempt - 1);
        await sleep(delay);
      }
    }
  }

  throw lastError;
}

/**
 * 타임아웃이 있는 fetch 래퍼
 */
export async function fetchWithTimeout(
  url: string,
  options: RequestInit & { timeout?: number } = {}
): Promise<Response> {
  const { timeout = 10000, ...fetchOptions } = options;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(url, {
      ...fetchOptions,
      signal: controller.signal,
    });
    return response;
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * 외부 API 호출 래퍼 (재시도 + 타임아웃 + 에러 핸들링)
 */
export async function callExternalAPI<T>(
  url: string,
  options: RequestInit & {
    timeout?: number;
    retryOptions?: RetryOptions;
  } = {}
): Promise<T> {
  const { timeout, retryOptions, ...fetchOptions } = options;

  return withRetry(
    async () => {
      const response = await fetchWithTimeout(url, {
        ...fetchOptions,
        timeout,
      });

      if (!response.ok) {
        const error = new APIError(
          `API request failed: ${response.status} ${response.statusText}`,
          response.status,
          url
        );
        throw error;
      }

      return response.json();
    },
    {
      ...retryOptions,
      onRetry: (attempt, error) => {
        console.warn(
          `[API Retry] Attempt ${attempt} failed for ${url}:`,
          error.message
        );
      },
    }
  );
}

/**
 * API 에러 클래스
 */
export class APIError extends Error {
  constructor(
    message: string,
    public status: number,
    public url: string
  ) {
    super(message);
    this.name = 'APIError';
  }

  toJSON() {
    return {
      name: this.name,
      message: this.message,
      status: this.status,
      url: this.url,
    };
  }
}

/**
 * Rate Limiter - 초당/분당 요청 제한
 */
export class RateLimiter {
  private tokens: number;
  private lastRefill: number;

  constructor(
    private maxTokens: number,
    private refillRate: number, // 초당 토큰 복구량
    private refillInterval: number = 1000 // ms
  ) {
    this.tokens = maxTokens;
    this.lastRefill = Date.now();
  }

  private refill(): void {
    const now = Date.now();
    const elapsed = now - this.lastRefill;
    const tokensToAdd = Math.floor(
      (elapsed / this.refillInterval) * this.refillRate
    );

    if (tokensToAdd > 0) {
      this.tokens = Math.min(this.maxTokens, this.tokens + tokensToAdd);
      this.lastRefill = now;
    }
  }

  async acquire(tokens: number = 1): Promise<boolean> {
    this.refill();

    if (this.tokens >= tokens) {
      this.tokens -= tokens;
      return true;
    }

    // 토큰이 부족하면 대기
    const waitTime = Math.ceil(
      ((tokens - this.tokens) / this.refillRate) * this.refillInterval
    );
    await sleep(waitTime);

    this.refill();
    this.tokens -= tokens;
    return true;
  }

  getAvailableTokens(): number {
    this.refill();
    return this.tokens;
  }
}

// 네이버 API용 Rate Limiter (일일 25,000건 제한 고려, 보수적으로 설정)
export const naverRateLimiter = new RateLimiter(
  100, // 최대 100개 버스트
  10,  // 초당 10개 복구 (분당 600개)
  1000
);

// 유틸리티 함수
function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
