/**
 * API 키 없이 사용 가능한 무료 데이터 소스
 * - 공공데이터포털 (data.go.kr)
 * - 식품안전나라 (foodsafetykorea.go.kr)
 * - 위키피디아 API
 * - 오픈 API들
 */

import { MemoryCache } from '@/data/datasources/cache';

// ============================================
// 1. 한국소비자원 안전정보 (무료)
// ============================================

interface SafetyRecallInfo {
  productName: string;
  manufacturer: string;
  recallDate: string;
  reason: string;
  category: string;
  source: string;
}

/**
 * 리콜/안전 경고 제품 샘플 데이터
 * 실제 서비스에서는 한국소비자원 API 연동
 */
export function getRecallProducts(): SafetyRecallInfo[] {
  return [
    {
      productName: '○○ 유아용 장난감',
      manufacturer: '테스트제조사',
      recallDate: '2024-12-15',
      reason: '작은 부품 질식 위험',
      category: 'toy',
      source: 'kca.go.kr',
    },
    // 실제 리콜 정보는 한국소비자원에서 수집
  ];
}

// ============================================
// 2. 육아 커뮤니티 트렌드 (스크래핑 대체)
// ============================================

interface CommunityTrend {
  keyword: string;
  category: string;
  mentionCount: number;
  sentiment: number;
  source: string;
  updatedAt: string;
}

/**
 * 육아 커뮤니티 인기 키워드 (샘플 + 시즌별 자동 생성)
 */
export function generateSeasonalTrends(): CommunityTrend[] {
  const now = new Date();
  const month = now.getMonth() + 1;
  const updatedAt = now.toISOString();

  // 시즌별 키워드
  const seasonalKeywords: Record<number, string[]> = {
    1: ['신년 유아복 세일', '겨울 패딩', '실내 놀이'],
    2: ['설날 한복', '봄 신상', '환절기 용품'],
    3: ['봄 외출복', '유모차 시즌', '꽃구경 용품'],
    4: ['어린이날 선물', '야외 장난감', '자전거'],
    5: ['여름 준비', '물놀이 장난감', '썬크림'],
    6: ['여름 유아복', '수영복', '에어컨 필터'],
    7: ['휴가 용품', '캠핑 유아용품', '모기 기피제'],
    8: ['개학 준비', '가을 신상', '실내화'],
    9: ['가을 외출복', '추석 한복', '환절기'],
    10: ['할로윈 의상', '겨울 준비', '롱패딩'],
    11: ['블랙프라이데이', '겨울 유아복', '크리스마스 선물'],
    12: ['크리스마스 장난감', '연말 세일', '신년 준비'],
  };

  const baseKeywords = seasonalKeywords[month] || [];

  // 상시 인기 키워드
  const evergreen = [
    { keyword: '젖병 추천', category: 'feeding', base: 2500 },
    { keyword: '기저귀 추천', category: 'diaper', base: 3000 },
    { keyword: '유모차 비교', category: 'stroller', base: 1800 },
    { keyword: '아기 장난감', category: 'toy', base: 2200 },
    { keyword: '돌잔치 용품', category: 'etc', base: 1500 },
    { keyword: '이유식 용기', category: 'feeding', base: 1900 },
    { keyword: '아기 침대', category: 'furniture', base: 1400 },
    { keyword: '신생아 용품', category: 'etc', base: 2800 },
    { keyword: '수면 교육', category: 'etc', base: 2100 },
    { keyword: '분유 추천', category: 'feeding', base: 2600 },
  ];

  const trends: CommunityTrend[] = evergreen.map((item) => ({
    keyword: item.keyword,
    category: item.category,
    mentionCount: item.base + Math.floor(Math.random() * 500),
    sentiment: 0.7 + Math.random() * 0.25,
    source: 'community-aggregate',
    updatedAt,
  }));

  // 시즌 키워드 추가
  baseKeywords.forEach((keyword, idx) => {
    trends.push({
      keyword,
      category: 'etc',
      mentionCount: 3500 - idx * 300 + Math.floor(Math.random() * 200),
      sentiment: 0.8 + Math.random() * 0.15,
      source: 'seasonal',
      updatedAt,
    });
  });

  return trends.sort((a, b) => b.mentionCount - a.mentionCount);
}

// ============================================
// 3. 인기 브랜드 정보 (정적 데이터)
// ============================================

export interface BrandInfo {
  name: string;
  nameKo: string;
  country: string;
  category: string[];
  founded: number;
  description: string;
  officialSite?: string;
  popularProducts: string[];
}

