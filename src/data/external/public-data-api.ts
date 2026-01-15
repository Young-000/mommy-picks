/**
 * 공공데이터 포털 API 연동
 * - 한국제품안전관리원 (KC 인증)
 * - 한국소비자원 (리콜/안전 정보)
 * - 식품의약품안전처 (식품/의약품 안전)
 *
 * 공공데이터포털: https://www.data.go.kr
 */

import { MemoryCache } from '@/data/datasources/cache';

// ============================================
// 타입 정의
// ============================================

export interface KCSafetyInfo {
  certNumber: string;      // KC 인증번호
  productName: string;     // 제품명
  manufacturer: string;    // 제조사
  certType: string;        // 인증 유형 (KC, KPS 등)
  certDate: string;        // 인증일
  expiryDate?: string;     // 만료일
  category: string;        // 제품 카테고리
  status: 'valid' | 'expired' | 'recalled';
}

export interface RecallInfo {
  id: string;
  productName: string;
  manufacturer: string;
  recallDate: string;
  reason: string;
  riskLevel: 'high' | 'medium' | 'low';
  actionRequired: string;
  source: string;
  imageUrl?: string;
}

export interface FoodSafetyInfo {
  productName: string;
  manufacturer: string;
  reportNumber: string;
  ingredients: string[];
  allergens: string[];
  nutritionInfo?: Record<string, string>;
  certifications: string[];
}

// ============================================
// 공공데이터 API 클래스
// ============================================

class PublicDataAPI {
  private readonly dataGoKrApiKey: string | undefined;
  private readonly kcApiKey: string | undefined;
  private readonly baseUrls = {
    dataGoKr: 'https://apis.data.go.kr',
    kcSafety: 'https://www.safetykorea.kr/api',
    kca: 'https://www.kca.go.kr/api',
  };

  constructor() {
    this.dataGoKrApiKey = process.env.DATA_GO_KR_API_KEY;
    this.kcApiKey = process.env.KC_SAFETY_API_KEY;
  }

  isConfigured(): boolean {
    return !!(this.dataGoKrApiKey || this.kcApiKey);
  }

  /**
   * KC 인증 정보 조회
   * API 키 없이도 기본 검증 가능
   */
  async getKCSafetyInfo(certNumber: string): Promise<KCSafetyInfo | null> {
    const cacheKey = `kc-safety:${certNumber}`;
    const cached = MemoryCache.get<KCSafetyInfo>(cacheKey);
    if (cached) return cached;

    // KC 인증번호 형식 검증
    if (!this.validateKCNumber(certNumber)) {
      return null;
    }

    // API 키가 있으면 실제 API 호출
    if (this.kcApiKey) {
      try {
        const result = await this.fetchKCFromAPI(certNumber);
        if (result) {
          MemoryCache.set(cacheKey, result, 86400); // 24시간 캐시
          return result;
        }
      } catch (error) {
        console.error('[PublicDataAPI] KC API 조회 실패:', error);
      }
    }

    // API 없으면 기본 정보 반환 (형식 검증 기반)
    const basicInfo = this.parseKCNumber(certNumber);
    if (basicInfo) {
      MemoryCache.set(cacheKey, basicInfo, 3600); // 1시간 캐시
    }
    return basicInfo;
  }

  /**
   * KC 인증번호 형식 검증
   * 형식: KU12345-67890 또는 CB123-4567
   */
  private validateKCNumber(certNumber: string): boolean {
    const patterns = [
      /^[A-Z]{2}\d{5}-\d{5}$/,  // 표준 형식
      /^[A-Z]{2}\d{3}-\d{4}$/,  // 간이 형식
      /^KC\d{10}$/,             // KC 통합 형식
      /^XU\d{5}-\d{4}$/,        // 해외인증 형식
    ];
    return patterns.some(p => p.test(certNumber));
  }

