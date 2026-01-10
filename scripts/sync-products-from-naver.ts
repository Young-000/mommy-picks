#!/usr/bin/env npx ts-node
/**
 * 네이버 쇼핑 API를 통한 제품 자동 동기화 스크립트
 *
 * 실행: npx ts-node scripts/sync-products-from-naver.ts
 *
 * 기능:
 * - 카테고리별 인기 제품 수집
 * - DB에 없는 신규 제품만 추가
 * - 기존 제품의 가격 정보 업데이트
 * - 가격 히스토리 자동 저장
 */

import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import * as path from 'path';

// 환경변수 로드
dotenv.config({ path: path.resolve(__dirname, '../.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const naverClientId = process.env.NAVER_CLIENT_ID;
const naverClientSecret = process.env.NAVER_CLIENT_SECRET;

const supabase = createClient(supabaseUrl, supabaseKey);

// 카테고리별 검색 키워드
const CATEGORY_KEYWORDS: Record<string, string[]> = {
  toy: ['유아장난감', '아기장난감', '블록장난감', '교육완구', '뽀로로장난감', '레고듀플로'],
  book: ['유아책', '아기그림책', '사운드북', '영어동화책', '자장가책', '촉감책'],
  feeding: ['젖병', '분유포트', '아기식기', '이유식기', '수유쿠션', '젖병소독기'],
  stroller: ['유모차', '디럭스유모차', '휴대용유모차', '쌍둥이유모차', '유모차악세사리'],
  diaper: ['기저귀', '팬티기저귀', '밤기저귀', '물티슈', '기저귀가방'],
  furniture: ['아기침대', '바운서', '점퍼루', '아기식탁의자', '아기옷장'],
  clothing: ['아기옷', '유아옷', '신생아옷', '유아내의', '아기양말'],
};

// 카테고리 한글명
const CATEGORY_NAMES: Record<string, string> = {
  toy: '장난감',
  book: '책',
  feeding: '수유용품',
  stroller: '유모차',
  diaper: '기저귀',
  furniture: '가구',
  clothing: '의류',
};

interface NaverProduct {
  productId: string;
  title: string;
  lprice: string;
  hprice: string;
  mallName: string;
  image: string;
  link: string;
  brand: string;
  maker: string;
  category1: string;
  category2: string;
  category3: string;
  category4: string;
}

interface NaverSearchResponse {
  lastBuildDate: string;
  total: number;
  start: number;
  display: number;
  items: NaverProduct[];
}

// Rate limiting
const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
let lastRequestTime = 0;
const MIN_REQUEST_INTERVAL = 100; // 100ms (10 req/sec)

async function searchNaverShopping(query: string, display: number = 100): Promise<NaverProduct[]> {
  if (!naverClientId || !naverClientSecret) {
    console.log('⚠️  네이버 API 키가 설정되지 않았습니다. 샘플 데이터를 반환합니다.');
    return [];
  }

  // Rate limiting
  const now = Date.now();
  const elapsed = now - lastRequestTime;
  if (elapsed < MIN_REQUEST_INTERVAL) {
    await sleep(MIN_REQUEST_INTERVAL - elapsed);
  }
  lastRequestTime = Date.now();

  const url = new URL('https://openapi.naver.com/v1/search/shop.json');
  url.searchParams.set('query', query);
  url.searchParams.set('display', String(display));
  url.searchParams.set('sort', 'sim'); // 정확도순

  try {
    const response = await fetch(url.toString(), {
      headers: {
        'X-Naver-Client-Id': naverClientId,
        'X-Naver-Client-Secret': naverClientSecret,
      },
    });

    if (!response.ok) {
      console.error(`네이버 API 오류: ${response.status}`);
      return [];
    }

    const data: NaverSearchResponse = await response.json();
    return data.items || [];
  } catch (error) {
    console.error('네이버 API 호출 실패:', error);
    return [];
  }
}

// HTML 태그 제거
function cleanTitle(title: string): string {
  return title.replace(/<[^>]*>/g, '').trim();
}

// 브랜드 추출
function extractBrand(product: NaverProduct): string {
  if (product.brand && product.brand.trim()) {
    return product.brand.trim();
  }
  if (product.maker && product.maker.trim()) {
    return product.maker.trim();
  }
  if (product.mallName && product.mallName.trim()) {
    return product.mallName.trim();
  }
  return '기타';
}

// 연령대 추정 (제목 기반)
function estimateAgeRange(title: string): { min: number; max: number } {
  const lowerTitle = title.toLowerCase();

  if (lowerTitle.includes('신생아') || lowerTitle.includes('0개월')) {
    return { min: 0, max: 3 };
  }
  if (lowerTitle.includes('영아') || lowerTitle.includes('6개월')) {
    return { min: 3, max: 12 };
  }
  if (lowerTitle.includes('돌') || lowerTitle.includes('12개월')) {
    return { min: 12, max: 24 };
  }
  if (lowerTitle.includes('유아') || lowerTitle.includes('2세') || lowerTitle.includes('3세')) {
    return { min: 24, max: 48 };
  }
  if (lowerTitle.includes('어린이') || lowerTitle.includes('4세') || lowerTitle.includes('5세')) {
    return { min: 48, max: 84 };
  }

  // 기본값
  return { min: 0, max: 36 };
}

async function syncCategory(category: string, keywords: string[]): Promise<number> {
  console.log(`\n📦 카테고리: ${CATEGORY_NAMES[category]} (${category})`);

  let totalAdded = 0;
  let totalUpdated = 0;

  for (const keyword of keywords) {
    console.log(`  🔍 키워드: "${keyword}"`);

    const products = await searchNaverShopping(keyword, 50);

    if (products.length === 0) {
      console.log(`    ⚠️  결과 없음`);
      continue;
    }

    console.log(`    📥 ${products.length}개 제품 수집`);

    for (const product of products) {
      const name = cleanTitle(product.title);
      const brand = extractBrand(product);
      const lowestPrice = parseInt(product.lprice, 10) || null;
      const highestPrice = parseInt(product.hprice, 10) || lowestPrice;
      const ageRange = estimateAgeRange(name);

      // 이미 존재하는 제품인지 확인 (external_id로)
      const { data: existing } = await supabase
        .from('products')
        .select('id, lowest_price')
        .eq('external_id', product.productId)
        .eq('external_source', 'naver')
        .single();

      if (existing) {
        // 가격이 변경되었으면 업데이트
        if (existing.lowest_price !== lowestPrice && lowestPrice) {
          await supabase
            .from('products')
            .update({
              lowest_price: lowestPrice,
              highest_price: highestPrice,
              price_updated_at: new Date().toISOString(),
            })
            .eq('id', existing.id);

          // 가격 히스토리 저장
          await supabase.from('price_history').insert({
            product_id: existing.id,
            external_source: 'naver',
            lowest_price: lowestPrice,
            highest_price: highestPrice,
            mall_name: product.mallName,
            product_url: product.link,
          });

          totalUpdated++;
        }
      } else {
        // 신규 제품 추가
        const { error } = await supabase.from('products').insert({
          name,
          brand,
          category,
          image_url: product.image || null,
          external_id: product.productId,
          external_source: 'naver',
          lowest_price: lowestPrice,
          highest_price: highestPrice,
          price_updated_at: new Date().toISOString(),
          recommended_age_start: ageRange.min,
          recommended_age_end: ageRange.max,
          affiliate_url: product.link,
        });

        if (!error) {
          totalAdded++;
        }
      }
    }

    // 키워드 간 딜레이
    await sleep(200);
  }

  console.log(`  ✅ 추가: ${totalAdded}개, 업데이트: ${totalUpdated}개`);
  return totalAdded;
}

async function main() {
  console.log('🚀 제품 동기화 시작');
  console.log('=' .repeat(50));

  // 환경변수 확인
  if (!naverClientId || !naverClientSecret) {
    console.log('\n⚠️  네이버 API 키가 설정되지 않았습니다.');
    console.log('환경변수를 설정해주세요:');
    console.log('  NAVER_CLIENT_ID=your_client_id');
    console.log('  NAVER_CLIENT_SECRET=your_client_secret');
    console.log('\n네이버 API 키 발급: https://developers.naver.com/apps');
    console.log('\n샘플 모드로 실행합니다...\n');
  }

  let totalProducts = 0;

  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    const added = await syncCategory(category, keywords);
    totalProducts += added;
  }

  console.log('\n' + '=' .repeat(50));
  console.log(`🎉 동기화 완료! 총 ${totalProducts}개 신규 제품 추가`);

  // 현재 DB 상태 확인
  const { count } = await supabase
    .from('products')
    .select('*', { count: 'exact', head: true });

  console.log(`📊 현재 DB 제품 수: ${count}개`);
}

main().catch(console.error);
