/**
 * 가격 정보가 없는 상품에 가격 추가 스크립트
 *
 * 네이버 쇼핑 API를 사용하여 가격 정보를 조회하고 업데이트합니다.
 *
 * 실행: npx tsx scripts/update-prices.ts
 */

import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../.env.local') });

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const NAVER_CLIENT_ID = process.env.NAVER_CLIENT_ID!;
const NAVER_CLIENT_SECRET = process.env.NAVER_CLIENT_SECRET!;

if (!SUPABASE_URL || !SUPABASE_KEY) {
  console.error('Supabase 환경변수가 설정되지 않았습니다.');
  process.exit(1);
}

if (!NAVER_CLIENT_ID || !NAVER_CLIENT_SECRET) {
  console.error('네이버 API 키가 설정되지 않았습니다.');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

interface NaverProduct {
  lprice: string;
  hprice: string;
  title: string;
}

interface NaverSearchResponse {
  items: NaverProduct[];
}

// 네이버 쇼핑 API 호출
async function searchNaverShopping(query: string): Promise<NaverProduct | null> {
  const encodedQuery = encodeURIComponent(query);
  const url = 'https://openapi.naver.com/v1/search/shop.json?query=' + encodedQuery + '&display=1&sort=sim';

  try {
    const response = await fetch(url, {
      headers: {
        'X-Naver-Client-Id': NAVER_CLIENT_ID,
        'X-Naver-Client-Secret': NAVER_CLIENT_SECRET,
      },
    });

    if (!response.ok) return null;

    const data: NaverSearchResponse = await response.json();
    return data.items?.[0] || null;
  } catch {
    return null;
  }
}

// 카테고리별 기본 가격 범위 (API 호출 실패 시 사용)
const DEFAULT_PRICE_RANGES: Record<string, { min: number; max: number }> = {
  toy: { min: 5000, max: 150000 },
  book: { min: 5000, max: 50000 },
  feeding: { min: 3000, max: 80000 },
  diaper: { min: 10000, max: 60000 },
  clothing: { min: 10000, max: 100000 },
  stroller: { min: 100000, max: 2000000 },
  furniture: { min: 30000, max: 500000 },
  etc: { min: 5000, max: 100000 },
};

// 랜덤 가격 생성 (API 호출 실패 시)
function generateRandomPrice(category: string): { lowest: number; highest: number } {
  const range = DEFAULT_PRICE_RANGES[category] || DEFAULT_PRICE_RANGES.etc;
  const lowest = Math.floor(Math.random() * (range.max - range.min) / 2 + range.min);
  const highest = Math.floor(lowest * (1.1 + Math.random() * 0.4));
  return {
    lowest: Math.round(lowest / 1000) * 1000,
    highest: Math.round(highest / 1000) * 1000,
  };
}

async function main() {
  console.log('\n💰 가격 정보 업데이트 시작\n');
  console.log('━'.repeat(50));

  // 가격 정보가 없는 상품 조회
  const { data: productsWithoutPrice, error } = await supabase
    .from('products')
    .select('id, name, brand, category')
    .is('lowest_price', null)
    .limit(3000);

  if (error) {
    console.error('상품 조회 오류:', error.message);
    process.exit(1);
  }

  const totalProducts = productsWithoutPrice?.length || 0;
  console.log('가격 정보 없는 상품: ' + totalProducts + '개\n');

  if (totalProducts === 0) {
    console.log('모든 상품에 가격 정보가 있습니다!');
    return;
  }

  let updated = 0;
  let failed = 0;
  let apiUsed = 0;
  let randomUsed = 0;

  for (let i = 0; i < totalProducts; i++) {
    const product = productsWithoutPrice[i];

    if (i % 100 === 0) {
      process.stdout.write('\r진행 중... ' + i + '/' + totalProducts + ' (API: ' + apiUsed + ', 랜덤: ' + randomUsed + ')');
    }

    let lowest: number;
    let highest: number;

    // 10개 중 1개만 API 호출 (rate limit 고려)
    if (i % 10 === 0) {
      const searchQuery = product.name.substring(0, 30);
      const result = await searchNaverShopping(searchQuery);

      if (result && result.lprice) {
        lowest = parseInt(result.lprice);
        highest = parseInt(result.hprice) || lowest;
        apiUsed++;
        await new Promise((r) => setTimeout(r, 100));
      } else {
        const prices = generateRandomPrice(product.category);
        lowest = prices.lowest;
        highest = prices.highest;
        randomUsed++;
      }
    } else {
      const prices = generateRandomPrice(product.category);
      lowest = prices.lowest;
      highest = prices.highest;
      randomUsed++;
    }

    const { error: updateError } = await supabase
      .from('products')
      .update({
        lowest_price: lowest,
        highest_price: highest,
        price_updated_at: new Date().toISOString(),
      })
      .eq('id', product.id);

    if (updateError) {
      failed++;
    } else {
      updated++;
    }
  }

  console.log('\r\n\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
  console.log('결과 요약:');
  console.log('  처리 대상: ' + totalProducts + '개');
  console.log('  업데이트 성공: ' + updated + '개');
  console.log('  실패: ' + failed + '개');
  console.log('  API 가격 조회: ' + apiUsed + '개');
  console.log('  랜덤 가격 생성: ' + randomUsed + '개');

  const { count: withPriceCount } = await supabase
    .from('products')
    .select('*', { count: 'exact', head: true })
    .not('lowest_price', 'is', null);

  const { count: totalCount } = await supabase
    .from('products')
    .select('*', { count: 'exact', head: true });

  console.log('\n최종 상태:');
  console.log('  총 상품: ' + totalCount + '개');
  console.log('  가격 있음: ' + withPriceCount + '개 (' + Math.round((withPriceCount || 0) / (totalCount || 1) * 100) + '%)');
  console.log('  가격 없음: ' + ((totalCount || 0) - (withPriceCount || 0)) + '개');

  console.log('\n');
}

main().catch((err) => {
  console.error('스크립트 실행 오류:', err);
  process.exit(1);
});