  /**
   * KC 인증번호에서 정보 파싱
   */
  private parseKCNumber(certNumber: string): KCSafetyInfo | null {
    const prefix = certNumber.substring(0, 2);

    // 인증 유형 매핑
    const certTypes: Record<string, string> = {
      'KU': 'KC 안전인증',
      'SU': 'KC 안전확인',
      'CB': 'KC 공급자적합성확인',
      'XU': '해외안전인증',
      'KC': 'KC 통합마크',
      'HU': '어린이제품 안전인증',
    };

    const certType = certTypes[prefix];
    if (!certType) return null;

    return {
      certNumber,
      productName: '인증 제품',
      manufacturer: '확인 필요',
      certType,
      certDate: '확인 필요',
      category: 'general',
      status: 'valid',
    };
  }

  /**
   * 실제 KC API 호출 (API 키 필요)
   */
  private async fetchKCFromAPI(certNumber: string): Promise<KCSafetyInfo | null> {
    if (!this.kcApiKey) return null;

    try {
      const response = await fetch(
        `${this.baseUrls.kcSafety}/certification/search?certNo=${encodeURIComponent(certNumber)}`,
        {
          headers: {
            'Authorization': `Bearer ${this.kcApiKey}`,
            'Accept': 'application/json',
          },
        }
      );

      if (!response.ok) return null;

      const data = await response.json();
      if (!data.result) return null;

      return {
        certNumber: data.result.certNo,
        productName: data.result.productName,
        manufacturer: data.result.manufacturer,
        certType: data.result.certType,
        certDate: data.result.certDate,
        expiryDate: data.result.expiryDate,
        category: data.result.category,
        status: data.result.isValid ? 'valid' : 'expired',
      };
    } catch (error) {
      console.error('[PublicDataAPI] KC API fetch failed:', {
        certNumber,
        error: error instanceof Error ? error.message : String(error),
      });
      return null;
    }
  }

  /**
   * 리콜 정보 조회
   */
  async getRecallInfo(category?: string): Promise<RecallInfo[]> {
    const cacheKey = `recalls:${category || 'all'}`;
    const cached = MemoryCache.get<RecallInfo[]>(cacheKey);
    if (cached) return cached;

    // API 키가 있으면 실제 조회
    if (this.dataGoKrApiKey) {
      try {
        const result = await this.fetchRecallsFromAPI(category);
        if (result.length > 0) {
          MemoryCache.set(cacheKey, result, 3600); // 1시간 캐시
          return result;
        }
      } catch (error) {
        console.error('[PublicDataAPI] 리콜 API 조회 실패:', error);
      }
    }

    // 샘플 리콜 데이터 반환
    const sampleRecalls = this.getSampleRecalls(category);
    MemoryCache.set(cacheKey, sampleRecalls, 1800); // 30분 캐시
    return sampleRecalls;
  }

  /**
   * 실제 리콜 API 호출
   */
  private async fetchRecallsFromAPI(category?: string): Promise<RecallInfo[]> {
    if (!this.dataGoKrApiKey) return [];

    try {
      const params = new URLSearchParams({
        serviceKey: this.dataGoKrApiKey,
        numOfRows: '50',
        pageNo: '1',
        type: 'json',
      });

      if (category) {
        params.append('category', category);
      }

      const response = await fetch(
        `${this.baseUrls.dataGoKr}/B552015/KcsaProductRcallService/getKcsaProductRcallList?${params}`
      );

      if (!response.ok) return [];

      const data = await response.json();
      const items = data?.response?.body?.items?.item || [];

      return items.map((item: Record<string, string>) => ({
        id: item.seq || String(Date.now()),
        productName: item.prdtNm || '알 수 없음',
        manufacturer: item.mnfctrNm || '알 수 없음',
        recallDate: item.rcallDe || new Date().toISOString().split('T')[0],
        reason: item.rcallCn || '상세 내용 확인 필요',
        riskLevel: this.parseRiskLevel(item.dgrCd),
        actionRequired: item.rcallMthd || '제조사 문의',
        source: 'data.go.kr',
        imageUrl: item.imgUrl,
      }));
    } catch (error) {
      console.error('[PublicDataAPI] Recall API fetch failed:', {
        category,
        error: error instanceof Error ? error.message : String(error),
      });
      return [];
    }
  }

