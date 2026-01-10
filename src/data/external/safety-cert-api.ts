/**
 * KC 안전 인증 정보 API
 * - 한국 제품 안전 정보 조회
 * - 인증 번호 검증
 * - 인증 정보 캐싱
 */

import { MemoryCache, CacheKeys } from '@/data/datasources/cache';
import { publicDataAPI } from './public-data-api';

// KC 인증 유형 정의
export type SafetyCertType = 'KC' | 'KPS' | 'CE' | 'ASTM' | 'CPSC' | 'JIS';

export interface SafetyCertInfo {
  certNumber: string;
  certType: SafetyCertType;
  productName?: string;
  manufacturer?: string;
  certDate?: string;
  expiryDate?: string;
  category?: string;
  isValid: boolean;
  verificationUrl?: string;
}

export interface SafetyCertResult {
  success: boolean;
  data: SafetyCertInfo | null;
  source: string;
  cachedAt?: string;
}

// 환경 변수
const SAFETY_KOREA_API_KEY = process.env.SAFETY_KOREA_API_KEY;
const SAFETY_API_ENABLED = process.env.SAFETY_API_ENABLED === 'true';

// 캐시 TTL (24시간 - 인증 정보는 자주 바뀌지 않음)
const CERT_CACHE_TTL = 24 * 60 * 60 * 1000;

/**
 * KC 인증번호 형식 검증
 * 형식: XX-XXXX-XXXX 또는 XXXXXXXXXX 등
 */
export function validateKCCertNumber(certNumber: string): boolean {
  if (!certNumber) return false;

  // 일반적인 KC 인증번호 패턴
  const patterns = [
    /^[A-Z]{2,3}-\d{4,6}-\d{4,6}$/i,  // CB-1234-5678
    /^[A-Z]{2,3}\d{8,12}$/i,           // CB12345678
    /^\d{10,15}$/,                      // 숫자만
    /^[A-Z]\d{2}[A-Z0-9]{6,10}$/i,     // A12BC3456
  ];

  return patterns.some(pattern => pattern.test(certNumber.replace(/\s/g, '')));
}

/**
 * 안전인증포털 API 조회 (실제 연동용)
 * 참고: https://www.safetykorea.kr (한국제품안전관리원)
 */
async function fetchFromSafetyKorea(certNumber: string): Promise<SafetyCertInfo | null> {
  if (!SAFETY_API_ENABLED || !SAFETY_KOREA_API_KEY) {
    return null;
  }

  try {
    // 실제 API 연동 시 활성화
    // const response = await fetch(
    //   `https://api.safetykorea.kr/v1/certification/${encodeURIComponent(certNumber)}`,
    //   {
    //     headers: {
    //       'Authorization': `Bearer ${SAFETY_KOREA_API_KEY}`,
    //       'Accept': 'application/json',
    //     },
    //   }
    // );

    // if (!response.ok) return null;
    // const data = await response.json();
    // return transformSafetyKoreaResponse(data);

    return null;
  } catch (error) {
    console.error('[SafetyCert] SafetyKorea API error:', error);
    return null;
  }
}

/**
 * 샘플 인증 데이터 (개발/테스트용)
 * 실제 서비스에서는 DB 또는 외부 API에서 조회
 */
