/**
 * 개월수별 맞춤 제품 수집 스크립트
 *
 * 아기 개월수에 맞는 제품을 수집합니다.
 *
 * 실행: npx tsx scripts/seed-by-age.ts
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

// 개월수별 검색 키워드
const AGE_KEYWORDS: {
  age: { start: number; end: number };
  label: string;
  keywords: { query: string; category: string }[];
}[] = [
  {
    age: { start: 0, end: 3 },
    label: '0-3개월 신생아',
    keywords: [
      { query: '신생아 젖병', category: 'feeding' },
      { query: '신생아 기저귀', category: 'diaper' },
      { query: '신생아 속싸개', category: 'clothing' },
      { query: '신생아 모빌', category: 'furniture' },
      { query: '신생아 바운서', category: 'furniture' },
      { query: '아기 손싸개', category: 'clothing' },
      { query: '배냇저고리', category: 'clothing' },
      { query: '신생아 모자', category: 'clothing' },
    ],
  },
  {
    age: { start: 4, end: 6 },
    label: '4-6개월',
    keywords: [
      { query: '4개월 장난감', category: 'toy' },
      { query: '5개월 아기 발달', category: 'toy' },
      { query: '6개월 이유식 시작', category: 'feeding' },
      { query: '이유식 첫술', category: 'feeding' },
      { query: '아기 범보', category: 'furniture' },
      { query: '치발기 6개월', category: 'toy' },
      { query: '오볼', category: 'toy' },
      { query: '아기 거울 장난감', category: 'toy' },
    ],
  },
  {
    age: { start: 7, end: 12 },
    label: '7-12개월',
    keywords: [
      { query: '돌아기 장난감', category: 'toy' },
      { query: '걸음마 보조기', category: 'toy' },
      { query: '돌잔치 한복', category: 'clothing' },
      { query: '돌반지', category: 'etc' },
      { query: '돌 선물', category: 'toy' },
      { query: '핑거푸드 간식', category: 'feeding' },
      { query: '아기 간식통', category: 'feeding' },
      { query: '걸음마 신발', category: 'clothing' },
    ],
  },
  {
    age: { start: 13, end: 24 },
    label: '13-24개월',
    keywords: [
      { query: '18개월 장난감', category: 'toy' },
      { query: '24개월 발달 놀이', category: 'toy' },
      { query: '두돌 선물', category: 'toy' },
      { query: '팬티 기저귀 배변훈련', category: 'diaper' },
      { query: '유아 퍼즐', category: 'toy' },
      { query: '블록 쌓기', category: 'toy' },
      { query: '역할놀이', category: 'toy' },
      { query: '유아 크레용', category: 'toy' },
    ],
  },
  {
    age: { start: 25, end: 36 },
    label: '25-36개월',
    keywords: [
      { query: '세돌 장난감', category: 'toy' },
      { query: '3살 그림책', category: 'book' },
      { query: '유아 자전거', category: 'toy' },
      { query: '킥보드 유아', category: 'toy' },
      { query: '유아 색연필', category: 'toy' },
      { query: '점토놀이', category: 'toy' },
      { query: '소꿉놀이 세트', category: 'toy' },
      { query: '유아 퍼즐 30조각', category: 'toy' },
    ],
  },
  {
    age: { start: 37, end: 60 },
    label: '37-60개월 (유아)',
    keywords: [
      { query: '5세 장난감', category: 'toy' },
      { query: '유아 보드게임', category: 'toy' },
      { query: '한글 공부', category: 'book' },
      { query: '숫자 놀이', category: 'book' },
      { query: '유치원 가방', category: 'etc' },
      { query: '어린이 가위', category: 'toy' },
      { query: '스티커북', category: 'book' },
      { query: '과학 실험 키트', category: 'toy' },
    ],
  },
  {
    age: { start: 61, end: 84 },
    label: '61-84개월 (취학전)',
    keywords: [
      { query: '초등 준비', category: 'book' },
      { query: '7세 학습', category: 'book' },
      { query: '코딩 교구', category: 'toy' },
      { query: '어린이 책상', category: 'furniture' },
      { query: '어린이 의자', category: 'furniture' },
      { query: '레고 테크닉', category: 'toy' },
      { query: '어린이 시계', category: 'etc' },
      { query: '초등 백팩', category: 'etc' },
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

async function searchNaverShopping(query: string, display: number = 15): Promise<NaverProduct[]> {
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

function transformProduct(
  item: NaverProduct,
  category: string,
  ageStart: number,
  ageEnd: number
) {
  return {
    name: cleanTitle(item.title).substring(0, 200),
    brand: (item.brand || item.maker || '브랜드 미상').substring(0, 100),
    category,
    image_url: item.image || null,
    recommended_age_start: ageStart,
    recommended_age_end: ageEnd,
  };
}

async function main() {
  console.log('\n👶 Mommy Picks - 개월수별 제품 수집\n');
  console.log('━'.repeat(50));

  const allProducts: ReturnType<typeof transformProduct>[] = [];
  const ageStats: Record<string, number> = {};

  for (const ageGroup of AGE_KEYWORDS) {
    console.log(`\n📅 ${ageGroup.label} 제품 수집...`);
    ageStats[ageGroup.label] = 0;

    for (const { query, category } of ageGroup.keywords) {
      const items = await searchNaverShopping(query, 10);

      if (items.length > 0) {
        const products = items.map(item =>
          transformProduct(item, category, ageGroup.age.start, ageGroup.age.end)
        );
        allProducts.push(...products);
        ageStats[ageGroup.label] += items.length;
        console.log(`   ✓ "${query}" - ${items.length}개`);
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

  // 연령대별 통계
  console.log('\n📈 연령대별 수집량:');
  Object.entries(ageStats).forEach(([age, count]) => {
    console.log(`   ${age.padEnd(20)} ${count}개`);
  });

  // 최종 DB 통계
  const { count } = await supabase
    .from('products')
    .select('*', { count: 'exact', head: true });

  console.log(`\n📊 DB 총 제품 수: ${count}개`);
  console.log('\n🎉 개월수별 제품 수집 완료!\n');
}

main().catch(console.error);
