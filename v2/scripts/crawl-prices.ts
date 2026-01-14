import { createClient } from '@supabase/supabase-js';
import 'dotenv/config';

// Supabase 설정
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// Naver API 설정
const NAVER_CLIENT_ID = process.env.NAVER_CLIENT_ID!;
const NAVER_CLIENT_SECRET = process.env.NAVER_CLIENT_SECRET!;

// 환경변수 검증
const missing: string[] = [];
if (!supabaseUrl) missing.push('NEXT_PUBLIC_SUPABASE_URL');
if (!supabaseKey) missing.push('NEXT_PUBLIC_SUPABASE_ANON_KEY');
if (!NAVER_CLIENT_ID) missing.push('NAVER_CLIENT_ID');
if (!NAVER_CLIENT_SECRET) missing.push('NAVER_CLIENT_SECRET');

if (missing.length > 0) {
  console.error('Missing environment variables:', missing.join(', '));
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

// 설정
const BATCH_SIZE = 50;
const DELAY_MS = 300; // API 호출 간격 (ms)
const MAX_PRODUCTS = parseInt(process.argv[2]) || 5002; // 처리할 최대 상품 수

interface NaverProduct {
  title: string;
  lprice: string;
  hprice: string;
  productId: string;
  link: string;
}

interface NaverResponse {
  items: NaverProduct[];
  total: number;
}

function cleanProductName(name: string): string {
  // HTML 태그 제거
  let cleaned = name.replace(/<[^>]*>/g, '');
  // 특수문자 정리
  cleaned = cleaned.replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
  return cleaned.trim();
}

function extractSearchQuery(productName: string, brand: string | null): string {
  // 브랜드가 있으면 브랜드 + 상품명의 핵심 부분
  let query = cleanProductName(productName);

  // 긴 설명 제거 (괄호 안 내용)
  query = query.replace(/\([^)]*\)/g, '');

  // 너무 긴 경우 앞부분만
  const words = query.split(' ').slice(0, 5);
  query = words.join(' ');

  // 브랜드가 있고 쿼리에 없으면 추가
  if (brand && !query.includes(brand)) {
    query = `${brand} ${query}`;
  }

  return query.trim();
}

async function searchNaverShopping(query: string): Promise<NaverProduct | null> {
  try {
    const encodedQuery = encodeURIComponent(query);
    const url = `https://openapi.naver.com/v1/search/shop.json?query=${encodedQuery}&display=1&sort=sim`;

    const response = await fetch(url, {
      headers: {
        'X-Naver-Client-Id': NAVER_CLIENT_ID,
        'X-Naver-Client-Secret': NAVER_CLIENT_SECRET,
      },
    });

    if (!response.ok) {
      if (response.status === 429) {
        console.log('  ⚠️  Rate limit, waiting 1s...');
        await sleep(1000);
        return searchNaverShopping(query);
      }
      return null;
    }

    const data: NaverResponse = await response.json();

    if (data.items && data.items.length > 0) {
      return data.items[0];
    }

    return null;
  } catch (error) {
    console.error('  ❌ API error:', error);
    return null;
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function crawlPrices() {
  console.log('=== 상품 가격 크롤링 시작 ===\n');
  console.log(`처리할 최대 상품 수: ${MAX_PRODUCTS}`);
  console.log(`배치 크기: ${BATCH_SIZE}`);
  console.log(`API 호출 간격: ${DELAY_MS}ms\n`);

  // 가격 없는 상품 조회
  const { data: products, error } = await supabase
    .from('products')
    .select('id, name, brand, category')
    .is('lowest_price', null)
    .limit(MAX_PRODUCTS);

  if (error) {
    console.error('DB 조회 에러:', error);
    return;
  }

  if (!products || products.length === 0) {
    console.log('✅ 모든 상품에 가격 정보가 있습니다!');
    return;
  }

  console.log(`가격 없는 상품: ${products.length}개\n`);

  let successCount = 0;
  let failCount = 0;
  let skipCount = 0;

  const startTime = Date.now();

  for (let i = 0; i < products.length; i++) {
    const product = products[i];
    const progress = ((i + 1) / products.length * 100).toFixed(1);

    // 진행률 출력 (10개마다)
    if ((i + 1) % 10 === 0 || i === 0) {
      const elapsed = (Date.now() - startTime) / 1000;
      const rate = (i + 1) / elapsed;
      const remaining = Math.round((products.length - i - 1) / rate);
      console.log(`\n[${progress}%] ${i + 1}/${products.length} | 성공: ${successCount} | 실패: ${failCount} | 남은시간: ~${remaining}초`);
    }

    // 검색 쿼리 생성
    const searchQuery = extractSearchQuery(product.name, product.brand);

    // 네이버 쇼핑 검색
    const result = await searchNaverShopping(searchQuery);

    if (result) {
      const lowestPrice = parseInt(result.lprice) || null;
      const highestPrice = parseInt(result.hprice) || lowestPrice;

      if (lowestPrice) {
        // DB 업데이트
        const { error: updateError } = await supabase
          .from('products')
          .update({
            lowest_price: lowestPrice,
            highest_price: highestPrice,
            affiliate_url: result.link,
          })
          .eq('id', product.id);

        if (updateError) {
          console.log(`  ❌ ${product.name.substring(0, 30)}... - DB 업데이트 실패: ${JSON.stringify(updateError)}`);
          failCount++;
        } else {
          if ((i + 1) % 50 === 0) {
            console.log(`  ✅ ${product.name.substring(0, 30)}... - ${lowestPrice.toLocaleString()}원`);
          }
          successCount++;
        }
      } else {
        skipCount++;
      }
    } else {
      failCount++;
    }

    // API 호출 간격
    await sleep(DELAY_MS);
  }

  const totalTime = ((Date.now() - startTime) / 1000).toFixed(1);

  console.log('\n=== 크롤링 완료 ===');
  console.log(`총 소요 시간: ${totalTime}초`);
  console.log(`성공: ${successCount}개`);
  console.log(`실패: ${failCount}개`);
  console.log(`스킵: ${skipCount}개`);
  console.log(`성공률: ${(successCount / products.length * 100).toFixed(1)}%`);
}

crawlPrices().catch(console.error);
