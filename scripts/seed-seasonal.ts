/**
 * 계절/이벤트별 제품 수집 스크립트
 *
 * 계절별 필수 아이템과 특별 이벤트(돌잔치, 백일 등) 제품을 수집합니다.
 *
 * 실행: npx tsx scripts/seed-seasonal.ts
 */

import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../.env.local') });

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const NAVER_CLIENT_ID = process.env.NAVER_CLIENT_ID!;
const NAVER_CLIENT_SECRET = process.env.NAVER_CLIENT_SECRET!;

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

// 계절/이벤트별 검색 키워드
const SEASONAL_KEYWORDS: { name: string; keywords: { query: string; category: string; ageStart: number; ageEnd: number }[] }[] = [
  {
    name: '🌸 봄 제품',
    keywords: [
      { query: '아기 봄옷', category: 'clothing', ageStart: 0, ageEnd: 36 },
      { query: '유아 바람막이', category: 'clothing', ageStart: 12, ageEnd: 84 },
      { query: '아기 외출복 봄', category: 'clothing', ageStart: 0, ageEnd: 48 },
      { query: '유아 우비', category: 'clothing', ageStart: 24, ageEnd: 84 },
      { query: '아기 자외선 차단제', category: 'etc', ageStart: 6, ageEnd: 84 },
    ],
  },
  {
    name: '☀️ 여름 제품',
    keywords: [
      { query: '아기 여름옷', category: 'clothing', ageStart: 0, ageEnd: 36 },
      { query: '유아 수영복', category: 'clothing', ageStart: 12, ageEnd: 84 },
      { query: '아기 래쉬가드', category: 'clothing', ageStart: 12, ageEnd: 84 },
      { query: '유아 물놀이', category: 'toy', ageStart: 6, ageEnd: 72 },
      { query: '아기 선크림', category: 'etc', ageStart: 6, ageEnd: 84 },
      { query: '유아 튜브', category: 'toy', ageStart: 12, ageEnd: 84 },
      { query: '아기 부채 선풍기', category: 'etc', ageStart: 0, ageEnd: 48 },
      { query: '유모차 선풍기', category: 'stroller', ageStart: 0, ageEnd: 36 },
    ],
  },
  {
    name: '🍂 가을 제품',
    keywords: [
      { query: '아기 가을옷', category: 'clothing', ageStart: 0, ageEnd: 36 },
      { query: '유아 가디건', category: 'clothing', ageStart: 6, ageEnd: 72 },
      { query: '아기 조끼', category: 'clothing', ageStart: 3, ageEnd: 48 },
      { query: '유아 등산화', category: 'clothing', ageStart: 24, ageEnd: 84 },
      { query: '아기 운동화', category: 'clothing', ageStart: 12, ageEnd: 72 },
    ],
  },
  {
    name: '❄️ 겨울 제품',
    keywords: [
      { query: '아기 겨울옷', category: 'clothing', ageStart: 0, ageEnd: 36 },
      { query: '유아 패딩', category: 'clothing', ageStart: 6, ageEnd: 84 },
      { query: '아기 방한우주복', category: 'clothing', ageStart: 0, ageEnd: 18 },
      { query: '유아 털모자', category: 'clothing', ageStart: 0, ageEnd: 72 },
      { query: '아기 장갑', category: 'clothing', ageStart: 12, ageEnd: 84 },
      { query: '유모차 방한커버', category: 'stroller', ageStart: 0, ageEnd: 36 },
      { query: '아기 발토시', category: 'clothing', ageStart: 0, ageEnd: 24 },
      { query: '유아 핫팩', category: 'etc', ageStart: 12, ageEnd: 84 },
    ],
  },
  {
    name: '🎂 백일/돌잔치',
    keywords: [
      { query: '백일상 차림', category: 'etc', ageStart: 3, ageEnd: 3 },
      { query: '돌잔치 한복', category: 'clothing', ageStart: 10, ageEnd: 14 },
      { query: '돌반지', category: 'etc', ageStart: 10, ageEnd: 14 },
      { query: '돌잡이 세트', category: 'toy', ageStart: 10, ageEnd: 14 },
      { query: '백일 한복', category: 'clothing', ageStart: 3, ageEnd: 4 },
      { query: '돌잔치 드레스', category: 'clothing', ageStart: 10, ageEnd: 14 },
    ],
  },
  {
    name: '🎄 크리스마스/연말',
    keywords: [
      { query: '아기 산타복', category: 'clothing', ageStart: 0, ageEnd: 48 },
      { query: '유아 크리스마스', category: 'toy', ageStart: 6, ageEnd: 84 },
      { query: '아기 연말 선물', category: 'toy', ageStart: 0, ageEnd: 72 },
      { query: '유아 파티 드레스', category: 'clothing', ageStart: 12, ageEnd: 84 },
    ],
  },
  {
    name: '🎁 선물세트',
    keywords: [
      { query: '신생아 선물세트', category: 'etc', ageStart: 0, ageEnd: 3 },
      { query: '아기 출산선물', category: 'etc', ageStart: 0, ageEnd: 6 },
      { query: '돌선물 세트', category: 'toy', ageStart: 10, ageEnd: 14 },
      { query: '유아 선물 포장', category: 'etc', ageStart: 0, ageEnd: 72 },
      { query: '아기 금반지', category: 'etc', ageStart: 0, ageEnd: 24 },
    ],
  },
  {
    name: '🏫 어린이집/유치원',
    keywords: [
      { query: '어린이집 준비물', category: 'etc', ageStart: 12, ageEnd: 84 },
      { query: '유아 실내화', category: 'clothing', ageStart: 12, ageEnd: 84 },
      { query: '어린이집 가방', category: 'etc', ageStart: 12, ageEnd: 84 },
      { query: '유아 이름표', category: 'etc', ageStart: 12, ageEnd: 84 },
      { query: '어린이집 낮잠이불', category: 'furniture', ageStart: 12, ageEnd: 72 },
      { query: '유아 도시락통', category: 'feeding', ageStart: 24, ageEnd: 84 },
    ],
  },
];