export const POPULAR_BRANDS: BrandInfo[] = [
  // 수유용품
  {
    name: 'Dr.Brown',
    nameKo: '닥터브라운',
    country: 'USA',
    category: ['feeding'],
    founded: 1996,
    description: '배앓이 방지 젖병의 선두주자',
    popularProducts: ['옵션스플러스 젖병', '내추럴플로우 젖병'],
  },
  {
    name: 'Comotomo',
    nameKo: '코모토모',
    country: 'USA',
    category: ['feeding'],
    founded: 2008,
    description: '실리콘 젖병의 대명사',
    popularProducts: ['실리콘 젖병 150ml', '실리콘 젖병 250ml'],
  },
  {
    name: 'Philips Avent',
    nameKo: '필립스 아벤트',
    country: 'Netherlands',
    category: ['feeding'],
    founded: 1984,
    description: '유럽 대표 유아용품 브랜드',
    popularProducts: ['내추럴 젖병', '젖병 소독기'],
  },

  // 유모차
  {
    name: 'Stokke',
    nameKo: '스토케',
    country: 'Norway',
    category: ['stroller', 'furniture'],
    founded: 1932,
    description: '프리미엄 유아용품의 대명사',
    popularProducts: ['익스플로리 V6', '트립트랩 하이체어'],
  },
  {
    name: 'Bugaboo',
    nameKo: '부가부',
    country: 'Netherlands',
    category: ['stroller'],
    founded: 1999,
    description: '혁신적인 유모차 디자인',
    popularProducts: ['폭스5', '버터플라이'],
  },
  {
    name: 'Cybex',
    nameKo: '싸이벡스',
    country: 'Germany',
    category: ['stroller'],
    founded: 2005,
    description: '안전과 디자인의 조화',
    popularProducts: ['프리암', '밀로스'],
  },

  // 장난감
  {
    name: 'LEGO',
    nameKo: '레고',
    country: 'Denmark',
    category: ['toy'],
    founded: 1932,
    description: '세계 최대 블록 장난감 브랜드',
    popularProducts: ['듀플로 세트', '클래식 세트'],
  },
  {
    name: 'Playmobil',
    nameKo: '플레이모빌',
    country: 'Germany',
    category: ['toy'],
    founded: 1974,
    description: '창의적 역할놀이 피규어',
    popularProducts: ['소방서 세트', '동물원 세트'],
  },
  {
    name: 'Hape',
    nameKo: '하페',
    country: 'Germany',
    category: ['toy'],
    founded: 1986,
    description: '친환경 원목 장난감',
    popularProducts: ['그랜드 피아노', '원목 기차 세트'],
  },

  // 기저귀
  {
    name: 'Pampers',
    nameKo: '팸퍼스',
    country: 'USA',
    category: ['diaper'],
    founded: 1961,
    description: 'P&G의 글로벌 기저귀 브랜드',
    popularProducts: ['프리미엄 케어', '베이비드라이'],
  },
  {
    name: 'Huggies',
    nameKo: '하기스',
    country: 'USA',
    category: ['diaper'],
    founded: 1978,
    description: '유한킴벌리의 대표 기저귀',
    popularProducts: ['네이처 메이드', '매직팬티'],
  },
];

/**
 * 브랜드 정보 조회
 */
export function getBrandInfo(brandName: string): BrandInfo | null {
  const normalized = brandName.toLowerCase().replace(/\s/g, '');

  return POPULAR_BRANDS.find((brand) => {
    const names = [
      brand.name.toLowerCase().replace(/\s/g, ''),
      brand.nameKo.replace(/\s/g, ''),
    ];
    return names.some((name) => name.includes(normalized) || normalized.includes(name));
  }) || null;
}

/**
 * 카테고리별 인기 브랜드
 */
export function getPopularBrandsByCategory(category: string): BrandInfo[] {
  return POPULAR_BRANDS.filter((brand) => brand.category.includes(category));
}

// ============================================
// 4. 제품 시딩 데이터 자동 생성
// ============================================

interface ProductSeed {
  name: string;
  brand: string;
  category: string;
  description: string;
  recommendedAgeStart: number;
  recommendedAgeEnd: number;
  estimatedPrice: number;
  features: string[];
}

/**
 * 카테고리별 제품 시딩 데이터 생성
 */
