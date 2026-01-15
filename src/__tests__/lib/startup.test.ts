import { getHealthCheckResponse, checkAllConfigurations } from '@/lib/startup';

// External API 모듈 모킹
jest.mock('@/data/external/naver-shopping', () => ({
  naverShoppingAPI: {
    isConfigured: jest.fn(),
  },
}));

jest.mock('@/data/external/coupang-api', () => ({
  coupangAPI: {
    isConfigured: jest.fn(),
  },
}));

jest.mock('@/data/external/danawa-api', () => ({
  danawaAPI: {
    isConfigured: jest.fn(),
  },
}));

jest.mock('@/data/external/public-data-api', () => ({
  publicDataAPI: {
    isConfigured: jest.fn(),
  },
}));

jest.mock('@/data/external/community-trends', () => ({
  communityTrends: {
    isConfigured: jest.fn(),
  },
}));

import { naverShoppingAPI } from '@/data/external/naver-shopping';
import { coupangAPI } from '@/data/external/coupang-api';
import { danawaAPI } from '@/data/external/danawa-api';
import { publicDataAPI } from '@/data/external/public-data-api';
import { communityTrends } from '@/data/external/community-trends';

describe('Startup Module', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    jest.resetModules();
    process.env = { ...originalEnv };

    // 기본값: 모든 외부 API 비설정
    (naverShoppingAPI.isConfigured as jest.Mock).mockReturnValue(false);
    (coupangAPI.isConfigured as jest.Mock).mockReturnValue(false);
    (danawaAPI.isConfigured as jest.Mock).mockReturnValue(false);
    (publicDataAPI.isConfigured as jest.Mock).mockReturnValue(false);
    (communityTrends.isConfigured as jest.Mock).mockReturnValue(false);
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  describe('checkAllConfigurations', () => {
    it('should return 6 service configurations', () => {
      const configs = checkAllConfigurations();
      expect(configs).toHaveLength(6);
    });

    it('should detect Supabase as unconfigured when env vars missing', () => {
      delete process.env.NEXT_PUBLIC_SUPABASE_URL;
      delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

      const configs = checkAllConfigurations();
      const supabase = configs.find((c) => c.name === 'Supabase');

      expect(supabase?.configured).toBe(false);
      expect(supabase?.status).toBe('error');
    });

    it('should detect Supabase as configured when env vars present', () => {
      process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://test.supabase.co';
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'test-key';

      const configs = checkAllConfigurations();
      const supabase = configs.find((c) => c.name === 'Supabase');

      expect(supabase?.configured).toBe(true);
      expect(supabase?.status).toBe('ok');
    });

    it('should detect Naver Shopping API status', () => {
      (naverShoppingAPI.isConfigured as jest.Mock).mockReturnValue(true);

      const configs = checkAllConfigurations();
      const naver = configs.find((c) => c.name === '네이버 쇼핑 API');

      expect(naver?.configured).toBe(true);
      expect(naver?.status).toBe('ok');
    });

    it('should detect Coupang API status', () => {
      (coupangAPI.isConfigured as jest.Mock).mockReturnValue(true);

      const configs = checkAllConfigurations();
      const coupang = configs.find((c) => c.name === '쿠팡 파트너스 API');

      expect(coupang?.configured).toBe(true);
    });

    it('should mark external APIs as warning when not configured', () => {
      const configs = checkAllConfigurations();

      const naver = configs.find((c) => c.name === '네이버 쇼핑 API');
      const coupang = configs.find((c) => c.name === '쿠팡 파트너스 API');
      const danawa = configs.find((c) => c.name === '다나와 API');

      expect(naver?.status).toBe('warning');
      expect(coupang?.status).toBe('warning');
      expect(danawa?.status).toBe('warning');
    });
  });

  describe('getHealthCheckResponse', () => {
    it('should return unhealthy when Supabase is not configured', () => {
      delete process.env.NEXT_PUBLIC_SUPABASE_URL;
      delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

      const response = getHealthCheckResponse();

      expect(response.status).toBe('unhealthy');
      expect(response.services).toHaveLength(6);
      expect(response.timestamp).toBeDefined();
    });

    it('should return degraded when Supabase is configured but external APIs are not', () => {
      process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://test.supabase.co';
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'test-key';

      const response = getHealthCheckResponse();

      expect(response.status).toBe('degraded');
    });

    it('should return healthy when all services are configured', () => {
      process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://test.supabase.co';
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'test-key';

      (naverShoppingAPI.isConfigured as jest.Mock).mockReturnValue(true);
      (coupangAPI.isConfigured as jest.Mock).mockReturnValue(true);
      (danawaAPI.isConfigured as jest.Mock).mockReturnValue(true);
      (publicDataAPI.isConfigured as jest.Mock).mockReturnValue(true);
      (communityTrends.isConfigured as jest.Mock).mockReturnValue(true);

      const response = getHealthCheckResponse();

      expect(response.status).toBe('healthy');
    });

    it('should include ISO timestamp', () => {
      const response = getHealthCheckResponse();

      expect(response.timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/);
    });

    it('should include all service configurations', () => {
      const response = getHealthCheckResponse();
      const serviceNames = response.services.map((s) => s.name);

      expect(serviceNames).toContain('Supabase');
      expect(serviceNames).toContain('네이버 쇼핑 API');
      expect(serviceNames).toContain('쿠팡 파트너스 API');
      expect(serviceNames).toContain('다나와 API');
      expect(serviceNames).toContain('공공데이터 API');
      expect(serviceNames).toContain('커뮤니티 트렌드');
    });
  });
});