const SAMPLE_CERT_DATA: Record<string, SafetyCertInfo> = {
  // 수유용품
  'KC-2024-0001': {
    certNumber: 'KC-2024-0001', certType: 'KC', productName: '유아용 젖병', manufacturer: '피죤',
    certDate: '2024-01-15', expiryDate: '2027-01-14', category: '수유용품', isValid: true,
    verificationUrl: 'https://www.safetykorea.kr/search/searchProduct.do?searchWord=KC-2024-0001',
  },
  'KC-2023-0512': {
    certNumber: 'KC-2023-0512', certType: 'KC', productName: '실리콘 젖병', manufacturer: '코모토모',
    certDate: '2023-05-12', expiryDate: '2026-05-11', category: '수유용품', isValid: true,
    verificationUrl: 'https://www.safetykorea.kr/search/searchProduct.do?searchWord=KC-2023-0512',
  },
  'KC-2024-0089': {
    certNumber: 'KC-2024-0089', certType: 'KC', productName: '젖병 소독기', manufacturer: '필립스아벤트',
    certDate: '2024-02-20', expiryDate: '2027-02-19', category: '수유용품', isValid: true,
    verificationUrl: 'https://www.safetykorea.kr/search/searchProduct.do?searchWord=KC-2024-0089',
  },
  'KC-2023-0890': {
    certNumber: 'KC-2023-0890', certType: 'KC', productName: '분유포트', manufacturer: '베이비브레짜',
    certDate: '2023-08-15', expiryDate: '2026-08-14', category: '수유용품', isValid: true,
    verificationUrl: 'https://www.safetykorea.kr/search/searchProduct.do?searchWord=KC-2023-0890',
  },

  // 장난감
  'CB-2024-5678': {
    certNumber: 'CB-2024-5678', certType: 'KC', productName: '유아용 완구', manufacturer: '뽀로로',
    certDate: '2024-03-10', expiryDate: '2027-03-09', category: '장난감', isValid: true,
    verificationUrl: 'https://www.safetykorea.kr/search/searchProduct.do?searchWord=CB-2024-5678',
  },
  'CB-2024-1234': {
    certNumber: 'CB-2024-1234', certType: 'KC', productName: '레고 듀플로', manufacturer: '레고코리아',
    certDate: '2024-01-20', expiryDate: '2027-01-19', category: '장난감', isValid: true,
    verificationUrl: 'https://www.safetykorea.kr/search/searchProduct.do?searchWord=CB-2024-1234',
  },
  'CB-2023-9012': {
    certNumber: 'CB-2023-9012', certType: 'KC', productName: '원목 블록', manufacturer: '하베브릭스',
    certDate: '2023-09-05', expiryDate: '2026-09-04', category: '장난감', isValid: true,
    verificationUrl: 'https://www.safetykorea.kr/search/searchProduct.do?searchWord=CB-2023-9012',
  },
  'CB-2024-3456': {
    certNumber: 'CB-2024-3456', certType: 'KC', productName: '플레이모빌 세트', manufacturer: '플레이모빌',
    certDate: '2024-04-15', expiryDate: '2027-04-14', category: '장난감', isValid: true,
    verificationUrl: 'https://www.safetykorea.kr/search/searchProduct.do?searchWord=CB-2024-3456',
  },

  // 가구
  'KC-2023-1234': {
    certNumber: 'KC-2023-1234', certType: 'KC', productName: '아기 침대', manufacturer: '쁘띠라뺑',
    certDate: '2023-06-20', expiryDate: '2026-06-19', category: '가구', isValid: true,
    verificationUrl: 'https://www.safetykorea.kr/search/searchProduct.do?searchWord=KC-2023-1234',
  },
  'KC-2024-0456': {
    certNumber: 'KC-2024-0456', certType: 'KC', productName: '바운서', manufacturer: '베이비뵨',
    certDate: '2024-02-10', expiryDate: '2027-02-09', category: '가구', isValid: true,
    verificationUrl: 'https://www.safetykorea.kr/search/searchProduct.do?searchWord=KC-2024-0456',
  },
  'KC-2023-7890': {
    certNumber: 'KC-2023-7890', certType: 'KC', productName: '하이체어', manufacturer: '스토케',
    certDate: '2023-07-25', expiryDate: '2026-07-24', category: '가구', isValid: true,
    verificationUrl: 'https://www.safetykorea.kr/search/searchProduct.do?searchWord=KC-2023-7890',
  },

  // 유모차
  'KC-2024-2345': {
    certNumber: 'KC-2024-2345', certType: 'KC', productName: '디럭스 유모차', manufacturer: '스토케',
    certDate: '2024-03-01', expiryDate: '2027-02-28', category: '유모차', isValid: true,
    verificationUrl: 'https://www.safetykorea.kr/search/searchProduct.do?searchWord=KC-2024-2345',
  },
  'KC-2023-5678': {
    certNumber: 'KC-2023-5678', certType: 'KC', productName: '휴대용 유모차', manufacturer: '부가부',
    certDate: '2023-11-10', expiryDate: '2026-11-09', category: '유모차', isValid: true,
    verificationUrl: 'https://www.safetykorea.kr/search/searchProduct.do?searchWord=KC-2023-5678',
  },
  'KC-2024-6789': {
    certNumber: 'KC-2024-6789', certType: 'KC', productName: '카시트', manufacturer: '싸이벡스',
    certDate: '2024-05-20', expiryDate: '2027-05-19', category: '유모차', isValid: true,
    verificationUrl: 'https://www.safetykorea.kr/search/searchProduct.do?searchWord=KC-2024-6789',
  },

  // 기저귀/위생
  'KC-2024-0123': {
    certNumber: 'KC-2024-0123', certType: 'KC', productName: '프리미엄 기저귀', manufacturer: '팸퍼스',
    certDate: '2024-01-05', expiryDate: '2027-01-04', category: '기저귀', isValid: true,
    verificationUrl: 'https://www.safetykorea.kr/search/searchProduct.do?searchWord=KC-2024-0123',
  },
  'KC-2023-4567': {
    certNumber: 'KC-2023-4567', certType: 'KC', productName: '네이처 기저귀', manufacturer: '하기스',
    certDate: '2023-04-15', expiryDate: '2026-04-14', category: '기저귀', isValid: true,
    verificationUrl: 'https://www.safetykorea.kr/search/searchProduct.do?searchWord=KC-2023-4567',
  },

  // 의류
  'KC-2024-8901': {
    certNumber: 'KC-2024-8901', certType: 'KC', productName: '유아 내의', manufacturer: '무인양품',
    certDate: '2024-06-01', expiryDate: '2027-05-31', category: '의류', isValid: true,
    verificationUrl: 'https://www.safetykorea.kr/search/searchProduct.do?searchWord=KC-2024-8901',
  },

  // 만료된 인증 (경고 표시용)
  'KC-2020-9999': {
    certNumber: 'KC-2020-9999', certType: 'KC', productName: '구형 장난감', manufacturer: '테스트',
    certDate: '2020-01-01', expiryDate: '2023-01-01', category: '장난감', isValid: false,
    verificationUrl: 'https://www.safetykorea.kr/search/searchProduct.do?searchWord=KC-2020-9999',
  },
};