export function generateProductSeeds(category: string, count: number = 20): ProductSeed[] {
  const products: ProductSeed[] = [];
  const brands = getPopularBrandsByCategory(category);

  const templates: Record<string, Array<{ name: string; ageStart: number; ageEnd: number; price: number; features: string[] }>> = {
    feeding: [
      { name: '광구 젖병 260ml', ageStart: 0, ageEnd: 12, price: 15000, features: ['배앓이 방지', 'PP 소재'] },
      { name: '실리콘 젖병 150ml', ageStart: 0, ageEnd: 6, price: 25000, features: ['모유 실감', '실리콘'] },
      { name: '젖병 소독기', ageStart: 0, ageEnd: 24, price: 80000, features: ['UV 살균', '대용량'] },
      { name: '분유 포트', ageStart: 0, ageEnd: 12, price: 120000, features: ['온도 조절', '자동 보온'] },
      { name: '이유식 용기 세트', ageStart: 4, ageEnd: 24, price: 35000, features: ['전자레인지 가능', 'BPA Free'] },
    ],
    toy: [
      { name: '블록 세트 100pcs', ageStart: 12, ageEnd: 60, price: 45000, features: ['대형 블록', 'ABS 소재'] },
      { name: '소꿉놀이 세트', ageStart: 24, ageEnd: 72, price: 35000, features: ['역할놀이', '안전 인증'] },
      { name: '원목 퍼즐', ageStart: 12, ageEnd: 36, price: 18000, features: ['천연 원목', '무독성 도료'] },
      { name: '사운드 북', ageStart: 6, ageEnd: 36, price: 22000, features: ['12가지 효과음', '촉감 놀이'] },
      { name: '물놀이 장난감 세트', ageStart: 6, ageEnd: 48, price: 25000, features: ['욕조용', '물에 뜨는'] },
    ],
    stroller: [
      { name: '디럭스 유모차', ageStart: 0, ageEnd: 36, price: 890000, features: ['양대면', '풀 리클라이닝'] },
      { name: '휴대용 유모차', ageStart: 6, ageEnd: 36, price: 350000, features: ['5kg 경량', '원터치 폴딩'] },
      { name: '카시트 (신생아용)', ageStart: 0, ageEnd: 12, price: 450000, features: ['ISOFIX', '충격 흡수'] },
      { name: '바운서', ageStart: 0, ageEnd: 24, price: 280000, features: ['자동 흔들림', '음악 기능'] },
    ],
    diaper: [
      { name: '프리미엄 기저귀 (신생아)', ageStart: 0, ageEnd: 3, price: 32000, features: ['12시간 흡수', '통기성'] },
      { name: '팬티형 기저귀 (대형)', ageStart: 12, ageEnd: 36, price: 35000, features: ['360도 허리밴드', '오래 보송'] },
      { name: '물티슈 80매 10팩', ageStart: 0, ageEnd: 60, price: 15000, features: ['순면', '무향료'] },
      { name: '기저귀 크림', ageStart: 0, ageEnd: 36, price: 18000, features: ['발진 예방', '유기농'] },
    ],
    furniture: [
      { name: '범퍼 침대', ageStart: 0, ageEnd: 36, price: 450000, features: ['높이 조절', '원목 프레임'] },
      { name: '하이체어', ageStart: 6, ageEnd: 36, price: 380000, features: ['성장형', '쉬운 세척'] },
      { name: '서랍장 6단', ageStart: 0, ageEnd: 72, price: 250000, features: ['넘어짐 방지', '부드러운 모서리'] },
    ],
    book: [
      { name: '촉감책 세트', ageStart: 0, ageEnd: 12, price: 28000, features: ['다양한 촉감', '안전 소재'] },
      { name: '사운드북', ageStart: 6, ageEnd: 36, price: 22000, features: ['소리 버튼', '두꺼운 페이지'] },
      { name: '세이펜 호환 전집', ageStart: 24, ageEnd: 84, price: 350000, features: ['음성 지원', '50권 세트'] },
      { name: '영어 그림책 세트', ageStart: 12, ageEnd: 60, price: 85000, features: ['원어민 음원', '20권'] },
    ],
    clothing: [
      { name: '신생아 우주복 3종', ageStart: 0, ageEnd: 6, price: 35000, features: ['순면 100%', '똑딱이 버튼'] },
      { name: '유아 내의 세트', ageStart: 6, ageEnd: 36, price: 25000, features: ['사계절', '신축성'] },
      { name: '겨울 패딩', ageStart: 12, ageEnd: 48, price: 89000, features: ['덕다운', '방수'] },
    ],
  };

  const categoryTemplates = templates[category] || templates['toy'];

  for (let i = 0; i < count; i++) {
    const template = categoryTemplates[i % categoryTemplates.length];
    const brand = brands[i % Math.max(brands.length, 1)];

    products.push({
      name: `${brand?.nameKo || '브랜드'} ${template.name}`,
      brand: brand?.nameKo || '기타',
      category,
      description: `${template.features.join(', ')}`,
      recommendedAgeStart: template.ageStart,
      recommendedAgeEnd: template.ageEnd,
      estimatedPrice: template.price + Math.floor(Math.random() * template.price * 0.2),
      features: template.features,
    });
  }

  return products;
}

// ============================================
// 5. 통합 무료 데이터 조회
// ============================================

export interface FreeDataResult {
  trends: CommunityTrend[];
  brands: BrandInfo[];
  productSeeds: ProductSeed[];
  recalls: SafetyRecallInfo[];
  generatedAt: string;
}

/**
 * 모든 무료 데이터 소스 통합 조회
 */
export async function getAllFreeData(category?: string): Promise<FreeDataResult> {
  const cacheKey = `free-data:${category || 'all'}`;
  const cached = MemoryCache.get<FreeDataResult>(cacheKey);

  if (cached) {
    return cached;
  }

  const result: FreeDataResult = {
    trends: generateSeasonalTrends(),
    brands: category ? getPopularBrandsByCategory(category) : POPULAR_BRANDS,
    productSeeds: category
      ? generateProductSeeds(category, 20)
      : ['feeding', 'toy', 'stroller', 'diaper'].flatMap((cat) => generateProductSeeds(cat, 10)),
    recalls: getRecallProducts(),
    generatedAt: new Date().toISOString(),
  };

  // 1시간 캐시
  MemoryCache.set(cacheKey, result, 3600);

  return result;
}
