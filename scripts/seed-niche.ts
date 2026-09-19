/**
 * 니치 카테고리 제품 수집
 *
 * 특수한 니즈에 맞는 니치 제품을 수집합니다.
 *
 * 실행: npx tsx scripts/seed-niche.ts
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

// 니치 카테고리 키워드
const NICHE_KEYWORDS: { query: string; category: string; ageStart: number; ageEnd: number }[] = [
  // 특수 니즈
  { query: '조산아 기저귀', category: 'diaper', ageStart: 0, ageEnd: 3 },
  { query: '대두 아기 모자', category: 'clothing', ageStart: 0, ageEnd: 24 },
  { query: '왼손잡이 가위', category: 'toy', ageStart: 36, ageEnd: 84 },

  // 음악/예술
  { query: '유아 피아노', category: 'toy', ageStart: 24, ageEnd: 84 },
  { query: '아기 드럼', category: 'toy', ageStart: 12, ageEnd: 60 },
  { query: '유아 미술 도구', category: 'toy', ageStart: 24, ageEnd: 84 },

  // STEM 교육
  { query: '유아 과학 실험', category: 'toy', ageStart: 36, ageEnd: 84 },
  { query: '어린이 현미경', category: 'toy', ageStart: 48, ageEnd: 84 },
  { query: '유아 로봇 장난감', category: 'toy', ageStart: 36, ageEnd: 84 },

  // 캐릭터 제품
  { query: '뽀로로 식판', category: 'feeding', ageStart: 12, ageEnd: 60 },
  { query: '핑크퐁 장난감', category: 'toy', ageStart: 6, ageEnd: 48 },
  { query: '타요 장난감', category: 'toy', ageStart: 24, ageEnd: 72 },
  { query: '캐치티니핑', category: 'toy', ageStart: 36, ageEnd: 84 },

  // 야외 활동
  { query: '유아 텐트', category: 'toy', ageStart: 24, ageEnd: 84 },
  { query: '아기 슬리핑백', category: 'etc', ageStart: 6, ageEnd: 48 },
  { query: '유아 등산 배낭', category: 'etc', ageStart: 36, ageEnd: 84 },

  // 인테리어
  { query: '아기방 월데코', category: 'furniture', ageStart: 0, ageEnd: 72 },
  { query: '키재기 벽걸이', category: 'furniture', ageStart: 0, ageEnd: 84 },
  { query: '유아 책장', category: 'furniture', ageStart: 12, ageEnd: 84 },

  // 건강/위생
  { query: '아기 코세척기', category: 'etc', ageStart: 0, ageEnd: 48 },
  { query: '유아 마스크', category: 'etc', ageStart: 24, ageEnd: 84 },
  { query: '아기 구강티슈', category: 'etc', ageStart: 0, ageEnd: 36 },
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

async function searchNaverShopping(query: string, display: number = 8): Promise<NaverProduct[]> {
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
  console.log('\n🎯 Mommy Picks - 니치 카테고리 수집\n');
  console.log('━'.repeat(50));

  const allProducts: {
    name: string;
    brand: string;
    category: string;
    image_url: string | null;
    recommended_age_start: number;
    recommended_age_end: number;
  }[] = [];

  for (const kw of NICHE_KEYWORDS) {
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
  console.log('\n🎉 니치 카테고리 수집 완료!\n');
}

main().catch(console.error);