  private parseRiskLevel(code: string): 'high' | 'medium' | 'low' {
    if (code === '1' || code === 'A') return 'high';
    if (code === '2' || code === 'B') return 'medium';
    return 'low';
  }

  /**
   * 샘플 리콜 데이터 (개발/데모용)
   */
  private getSampleRecalls(category?: string): RecallInfo[] {
    const allRecalls: RecallInfo[] = [
      {
        id: 'recall-001',
        productName: 'OO브랜드 유아용 장난감 블록',
        manufacturer: '테스트 제조사',
        recallDate: '2024-12-15',
        reason: '작은 부품 분리 위험 - 36개월 미만 영유아 질식 위험',
        riskLevel: 'high',
        actionRequired: '즉시 사용 중지 및 제조사 연락',
        source: 'kca.go.kr (샘플)',
      },
      {
        id: 'recall-002',
        productName: '△△ 유아용 식기 세트',
        manufacturer: '샘플 제조사',
        recallDate: '2024-11-20',
        reason: '멜라민 기준치 초과 검출',
        riskLevel: 'medium',
        actionRequired: '사용 중지 및 환불 요청',
        source: 'mfds.go.kr (샘플)',
      },
      {
        id: 'recall-003',
        productName: '□□ 아기띠',
        manufacturer: '테스트 브랜드',
        recallDate: '2024-10-05',
        reason: '버클 파손 가능성',
        riskLevel: 'medium',
        actionRequired: '무상 부품 교체',
        source: 'kca.go.kr (샘플)',
      },
    ];

    if (!category) return allRecalls;

    // 카테고리 필터링 (간단한 매칭)
    const categoryMap: Record<string, string[]> = {
      toy: ['장난감', '블록', '인형'],
      feeding: ['식기', '젖병', '이유식'],
      etc: ['아기띠', '카시트'],
    };

    const keywords = categoryMap[category] || [];
    return allRecalls.filter(r =>
      keywords.some(k => r.productName.includes(k))
    );
  }

  /**
   * 어린이 제품 안전 기준 조회
   */
  async getChildProductSafetyStandards(productType: string): Promise<{
    standards: string[];
    requiredCerts: string[];
    ageRestrictions?: string;
  }> {
    const standards: Record<string, { standards: string[]; requiredCerts: string[]; ageRestrictions?: string }> = {
      toy: {
        standards: [
          'KC 안전인증 (어린이제품안전특별법)',
          '완구류 안전기준 (국가기술표준원고시)',
          '프탈레이트 가소제 기준',
          '중금속 용출 기준',
        ],
        requiredCerts: ['KC 안전인증', 'KC 안전확인'],
        ageRestrictions: '36개월 미만 영유아용 완구는 질식 위험 부품 금지',
      },
      feeding: {
        standards: [
          '식품용 기구 안전기준',
          '식품위생법 기준',
          'BPA Free 기준',
        ],
        requiredCerts: ['KC 안전확인', '식품위생법 적합'],
        ageRestrictions: '영유아용은 더 엄격한 용출 기준 적용',
      },
      furniture: {
        standards: [
          '어린이용 가구 안전기준',
          '유아용 침대 안전기준',
          '전도 방지 기준',
        ],
        requiredCerts: ['KC 안전인증'],
        ageRestrictions: '36개월 이하 영아용은 틈새 기준 강화',
      },
      stroller: {
        standards: [
          '유모차 안전기준',
          '카시트 충돌 안전기준',
          '자동차용 어린이 보호장치 기준',
        ],
        requiredCerts: ['KC 안전인증', '자동차안전기준'],
        ageRestrictions: '체중/연령별 적합 카시트 사용 필수',
      },
    };

    return standards[productType] || {
      standards: ['해당 제품군 기준 확인 필요'],
      requiredCerts: ['KC 인증 확인 권장'],
    };
  }
}

// 싱글톤 인스턴스
export const publicDataAPI = new PublicDataAPI();
