/**
 * 성능 모니터링 및 에러 추적
 * - Web Vitals 수집
 * - 에러 로깅
 * - API 응답 시간 측정
 */

// ============================================
// 타입 정의
// ============================================

export interface PerformanceMetric {
  name: string;
  value: number;
  rating: 'good' | 'needs-improvement' | 'poor';
  timestamp: number;
  path?: string;
}

export interface ErrorLog {
  message: string;
  stack?: string;
  context?: Record<string, unknown>;
  timestamp: number;
  severity: 'error' | 'warning' | 'info';
}

export interface APIMetric {
  endpoint: string;
  method: string;
  statusCode: number;
  duration: number;
  timestamp: number;
}

// ============================================
// 메트릭 저장소
// ============================================

class MetricsStore {
  private metrics: PerformanceMetric[] = [];
  private errors: ErrorLog[] = [];
  private apiMetrics: APIMetric[] = [];
  private readonly maxItems = 1000;

  addMetric(metric: PerformanceMetric): void {
    this.metrics.push(metric);
    if (this.metrics.length > this.maxItems) {
      this.metrics = this.metrics.slice(-this.maxItems);
    }
  }

  addError(error: ErrorLog): void {
    this.errors.push(error);
    if (this.errors.length > this.maxItems) {
      this.errors = this.errors.slice(-this.maxItems);
    }
  }

  addAPIMetric(metric: APIMetric): void {
    this.apiMetrics.push(metric);
    if (this.apiMetrics.length > this.maxItems) {
      this.apiMetrics = this.apiMetrics.slice(-this.maxItems);
    }
  }

  getMetrics(): PerformanceMetric[] {
    return [...this.metrics];
  }

  getErrors(): ErrorLog[] {
    return [...this.errors];
  }

  getAPIMetrics(): APIMetric[] {
    return [...this.apiMetrics];
  }

  getSummary(): {
    totalMetrics: number;
    totalErrors: number;
    totalAPIRequests: number;
    avgAPIResponseTime: number;
    errorRate: number;
  } {
    const avgAPIResponseTime = this.apiMetrics.length > 0
      ? this.apiMetrics.reduce((sum, m) => sum + m.duration, 0) / this.apiMetrics.length
      : 0;

    const errorRate = this.apiMetrics.length > 0
      ? this.apiMetrics.filter(m => m.statusCode >= 400).length / this.apiMetrics.length
      : 0;

    return {
      totalMetrics: this.metrics.length,
      totalErrors: this.errors.length,
      totalAPIRequests: this.apiMetrics.length,
      avgAPIResponseTime: Math.round(avgAPIResponseTime),
      errorRate: Math.round(errorRate * 100) / 100,
    };
  }

  clear(): void {
    this.metrics = [];
    this.errors = [];
    this.apiMetrics = [];
  }
}

// 싱글톤 인스턴스
export const metricsStore = new MetricsStore();

// ============================================
// Web Vitals 수집
// ============================================

export function reportWebVitals(metric: {
  name: string;
  value: number;
  id: string;
  label: string;
}): void {
  const rating = getMetricRating(metric.name, metric.value);

  metricsStore.addMetric({
    name: metric.name,
    value: metric.value,
    rating,
    timestamp: Date.now(),
    path: typeof window !== 'undefined' ? window.location.pathname : undefined,
  });

  // 콘솔 로깅 (개발 환경)
  if (process.env.NODE_ENV === 'development') {
    console.log(`[WebVital] ${metric.name}: ${metric.value} (${rating})`);
  }

  // 외부 분석 서비스 전송 (Vercel Analytics, Google Analytics 등)
  if (typeof window !== 'undefined' && 'sendBeacon' in navigator) {
    // Vercel Analytics는 자동으로 수집됨
    // 필요시 커스텀 엔드포인트로 전송 가능
  }
}

