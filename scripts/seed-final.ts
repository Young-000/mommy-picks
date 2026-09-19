/**
 * 최종 제품 수집 스크립트
 *
 * 5000개 목표 달성을 위한 추가 제품을 수집합니다.
 *
 * 실행: npx tsx scripts/seed-final.ts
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

// 최종 수집 키워드 (다양한 카테고리 보강)
const FINAL_KEYWORDS: { query: string; category: string; ageStart: number; ageEnd: number }[] = [
  // 장난감 추가
  { query: '아기 촉감 놀이', category: 'toy', ageStart: 0, ageEnd: 24 },
  { query: '유아 미니카', category: 'toy', ageStart: 24, ageEnd: 84 },
  { query: '인형의 집', category: 'toy', ageStart: 36, ageEnd: 84 },
  { query: '유아 낚시 놀이', category: 'toy', ageStart: 18, ageEnd: 60 },

  // 책 추가
  { query: '유아 명작동화', category: 'book', ageStart: 24, ageEnd: 84 },
  { query: '아기 색칠공부', category: 'book', ageStart: 24, ageEnd: 72 },
  { query: '유아 창작동화', category: 'book', ageStart: 24, ageEnd: 84 },
  { query: '아기 자연관찰', category: 'book', ageStart: 18, ageEnd: 72 },

  // 수유용품 추가
  { query: '젖병 보관함', category: 'feeding', ageStart: 0, ageEnd: 24 },
  { query: '아기 간식통', category: 'feeding', ageStart: 6, ageEnd: 48 },
  { query: '유아 물병', category: 'feeding', ageStart: 12, ageEnd: 84 },
  { query: '아기 포크 스푼', category: 'feeding', ageStart: 6, ageEnd: 36 },

  // 기저귀 용품 추가
  { query: '기저귀 정리함', category: 'diaper', ageStart: 0, ageEnd: 36 },
  { query: '아기 물티슈 케이스', category: 'diaper', ageStart: 0, ageEnd: 48 },
  { query: '기저귀 파우치', category: 'diaper', ageStart: 0, ageEnd: 36 },
  { query: '휴대용 물티슈', category: 'diaper', ageStart: 0, ageEnd: 72 },

  // 의류 추가
  { query: '아기 드레스', category: 'clothing', ageStart: 0, ageEnd: 48 },
  { query: '유아 정장', category: 'clothing', ageStart: 12, ageEnd: 84 },
  { query: '아기 양말 세트', category: 'clothing', ageStart: 0, ageEnd: 36 },
  { query: '유아 원피스', category: 'clothing', ageStart: 12, ageEnd: 84 },

  // 유모차/카시트 추가
  { query: '유모차 모기장', category: 'stroller', ageStart: 0, ageEnd: 48 },
  { query: '카시트 목베개', category: 'stroller', ageStart: 6, ageEnd: 72 },
  { query: '유모차 발판', category: 'stroller', ageStart: 24, ageEnd: 72 },
  { query: '유모차 정리백', category: 'stroller', ageStart: 0, ageEnd: 48 },

  // 가구 추가
  { query: '아기 옷장', category: 'furniture', ageStart: 0, ageEnd: 84 },
  { query: '유아 서랍장', category: 'furniture', ageStart: 0, ageEnd: 84 },
  { query: '아기 매트 두꺼운', category: 'furniture', ageStart: 0, ageEnd: 48 },
  { query: '유아 텐트', category: 'furniture', ageStart: 12, ageEnd: 84 },

  // 기타 추가
  { query: '아기 사진앨범', category: 'etc', ageStart: 0, ageEnd: 84 },
  { query: '유아 손세정제', category: 'etc', ageStart: 6, ageEnd: 84 },
  { query: '아기 향수', category: 'etc', ageStart: 0, ageEnd: 36 },
  { query: '유아 선글라스', category: 'etc', ageStart: 12, ageEnd: 84 },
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
  console.log('\n🏁 Mommy Picks - 최종 제품 수집 (5000개 목표)\n');
  console.log('━'.repeat(50));

  const allProducts: {
    name: string;
    brand: string;
    category: string;
    image_url: string | null;
    recommended_age_start: number;
    recommended_age_end: number;
  }[] = [];

  for (const kw of FINAL_KEYWORDS) {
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
    console.log('\n🎉🎉🎉 5,000개 목표 달성! 🎉🎉🎉\n');
  } else {
    console.log(`\n📈 목표까지 ${5000 - (count || 0)}개 남음\n`);
  }
}

main().catch(console.error);
