/**
 * 인기 브랜드별 제품 수집 스크립트
 *
 * 맘카페에서 인기 있는 브랜드를 중심으로 제품을 수집합니다.
 *
 * 실행: npx tsx scripts/seed-brands.ts
 */

import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../.env.local') });

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const NAVER_CLIENT_ID = process.env.NAVER_CLIENT_ID!;
const NAVER_CLIENT_SECRET = process.env.NAVER_CLIENT_SECRET!;

if (!NAVER_CLIENT_ID || !NAVER_CLIENT_SECRET) {
  console.error('❌ 네이버 API 키가 설정되지 않았습니다.');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

// 인기 브랜드별 검색 키워드
const BRAND_KEYWORDS: Record<string, { keywords: string[]; category: string }> = {
  // 유모차/카시트 브랜드
  부가부: { keywords: ['부가부 유모차', '부가부 폭스', '부가부 비'], category: 'stroller' },
  스토케: { keywords: ['스토케 유모차', '스토케 익스플로리', '스토케 비트'], category: 'stroller' },
  싸이벡스: { keywords: ['싸이벡스 유모차', '싸이벡스 카시트', '싸이벡스 미오스'], category: 'stroller' },
  조이: { keywords: ['조이 유모차', '조이 카시트', '조이 스핀'], category: 'stroller' },
  맥시코시: { keywords: ['맥시코시 카시트', '맥시코시 유모차'], category: 'stroller' },
  에르고베이비: { keywords: ['에르고베이비', '에르고 아기띠', '에르고 옴니'], category: 'etc' },
  베이비젠: { keywords: ['베이비젠', '베이비젠 요요', 'yoyo 유모차'], category: 'stroller' },

  // 기저귀/물티슈 브랜드
  하기스: { keywords: ['하기스 기저귀', '하기스 매직팬티', '하기스 프리미엄'], category: 'diaper' },
  팸퍼스: { keywords: ['팸퍼스 기저귀', '팸퍼스 프리미엄', '팸퍼스 오버나이트'], category: 'diaper' },
  보솜이: { keywords: ['보솜이 기저귀', '보솜이 리얼코튼'], category: 'diaper' },
  궁중비책: { keywords: ['궁중비책 물티슈', '궁중비책 기저귀'], category: 'diaper' },
  깨끗한나라: { keywords: ['깨끗한나라 물티슈', '깨끗한나라 기저귀'], category: 'diaper' },

  // 젖병/수유용품 브랜드
  닥터브라운: { keywords: ['닥터브라운 젖병', '닥터브라운 유리', '닥터브라운 옵션'], category: 'feeding' },
  아벤트: { keywords: ['아벤트 젖병', '필립스 아벤트', '아벤트 내추럴'], category: 'feeding' },
  코멧: { keywords: ['코멧 젖병', '코멧 젖꼭지'], category: 'feeding' },
  베베쿡: { keywords: ['베베쿡 이유식', '베베쿡 용기', '베베쿡 식기'], category: 'feeding' },
  옥소토트: { keywords: ['옥소토트', '옥소토트 빨대컵', '옥소토트 식기'], category: 'feeding' },
  에디슨: { keywords: ['에디슨 젓가락', '에디슨 수저', '에디슨 포크'], category: 'feeding' },

  // 장난감 브랜드
  레고: { keywords: ['레고 듀플로', '레고 클래식', '레고 프렌즈'], category: 'toy' },
  피셔프라이스: { keywords: ['피셔프라이스', '피셔프라이스 아기체육관', '피셔프라이스 바운서'], category: 'toy' },
  브이텍: { keywords: ['브이텍 장난감', '브이텍 워커', '브이텍 학습'], category: 'toy' },
  멜리사앤더그: { keywords: ['멜리사앤더그', '멜리사앤더그 블록', '멜리사앤더그 퍼즐'], category: 'toy' },
  플레이도: { keywords: ['플레이도', '플레이도 점토', '플레이도 세트'], category: 'toy' },

  // 가구/침구 브랜드
  스토케가구: { keywords: ['스토케 트립트랩', '스토케 침대', '스토케 하이체어'], category: 'furniture' },
  이케아: { keywords: ['이케아 아기', '이케아 유아', '이케아 하이체어'], category: 'furniture' },
  도노도노: { keywords: ['도노도노 매트', '도노도노 폴더매트'], category: 'furniture' },
  알집매트: { keywords: ['알집매트', '알집 폴더매트', '알집 놀이매트'], category: 'furniture' },
  범보: { keywords: ['범보의자', '범보 플로어시트', '범보 멀티시트'], category: 'furniture' },

  // 스킨케어 브랜드
  아토팜: { keywords: ['아토팜 로션', '아토팜 크림', '아토팜 아기'], category: 'etc' },
  세타필: { keywords: ['세타필 아기', '세타필 베이비', '세타필 로션'], category: 'etc' },
  존슨즈: { keywords: ['존슨즈베이비', '존슨즈 로션', '존슨즈 샴푸'], category: 'etc' },
  베베앤: { keywords: ['베베앤 세제', '베베앤 섬유유연제'], category: 'etc' },

  // 의류 브랜드
  카터스: { keywords: ['카터스', '카터스 바디슈트', '카터스 잠옷'], category: 'clothing' },
  갭베이비: { keywords: ['갭베이비', 'gap 아기옷', '갭키즈'], category: 'clothing' },
  유니클로: { keywords: ['유니클로 아기', '유니클로 유아', '유니클로 키즈'], category: 'clothing' },
  자라키즈: { keywords: ['자라키즈', '자라 아기옷', '자라 유아복'], category: 'clothing' },
  블루독: { keywords: ['블루독 아기옷', '블루독 유아복'], category: 'clothing' },
};

interface NaverProduct {
  title: string;
  link: string;
  image: string;
  lprice: string;
  mallName: string;
  brand: string;
  maker: string;
}

// HTML 태그 제거
function cleanTitle(title: string): string {
  return title.replace(/<[^>]*>/g, '').trim();
}

// 네이버 쇼핑 API 호출
async function searchNaverShopping(query: string, display: number = 20): Promise<NaverProduct[]> {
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

// 제품 데이터 변환
function transformProduct(item: NaverProduct, brandName: string, category: string) {
  return {
    name: cleanTitle(item.title).substring(0, 200),
    brand: item.brand || item.maker || brandName,
    category,
    image_url: item.image || null,
    recommended_age_start: 0,
    recommended_age_end: 72,
  };
}

// 메인 실행
async function main() {
  console.log('\n🏷️  Mommy Picks - 인기 브랜드 제품 수집\n');
  console.log('━'.repeat(50));

  const allProducts: ReturnType<typeof transformProduct>[] = [];
  const brandStats: Record<string, number> = {};

  for (const [brandName, config] of Object.entries(BRAND_KEYWORDS)) {
    console.log(`\n🔍 ${brandName} 검색 중...`);

    for (const keyword of config.keywords) {
      const items = await searchNaverShopping(keyword, 10);

      if (items.length > 0) {
        const products = items.map(item => transformProduct(item, brandName, config.category));
        allProducts.push(...products);
        brandStats[brandName] = (brandStats[brandName] || 0) + items.length;
        console.log(`   ✓ "${keyword}" - ${items.length}개`);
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

  // 브랜드별 통계
  console.log('\n📈 브랜드별 수집량:');
  Object.entries(brandStats)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .forEach(([brand, count]) => {
      console.log(`   ${brand.padEnd(15)} ${count}개`);
    });

  // 최종 DB 통계
  const { count } = await supabase
    .from('products')
    .select('*', { count: 'exact', head: true });

  console.log(`\n📊 DB 총 제품 수: ${count}개`);
  console.log('\n🎉 브랜드 제품 수집 완료!\n');
}

main().catch(console.error);
