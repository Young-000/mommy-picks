/**
 * 구조화된 로깅 시스템
 * - JSON 형식 로그 (프로덕션)
 * - 읽기 쉬운 형식 (개발)
 * - 컨텍스트 추가
 * - 로그 레벨 지원
 */

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LogContext {
  [key: string]: unknown;
}

interface LogEntry {
  timestamp: string;
  level: LogLevel;
  event: string;
  message?: string;
  context?: LogContext;
  duration?: number;
  error?: {
    message: string;
    stack?: string;
    code?: string;
  };
}

class Logger {
  private readonly isDevelopment = process.env.NODE_ENV === 'development';
  private readonly minLevel: LogLevel;

  constructor() {
    this.minLevel = (process.env.LOG_LEVEL as LogLevel) || 'info';
  }

  private shouldLog(level: LogLevel): boolean {
    const levels: LogLevel[] = ['debug', 'info', 'warn', 'error'];
    return levels.indexOf(level) >= levels.indexOf(this.minLevel);
  }

  private formatEntry(entry: LogEntry): string {
    if (this.isDevelopment) {
      // 개발 환경: 읽기 쉬운 형식
      const levelEmoji = {
        debug: '🔍',
        info: 'ℹ️',
        warn: '⚠️',
        error: '❌',
      }[entry.level];

      let output = `${levelEmoji} [${entry.event}]`;
      if (entry.message) output += ` ${entry.message}`;
      if (entry.duration) output += ` (${entry.duration}ms)`;
      if (entry.context && Object.keys(entry.context).length > 0) {
        output += `\n   ${JSON.stringify(entry.context, null, 2).replace(/\n/g, '\n   ')}`;
      }
      if (entry.error) {
        output += `\n   Error: ${entry.error.message}`;
        if (entry.error.stack) output += `\n   ${entry.error.stack.split('\n').slice(1, 4).join('\n   ')}`;
      }
      return output;
    } else {
      // 프로덕션: JSON 형식
      return JSON.stringify(entry);
    }
  }

  private log(level: LogLevel, event: string, data?: LogContext | string, error?: Error): void {
    if (!this.shouldLog(level)) return;

    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      event,
    };

    if (typeof data === 'string') {
      entry.message = data;
    } else if (data) {
      entry.context = data;
      if (data.message && typeof data.message === 'string') {
        entry.message = data.message;
      }
      if (data.duration && typeof data.duration === 'number') {
        entry.duration = data.duration;
      }
    }

    if (error) {
      entry.error = {
        message: error.message,
        stack: error.stack,
        code: (error as NodeJS.ErrnoException).code,
      };
    }

    const output = this.formatEntry(entry);

    switch (level) {
      case 'debug':
        console.debug(output);
        break;
      case 'info':
        console.info(output);
        break;
      case 'warn':
        console.warn(output);
        break;
      case 'error':
        console.error(output);
        break;
    }
  }

  debug(event: string, data?: LogContext | string): void {
    this.log('debug', event, data);
  }

  info(event: string, data?: LogContext | string): void {
    this.log('info', event, data);
  }

  warn(event: string, data?: LogContext | string): void {
    this.log('warn', event, data);
  }

  error(event: string, data?: LogContext | string, error?: Error): void {
    this.log('error', event, data, error);
  }

  /**
   * API 호출 로깅 헬퍼
   */
  apiCall(
    source: string,
    endpoint: string,
    status: 'start' | 'success' | 'error',
    data?: LogContext
  ): void {
    const event = `api_${source}_${status}`;
    this.log(status === 'error' ? 'error' : 'info', event, {
      endpoint,
      ...data,
    });
  }

  /**
   * 타이밍 측정 헬퍼
   */
  async measure<T>(
    event: string,
    fn: () => Promise<T>,
    context?: LogContext
  ): Promise<T> {
    const start = performance.now();
    try {
      const result = await fn();
      const duration = Math.round(performance.now() - start);
      this.info(`${event}_success`, { ...context, duration });
      return result;
    } catch (error) {
      const duration = Math.round(performance.now() - start);
      this.error(`${event}_error`, { ...context, duration }, error as Error);
      throw error;
    }
  }

  /**
   * 캐시 히트/미스 로깅
   */
  cache(key: string, hit: boolean, ttl?: number): void {
    this.debug('cache_access', {
      key,
      hit,
      ttl,
    });
  }

  /**
   * Rate Limit 로깅
   */
  rateLimit(source: string, remaining: number, limit: number): void {
    if (remaining < limit * 0.1) {
      this.warn('rate_limit_low', {
        source,
        remaining,
        limit,
        percentRemaining: Math.round((remaining / limit) * 100),
      });
    }
  }

  /**
   * 데이터 수집 로깅
   */
  dataCollection(source: string, count: number, category?: string): void {
    this.info('data_collected', {
      source,
      count,
      category,
    });
  }
}

// 싱글톤 인스턴스
export const logger = new Logger();

// 타입 익스포트
export type { LogLevel, LogContext, LogEntry };
