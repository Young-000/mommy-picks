/**
 * 특수 카테고리 제품 수집 스크립트
 *
 * 안전용품, 교육용품, 계절용품 등 특수 카테고리를 수집합니다.
 *
 * 실행: npx tsx scripts/seed-specialty.ts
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

// 특수 카테고리별 검색 키워드
const SPECIALTY_KEYWORDS: { name: string; keywords: { query: string; category: string; ageStart: number; ageEnd: number }[] }[] = [
  {
    name: '안전용품',
    keywords: [
      { query: '아기 안전문', category: 'furniture', ageStart: 6, ageEnd: 36 },
      { query: '코너 보호대', category: 'furniture', ageStart: 6, ageEnd: 36 },
      { query: '콘센트 커버', category: 'etc', ageStart: 6, ageEnd: 60 },
      { query: '서랍 잠금장치', category: 'furniture', ageStart: 6, ageEnd: 36 },
      { query: '미끄럼 방지', category: 'etc', ageStart: 6, ageEnd: 60 },
      { query: '욕실 안전', category: 'etc', ageStart: 0, ageEnd: 60 },
    ],
  },
  {
    name: '교육/학습용품',
    keywords: [
      { query: '아기 플래시카드', category: 'book', ageStart: 6, ageEnd: 36 },
      { query: '한글 카드', category: 'book', ageStart: 24, ageEnd: 72 },
      { query: '영어 카드', category: 'book', ageStart: 24, ageEnd: 72 },
      { query: '숫자 학습', category: 'book', ageStart: 24, ageEnd: 72 },
      { query: '몬테소리 교구', category: 'toy', ageStart: 12, ageEnd: 72 },
      { query: '오르다 교구', category: 'toy', ageStart: 24, ageEnd: 84 },
      { query: '가베 교구', category: 'toy', ageStart: 36, ageEnd: 84 },
    ],
  },
  {
    name: '외출/여행용품',
    keywords: [
      { query: '유아 캐리어 가방', category: 'etc', ageStart: 12, ageEnd: 84 },
      { query: '아기 백팩', category: 'etc', ageStart: 24, ageEnd: 84 },
      { query: '기저귀 가방', category: 'etc', ageStart: 0, ageEnd: 36 },
      { query: '수유 케이프', category: 'etc', ageStart: 0, ageEnd: 12 },
      { query: '휴대용 젖병', category: 'feeding', ageStart: 0, ageEnd: 24 },
      { query: '이유식 보온통', category: 'feeding', ageStart: 6, ageEnd: 24 },
    ],
  },
  {
    name: '수면용품',
    keywords: [
      { query: '아기 이불', category: 'furniture', ageStart: 0, ageEnd: 72 },
      { query: '아기 베개', category: 'furniture', ageStart: 12, ageEnd: 72 },
      { query: '수면 조끼', category: 'clothing', ageStart: 0, ageEnd: 36 },
      { query: '백색소음기', category: 'etc', ageStart: 0, ageEnd: 24 },
      { query: '아기 침대 가드', category: 'furniture', ageStart: 6, ageEnd: 60 },
      { query: '수유 램프', category: 'furniture', ageStart: 0, ageEnd: 24 },
    ],
  },
  {
    name: '목욕/위생용품',
    keywords: [
      { query: '아기 욕조 의자', category: 'furniture', ageStart: 6, ageEnd: 24 },
      { query: '아기 목욕 타월', category: 'etc', ageStart: 0, ageEnd: 36 },
      { query: '아기 면봉', category: 'etc', ageStart: 0, ageEnd: 36 },
      { query: '유아 칫솔', category: 'etc', ageStart: 6, ageEnd: 72 },
      { query: '아기 손톱깎이', category: 'etc', ageStart: 0, ageEnd: 36 },
      { query: '비접촉 체온계', category: 'etc', ageStart: 0, ageEnd: 72 },
    ],
  },
  {
    name: '발달 장난감',
    keywords: [
      { query: '감각 놀이 장난감', category: 'toy', ageStart: 0, ageEnd: 24 },
      { query: '소근육 발달', category: 'toy', ageStart: 6, ageEnd: 36 },
      { query: '대근육 발달', category: 'toy', ageStart: 12, ageEnd: 48 },
      { query: '인지 발달 장난감', category: 'toy', ageStart: 6, ageEnd: 48 },
      { query: '언어 발달 장난감', category: 'toy', ageStart: 12, ageEnd: 48 },
      { query: '창의력 놀이', category: 'toy', ageStart: 24, ageEnd: 84 },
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
  console.log('\n🎯 Mommy Picks - 특수 카테고리 제품 수집\n');
  console.log('━'.repeat(50));

  const allProducts: {
    name: string;
    brand: string;
    category: string;
    image_url: string | null;
    recommended_age_start: number;
    recommended_age_end: number;
  }[] = [];

  for (const specialty of SPECIALTY_KEYWORDS) {
    console.log(`\n📦 ${specialty.name} 수집 중...`);

    for (const kw of specialty.keywords) {
      const items = await searchNaverShopping(kw.query, 10);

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
  console.log('\n🎉 특수 카테고리 수집 완료!\n');
}

main().catch(console.error);