function getMetricRating(name: string, value: number): 'good' | 'needs-improvement' | 'poor' {
  const thresholds: Record<string, [number, number]> = {
    LCP: [2500, 4000],    // Largest Contentful Paint
    FID: [100, 300],      // First Input Delay
    CLS: [0.1, 0.25],     // Cumulative Layout Shift
    FCP: [1800, 3000],    // First Contentful Paint
    TTFB: [800, 1800],    // Time to First Byte
    INP: [200, 500],      // Interaction to Next Paint
  };

  const [good, poor] = thresholds[name] || [1000, 3000];

  if (value <= good) return 'good';
  if (value <= poor) return 'needs-improvement';
  return 'poor';
}

// ============================================
// 에러 로깅
// ============================================

export function logError(
  error: Error | string,
  context?: Record<string, unknown>,
  severity: 'error' | 'warning' | 'info' = 'error'
): void {
  const errorLog: ErrorLog = {
    message: error instanceof Error ? error.message : error,
    stack: error instanceof Error ? error.stack : undefined,
    context,
    timestamp: Date.now(),
    severity,
  };

  metricsStore.addError(errorLog);

  // 콘솔 출력
  if (severity === 'error') {
    console.error('[Error]', errorLog.message, context);
  } else if (severity === 'warning') {
    console.warn('[Warning]', errorLog.message, context);
  }

  // Sentry 등 외부 서비스 연동 (설정 시)
  if (process.env.SENTRY_DSN && typeof window !== 'undefined') {
    // Sentry.captureException(error, { extra: context });
  }
}

// ============================================
// API 응답 시간 측정
// ============================================

export function measureAPICall<T>(
  endpoint: string,
  method: string,
  fn: () => Promise<T>
): Promise<T> {
  const start = performance.now();

  return fn()
    .then((result) => {
      const duration = performance.now() - start;
      metricsStore.addAPIMetric({
        endpoint,
        method,
        statusCode: 200,
        duration,
        timestamp: Date.now(),
      });
      return result;
    })
    .catch((error) => {
      const duration = performance.now() - start;
      metricsStore.addAPIMetric({
        endpoint,
        method,
        statusCode: error.status || 500,
        duration,
        timestamp: Date.now(),
      });
      throw error;
    });
}

// ============================================
// 모니터링 대시보드용 API
// ============================================

export function getMonitoringData(): {
  summary: ReturnType<typeof metricsStore.getSummary>;
  recentMetrics: PerformanceMetric[];
  recentErrors: ErrorLog[];
  recentAPIMetrics: APIMetric[];
} {
  return {
    summary: metricsStore.getSummary(),
    recentMetrics: metricsStore.getMetrics().slice(-50),
    recentErrors: metricsStore.getErrors().slice(-20),
    recentAPIMetrics: metricsStore.getAPIMetrics().slice(-100),
  };
}

// ============================================
// 초기화 (클라이언트 사이드)
// ============================================

export function initMonitoring(): void {
  if (typeof window === 'undefined') return;

  // 전역 에러 핸들러
  window.onerror = (message, source, lineno, colno, error) => {
    logError(error || String(message), {
      source,
      lineno,
      colno,
    });
  };

  // Unhandled Promise Rejection
  window.onunhandledrejection = (event) => {
    logError(event.reason, { type: 'unhandledrejection' });
  };

  // Performance Observer (LCP, FID, CLS)
  if ('PerformanceObserver' in window) {
    try {
      // LCP
      const lcpObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const lastEntry = entries[entries.length - 1];
        reportWebVitals({
          name: 'LCP',
          value: lastEntry.startTime,
          id: 'lcp',
          label: 'web-vital',
        });
      });
      lcpObserver.observe({ type: 'largest-contentful-paint', buffered: true });

      // FCP
      const fcpObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const fcpEntry = entries.find(e => e.name === 'first-contentful-paint');
        if (fcpEntry) {
          reportWebVitals({
            name: 'FCP',
            value: fcpEntry.startTime,
            id: 'fcp',
            label: 'web-vital',
          });
        }
      });
      fcpObserver.observe({ type: 'paint', buffered: true });
    } catch {
      // PerformanceObserver not supported
    }
  }
}