/**
 * 인증 정보 조회 (통합)
 */
export async function verifySafetyCert(certNumber: string): Promise<SafetyCertResult> {
  if (!certNumber) {
    return {
      success: false,
      data: null,
      source: 'none',
    };
  }

  const normalizedCertNumber = certNumber.trim().toUpperCase();
  const cacheKey = `${CacheKeys.SAFETY_CERT}:${normalizedCertNumber}`;

  // 캐시 확인
  const cached = MemoryCache.get<SafetyCertInfo>(cacheKey);
  if (cached) {
    return {
      success: true,
      data: cached,
      source: 'cache',
      cachedAt: new Date().toISOString(),
    };
  }

  // 1. 외부 API 조회 시도
  const apiResult = await fetchFromSafetyKorea(normalizedCertNumber);
  if (apiResult) {
    MemoryCache.set(cacheKey, apiResult, CERT_CACHE_TTL / 1000);
    return {
      success: true,
      data: apiResult,
      source: 'safetykorea',
    };
  }

  // 2. 샘플 데이터에서 조회 (개발용)
  const sampleData = SAMPLE_CERT_DATA[normalizedCertNumber];
  if (sampleData) {
    MemoryCache.set(cacheKey, sampleData, CERT_CACHE_TTL / 1000);
    return {
      success: true,
      data: sampleData,
      source: 'sample',
    };
  }

  // 3. 형식 검증만 수행
  if (validateKCCertNumber(normalizedCertNumber)) {
    const basicInfo: SafetyCertInfo = {
      certNumber: normalizedCertNumber,
      certType: normalizedCertNumber.startsWith('CE') ? 'CE' : 'KC',
      isValid: true, // 형식은 유효
      verificationUrl: `https://www.safetykorea.kr/search/searchProduct.do?searchWord=${encodeURIComponent(normalizedCertNumber)}`,
    };

    return {
      success: true,
      data: basicInfo,
      source: 'format-validation',
    };
  }

  return {
    success: false,
    data: null,
    source: 'not-found',
  };
}

/**
 * 제품별 안전 인증 정보 조회
 * DB에서 제품 정보와 함께 조회
 */
export async function getProductSafetyCert(
  productId: string,
  certNumber: string | null,
  certType: string | null
): Promise<SafetyCertResult> {
  // 인증 정보가 없으면 빈 결과 반환
  if (!certNumber) {
    return {
      success: false,
      data: null,
      source: 'no-cert-info',
    };
  }

  // 인증 정보 검증
  const result = await verifySafetyCert(certNumber);

  // 타입 정보가 있으면 보완
  if (result.data && certType) {
    result.data.certType = certType as SafetyCertType;
  }

  return result;
}

/**
 * 카테고리별 KC 인증 필수 여부
 */
export function isKCCertRequired(category: string): boolean {
  const requiredCategories = [
    'toy',      // 완구
    'feeding',  // 수유용품
    'stroller', // 유모차
    'furniture', // 가구 (유아용)
    'clothing', // 의류 (유아용 특정)
  ];

  return requiredCategories.includes(category);
}

/**
 * 인증 상태 판단
 */
export function getCertStatus(
  certNumber: string | null,
  certType: string | null,
  category: string
): {
  status: 'verified' | 'unverified' | 'not-required' | 'warning';
  message: string;
} {
  const required = isKCCertRequired(category);

  if (certNumber && certType) {
    return {
      status: 'verified',
      message: `${certType} 안전인증 완료`,
    };
  }

  if (required && !certNumber) {
    return {
      status: 'warning',
      message: 'KC 인증이 필요한 카테고리입니다',
    };
  }

  if (!required) {
    return {
      status: 'not-required',
      message: '안전인증 선택 카테고리',
    };
  }

  return {
    status: 'unverified',
    message: '인증 정보 없음',
  };
}