interface NaverProduct {
  title: string;
  image: string;
  brand: string;
  maker: string;
}

function cleanTitle(title: string): string {
  return title.replace(/<[^>]*>/g, '').trim();
}

async function searchNaverShopping(query: string, display: number = 12): Promise<NaverProduct[]> {
  const encodedQuery = encodeURIComponent(query);
  const url = `https://openapi.naver.com/v1/search/shop.json?query=${encodedQuery}&display=${display}&sort=sim`;

  try {
    const response = await fetch(url, {
      headers: {
        'X-Naver-Client-Id': NAVER_CLIENT_ID,
        'X-Naver-Client-Secret': NAVER_CLIENT_SECRET,
      },
    });

    if (!response.ok) return [];
    const data = await response.json();
    return data.items || [];
  } catch {
    return [];
  }
}

async function main() {
  console.log('\n🗓️  Mommy Picks - 계절/이벤트 제품 수집\n');
  console.log('━'.repeat(50));

  const allProducts: {
    name: string;
    brand: string;
    category: string;
    image_url: string | null;
    recommended_age_start: number;
    recommended_age_end: number;
  }[] = [];

  for (const season of SEASONAL_KEYWORDS) {
    console.log(`\n${season.name} 수집 중...`);

    for (const kw of season.keywords) {
      const items = await searchNaverShopping(kw.query, 8);

      if (items.length > 0) {
        const products = items.map(item => ({
          name: cleanTitle(item.title).substring(0, 200),
          brand: (item.brand || item.maker || '브랜드 미상').substring(0, 100),
          category: kw.category,
          image_url: item.image || null,
          recommended_age_start: kw.ageStart,
          recommended_age_end: kw.ageEnd,
        }));
        allProducts.push(...products);
        console.log(`   ✓ "${kw.query}" - ${items.length}개`);
      }

      await new Promise(r => setTimeout(r, 200));
    }
  }

  // 중복 제거
  const seen = new Set<string>();
  const uniqueProducts = allProducts.filter(p => {
    const key = p.name.substring(0, 50).toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  console.log('\n' + '━'.repeat(50));
  console.log(`📊 총 ${allProducts.length}개 중 ${uniqueProducts.length}개 고유 제품`);

  // 저장
  console.log('\n💾 Supabase에 저장 중...');

  const batchSize = 50;
  let saved = 0;

  for (let i = 0; i < uniqueProducts.length; i += batchSize) {
    const batch = uniqueProducts.slice(i, i + batchSize);

    const { data, error } = await supabase
      .from('products')
      .upsert(batch, { onConflict: 'name,brand', ignoreDuplicates: true })
      .select();

    if (!error) {
      saved += data?.length || 0;
    }
  }

  console.log(`   ✓ ${saved}개 저장 완료`);

  // 최종 DB 통계
  const { count } = await supabase
    .from('products')
    .select('*', { count: 'exact', head: true });

  console.log(`\n📊 DB 총 제품 수: ${count}개`);
  console.log('\n🎉 계절/이벤트 제품 수집 완료!\n');
}

main().catch(console.error);
