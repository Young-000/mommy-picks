/**
 * 5000개 달성 스크립트
 *
 * 최종 목표 달성을 위한 보충 제품을 수집합니다.
 *
 * 실행: npx tsx scripts/seed-complete.ts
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

// 최종 보충 키워드
const COMPLETE_KEYWORDS: { query: string; category: string; ageStart: number; ageEnd: number }[] = [
  // 다양한 장난감
  { query: '유아 점핑', category: 'toy', ageStart: 24, ageEnd: 84 },
  { query: '아기 러그', category: 'toy', ageStart: 6, ageEnd: 36 },
  { query: '유아 볼풀공', category: 'toy', ageStart: 12, ageEnd: 72 },
  { query: '아기 분필', category: 'toy', ageStart: 24, ageEnd: 84 },
  { query: '유아 망원경', category: 'toy', ageStart: 36, ageEnd: 84 },

  // 추가 책
  { query: '아기 첫 낱말', category: 'book', ageStart: 12, ageEnd: 36 },
  { query: '유아 동물도감', category: 'book', ageStart: 24, ageEnd: 84 },
  { query: '아기 음식동화', category: 'book', ageStart: 18, ageEnd: 60 },

  // 수유용품 보충
  { query: '아기 수저통', category: 'feeding', ageStart: 6, ageEnd: 48 },
  { query: '유아 보온도시락', category: 'feeding', ageStart: 24, ageEnd: 84 },
  { query: '아기 식판 세트', category: 'feeding', ageStart: 6, ageEnd: 36 },

  // 기저귀 관련
  { query: '기저귀 수거함', category: 'diaper', ageStart: 0, ageEnd: 36 },
  { query: '아기 엉덩이 크림', category: 'diaper', ageStart: 0, ageEnd: 24 },

  // 의류 보충
  { query: '아기 슈트', category: 'clothing', ageStart: 0, ageEnd: 36 },
  { query: '유아 후드티', category: 'clothing', ageStart: 12, ageEnd: 84 },
  { query: '아기 베스트', category: 'clothing', ageStart: 6, ageEnd: 48 },

  // 유모차 악세사리
  { query: '유모차 핸들커버', category: 'stroller', ageStart: 0, ageEnd: 48 },
  { query: '카시트 미러', category: 'stroller', ageStart: 0, ageEnd: 48 },

  // 가구 보충
  { query: '아기 토퍼', category: 'furniture', ageStart: 0, ageEnd: 48 },
  { query: '유아 의자', category: 'furniture', ageStart: 12, ageEnd: 84 },

  // 기타 보충
  { query: '아기 목걸이형 도넛', category: 'etc', ageStart: 3, ageEnd: 24 },
  { query: '유아 머리띠', category: 'etc', ageStart: 0, ageEnd: 72 },
  { query: '아기 젖꼭지', category: 'etc', ageStart: 0, ageEnd: 24 },
  { query: '유아 헤어밴드', category: 'etc', ageStart: 0, ageEnd: 84 },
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
  console.log('\n🏆 Mommy Picks - 5000개 달성 최종 수집\n');
  console.log('━'.repeat(50));

  // 현재 개수 확인
  const { count: currentCount } = await supabase
    .from('products')
    .select('*', { count: 'exact', head: true });

  console.log(`📊 현재 제품 수: ${currentCount}개`);
  console.log(`📊 목표: 5,000개\n`);

  const allProducts: {
    name: string;
    brand: string;
    category: string;
    image_url: string | null;
    recommended_age_start: number;
    recommended_age_end: number;
  }[] = [];

  for (const kw of COMPLETE_KEYWORDS) {
    const items = await searchNaverShopping(kw.query, 12);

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

  if (count && count >= 5000) {
    console.log('\n');
    console.log('╔══════════════════════════════════════════════════════════╗');
    console.log('║     🎉🎉🎉 5,000개 목표 달성! 축하합니다! 🎉🎉🎉        ║');
    console.log('╚══════════════════════════════════════════════════════════╝');
    console.log('\n');
  } else {
    console.log(`\n📈 현재: ${count}개 / 목표: 5,000개 (${Math.round(((count || 0) / 5000) * 100)}%)\n`);
  }
}

main().catch(console.error);
