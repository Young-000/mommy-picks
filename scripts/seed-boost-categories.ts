/**
 * 약한 카테고리 보강 스크립트
 *
 * diaper, stroller 등 제품 수가 적은 카테고리를 보강합니다.
 *
 * 실행: npx tsx scripts/seed-boost-categories.ts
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

// 보강할 카테고리 키워드
const BOOST_KEYWORDS: { category: string; keywords: { query: string; ageStart: number; ageEnd: number }[] }[] = [
  {
    category: 'diaper',
    keywords: [
      { query: '신생아 기저귀', ageStart: 0, ageEnd: 3 },
      { query: '밤 기저귀', ageStart: 3, ageEnd: 36 },
      { query: '수영 기저귀', ageStart: 6, ageEnd: 36 },
      { query: '천 기저귀', ageStart: 0, ageEnd: 24 },
      { query: '팬티 기저귀', ageStart: 12, ageEnd: 48 },
      { query: '기저귀 XL', ageStart: 12, ageEnd: 48 },
      { query: '기저귀 점보', ageStart: 12, ageEnd: 48 },
      { query: '물티슈 아기', ageStart: 0, ageEnd: 72 },
      { query: '기저귀 발진 크림', ageStart: 0, ageEnd: 36 },
      { query: '기저귀 갈이대', ageStart: 0, ageEnd: 24 },
    ],
  },
  {
    category: 'stroller',
    keywords: [
      { query: '디럭스 유모차', ageStart: 0, ageEnd: 48 },
      { query: '휴대용 유모차', ageStart: 6, ageEnd: 48 },
      { query: '절충형 유모차', ageStart: 0, ageEnd: 48 },
      { query: '유모차 악세사리', ageStart: 0, ageEnd: 48 },
      { query: '유모차 레인커버', ageStart: 0, ageEnd: 48 },
      { query: '유모차 핸드머프', ageStart: 0, ageEnd: 48 },
      { query: '유모차 컵홀더', ageStart: 0, ageEnd: 48 },
      { query: '신생아 카시트', ageStart: 0, ageEnd: 12 },
      { query: '주니어 카시트', ageStart: 36, ageEnd: 84 },
      { query: '부스터 시트', ageStart: 48, ageEnd: 84 },
      { query: '카시트 아이소픽스', ageStart: 0, ageEnd: 72 },
      { query: '회전형 카시트', ageStart: 0, ageEnd: 48 },
    ],
  },
  {
    category: 'book',
    keywords: [
      { query: '아기 헝겊책', ageStart: 0, ageEnd: 12 },
      { query: '목욕 책', ageStart: 6, ageEnd: 36 },
      { query: '팝업북 유아', ageStart: 12, ageEnd: 60 },
      { query: '잠자리 동화책', ageStart: 6, ageEnd: 72 },
      { query: '아기 전집', ageStart: 0, ageEnd: 72 },
      { query: '유아 동화 세트', ageStart: 24, ageEnd: 84 },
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

async function searchNaverShopping(query: string, display: number = 10): Promise<NaverProduct[]> {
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
  console.log('\n📈 Mommy Picks - 약한 카테고리 보강\n');
  console.log('━'.repeat(50));

  const allProducts: {
    name: string;
    brand: string;
    category: string;
    image_url: string | null;
    recommended_age_start: number;
    recommended_age_end: number;
  }[] = [];

  for (const catData of BOOST_KEYWORDS) {
    console.log(`\n📦 ${catData.category.toUpperCase()} 카테고리 보강...`);

    for (const kw of catData.keywords) {
      const items = await searchNaverShopping(kw.query, 10);

      if (items.length > 0) {
        const products = items.map(item => ({
          name: cleanTitle(item.title).substring(0, 200),
          brand: (item.brand || item.maker || '브랜드 미상').substring(0, 100),
          category: catData.category,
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
  console.log('\n🎉 카테고리 보강 완료!\n');
}

main().catch(console.error);
