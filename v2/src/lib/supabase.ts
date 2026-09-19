import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

// 환경변수가 없으면 빈 클라이언트 생성 (빌드 시)
let supabaseClient: SupabaseClient | null = null;

if (supabaseUrl && supabaseAnonKey) {
  supabaseClient = createClient(supabaseUrl, supabaseAnonKey);
}

export const supabase = supabaseClient as SupabaseClient;

// Supabase가 설정되었는지 확인하는 헬퍼
export const isSupabaseConfigured = (): boolean => {
  return Boolean(supabaseUrl && supabaseAnonKey && supabaseClient);
};

// 타입 정의
export interface Product {
  id: string;
  name: string;
  brand: string;
  category: string;
  image_url: string | null;
  lowest_price: number | null;
  highest_price: number | null;
  affiliate_url: string | null;
  external_source: string | null;
  recommended_age_start: number | null;
  recommended_age_end: number | null;
  created_at: string;
}

export interface Character {
  id: string;
  name: string;
  name_en: string | null;
  image_url: string | null;
  product_count: number;
}

export interface ProductType {
  id: string;
  name: string;
  category: string;
  product_count: number;
}

export interface ProductTag {
  product_id: string;
  character_id: string | null;
  type_id: string | null;
}

// 인기 캐릭터 목록
export const POPULAR_CHARACTERS = [
  { name: '뽀로로', name_en: 'pororo' },
  { name: '핑크퐁', name_en: 'pinkfong' },
  { name: '콩순이', name_en: 'kongsuni' },
  { name: '타요', name_en: 'tayo' },
  { name: '로보카폴리', name_en: 'robocar-poli' },
  { name: '아기상어', name_en: 'baby-shark' },
  { name: '캐리', name_en: 'carrie' },
  { name: '헬로카봇', name_en: 'hello-carbot' },
  { name: '또봇', name_en: 'tobot' },
  { name: '라바', name_en: 'larva' },
  { name: '브레드이발소', name_en: 'bread-barbershop' },
  { name: '신비아파트', name_en: 'shinbi-apartment' },
  { name: '미니특공대', name_en: 'miniforce' },
  { name: '슈퍼윙스', name_en: 'super-wings' },
  { name: '꼬마버스타요', name_en: 'little-bus-tayo' },
];

// 제품 종류 목록
export const PRODUCT_TYPES = [
  { name: '악기', category: 'toy', items: ['피아노', '바이올린', '기타', '드럼', '실로폰', '탬버린'] },
  { name: '블록', category: 'toy', items: ['레고', '듀플로', '원목블록', '자석블록', '소프트블록'] },
  { name: '인형', category: 'toy', items: ['봉제인형', '피규어', '손인형', '바비인형'] },
  { name: '자동차', category: 'toy', items: ['미니카', 'RC카', '트랙세트', '변신자동차'] },
  { name: '역할놀이', category: 'toy', items: ['주방놀이', '병원놀이', '마트놀이', '공구놀이'] },
  { name: '교구', category: 'book', items: ['사운드북', '팝업북', '스티커북', '색칠공부'] },
  { name: '젖병/수유', category: 'feeding', items: ['젖병', '분유포트', '수유쿠션', '유축기'] },
  { name: '기저귀', category: 'diaper', items: ['밴드형', '팬티형', '수영장기저귀'] },
];

// 연령 그룹
export const AGE_GROUPS = [
  { id: 'newborn', name: '신생아', range: '0-3개월', min: 0, max: 3 },
  { id: 'infant', name: '영아', range: '4-12개월', min: 4, max: 12 },
  { id: 'toddler', name: '돌아기', range: '12-24개월', min: 12, max: 24 },
  { id: 'preschool', name: '유아', range: '2-4세', min: 24, max: 48 },
  { id: 'kid', name: '어린이', range: '4세+', min: 48, max: 144 },
];
