/**
 * 프리미엄/특수 제품 수집 스크립트
 *
 * 프리미엄 브랜드, 친환경 제품, 스마트 육아용품 등을 수집합니다.
 *
 * 실행: npx tsx scripts/seed-premium.ts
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

// 프리미엄/특수 카테고리별 검색 키워드
const PREMIUM_KEYWORDS: { name: string; keywords: { query: string; category: string; ageStart: number; ageEnd: number }[] }[] = [
  {
    name: '🌿 친환경/오가닉',
    keywords: [
      { query: '오가닉 아기옷', category: 'clothing', ageStart: 0, ageEnd: 36 },
      { query: '유기농 기저귀', category: 'diaper', ageStart: 0, ageEnd: 36 },
      { query: '친환경 장난감', category: 'toy', ageStart: 6, ageEnd: 72 },
      { query: '천연 아기 세제', category: 'etc', ageStart: 0, ageEnd: 72 },
      { query: '유기농 이유식', category: 'feeding', ageStart: 6, ageEnd: 24 },
      { query: '친환경 젖병', category: 'feeding', ageStart: 0, ageEnd: 24 },
    ],
  },
  {
    name: '📱 스마트 육아',
    keywords: [
      { query: '아기 모니터 카메라', category: 'etc', ageStart: 0, ageEnd: 36 },
      { query: '스마트 체온계', category: 'etc', ageStart: 0, ageEnd: 72 },
      { query: '수유량 측정기', category: 'feeding', ageStart: 0, ageEnd: 12 },
      { query: '아기 수면 센서', category: 'etc', ageStart: 0, ageEnd: 24 },
      { query: '스마트 분유제조기', category: 'feeding', ageStart: 0, ageEnd: 18 },
      { query: '아기 체중계', category: 'etc', ageStart: 0, ageEnd: 36 },
    ],
  },
  {
    name: '✨ 프리미엄 브랜드',
    keywords: [
      { query: '롤프 장난감', category: 'toy', ageStart: 12, ageEnd: 72 },
      { query: '보리보리 유아', category: 'etc', ageStart: 0, ageEnd: 48 },
      { query: '닥터브라운 젖병', category: 'feeding', ageStart: 0, ageEnd: 24 },
      { query: '맥시코시 카시트', category: 'stroller', ageStart: 0, ageEnd: 72 },
      { query: '베이비젠 요요', category: 'stroller', ageStart: 0, ageEnd: 48 },
      { query: '누나 유모차', category: 'stroller', ageStart: 0, ageEnd: 48 },
    ],
  },
  {
    name: '🎨 창의력 발달',
    keywords: [
      { query: '미술놀이 세트', category: 'toy', ageStart: 24, ageEnd: 84 },
      { query: '유아 점토', category: 'toy', ageStart: 24, ageEnd: 84 },
      { query: '물감놀이', category: 'toy', ageStart: 24, ageEnd: 84 },
      { query: '스티커북 유아', category: 'book', ageStart: 18, ageEnd: 72 },
      { query: '컬러링북 아기', category: 'book', ageStart: 24, ageEnd: 84 },
      { query: '모래놀이 테이블', category: 'toy', ageStart: 18, ageEnd: 72 },
    ],
  },
  {
    name: '🏃 활동/운동',
    keywords: [
      { query: '유아 자전거', category: 'toy', ageStart: 24, ageEnd: 84 },
      { query: '아기 킥보드', category: 'toy', ageStart: 24, ageEnd: 84 },
      { query: '유아 트램폴린', category: 'toy', ageStart: 24, ageEnd: 84 },
      { query: '아기 수영 튜브', category: 'toy', ageStart: 6, ageEnd: 48 },
      { query: '유아 농구대', category: 'toy', ageStart: 24, ageEnd: 84 },
      { query: '실내 그네', category: 'furniture', ageStart: 12, ageEnd: 60 },
    ],
  },
  {
    name: '🍼 수유/이유식 도구',
    keywords: [
      { query: '이유식 마스터기', category: 'feeding', ageStart: 6, ageEnd: 24 },
      { query: '실리콘 이유식 용기', category: 'feeding', ageStart: 6, ageEnd: 36 },
      { query: '아기 빨대컵', category: 'feeding', ageStart: 6, ageEnd: 36 },
      { query: '이유식 스푼 세트', category: 'feeding', ageStart: 6, ageEnd: 24 },
      { query: '아기 턱받이', category: 'feeding', ageStart: 4, ageEnd: 24 },
      { query: '흡착 식판', category: 'feeding', ageStart: 6, ageEnd: 36 },
    ],
  },
  {
    name: '📚 학습/교육',
    keywords: [
      { query: '한글 사운드북', category: 'book', ageStart: 12, ageEnd: 60 },
      { query: '영어 동요 책', category: 'book', ageStart: 6, ageEnd: 72 },
      { query: '숫자 퍼즐', category: 'toy', ageStart: 24, ageEnd: 72 },
      { query: '알파벳 블록', category: 'toy', ageStart: 18, ageEnd: 60 },
      { query: '인지발달 책', category: 'book', ageStart: 6, ageEnd: 36 },
      { query: '촉감 사운드북', category: 'book', ageStart: 3, ageEnd: 24 },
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
  console.log('\n✨ Mommy Picks - 프리미엄/특수 제품 수집\n');
  console.log('━'.repeat(50));

  const allProducts: {
    name: string;
    brand: string;
    category: string;
    image_url: string | null;
    recommended_age_start: number;
    recommended_age_end: number;
  }[] = [];

  for (const premium of PREMIUM_KEYWORDS) {
    console.log(`\n${premium.name} 수집 중...`);

    for (const kw of premium.keywords) {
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
  console.log('\n🎉 프리미엄/특수 제품 수집 완료!\n');
}

main().catch(console.error);
