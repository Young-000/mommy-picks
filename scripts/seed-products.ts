/**
 * 실제 육아용품 데이터 수집 스크립트
 *
 * 네이버 쇼핑 API를 사용하여 실제 제품 데이터를 수집하고
 * Supabase에 저장합니다.
 *
 * 실행: npx tsx scripts/seed-products.ts
 */

import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import * as path from 'path';

// Load environment variables
dotenv.config({ path: path.resolve(__dirname, '../.env.local') });

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
// Service Role 키 사용 (RLS 우회)
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const NAVER_CLIENT_ID = process.env.NAVER_CLIENT_ID!;
const NAVER_CLIENT_SECRET = process.env.NAVER_CLIENT_SECRET!;

// 환경변수 확인
if (!SUPABASE_URL || !SUPABASE_KEY) {
  console.error('❌ Supabase 환경변수가 설정되지 않았습니다.');
  process.exit(1);
}

if (!NAVER_CLIENT_ID || !NAVER_CLIENT_SECRET) {
  console.error('❌ 네이버 API 키가 설정되지 않았습니다.');
  console.error('   NAVER_CLIENT_ID:', NAVER_CLIENT_ID ? '✓' : '✗');
  console.error('   NAVER_CLIENT_SECRET:', NAVER_CLIENT_SECRET ? '✓' : '✗');
  process.exit(1);
}

console.log('🔑 Using:', process.env.SUPABASE_SERVICE_ROLE_KEY ? 'Service Role Key' : 'Anon Key');
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

// 카테고리별 검색 키워드 (확장)
const CATEGORY_KEYWORDS: Record<string, string[]> = {
  toy: [
    '유아 장난감 인기', '아기 완구 추천', '블록 장난감 유아', '아기 인형',
    '뽀로로 장난감', '콩순이 장난감', '레고 듀플로', '피셔프라이스',
    '발달 장난감', '감각 놀이 장난감', '모래놀이 세트', '소꿉놀이',
    '자동차 장난감 유아', '동물 피규어 아기', '악기 장난감', '목욕 장난감'
  ],
  book: [
    '유아 그림책 베스트', '아기 사운드북', '촉감책 아기', '돌아기 책',
    '팝업북 유아', '인지책 아기', '숫자 책 유아', '한글 책 아기',
    '영어 동화책', '생활습관 그림책', '잠자리 동화', '감정 그림책',
    '창작 동화 유아', '전래동화 그림책', '과학 그림책', '세계 명작 유아'
  ],
  feeding: [
    '젖병 추천', '이유식 용품', '아기 식기 세트', '수유쿠션',
    '아기 턱받이', '분유포트', '젖병 소독기', '이유식 냄비',
    '아기 수저', '실리콘 이유식', '유아 물컵', '빨대컵 아기',
    '유아 도시락', '간식 그릇', '흘림방지 그릇', '아기 의자 쿠션'
  ],
  diaper: [
    '기저귀 추천', '프리미엄 기저귀', '팬티 기저귀', '물티슈 아기',
    '하기스 기저귀', '팸퍼스', '보솜이', '순수한면 물티슈',
    '기저귀 가방', '기저귀 정리함', '휴대용 물티슈', '물티슈 케이스',
    '수영장 기저귀', '오버나이트 기저귀', '친환경 기저귀', '기저귀 발진 크림'
  ],
  clothing: [
    '아기옷 브랜드', '유아복 추천', '신생아 옷', '돌복',
    '아기 우주복', '아기 바디수트', '유아 파자마', '아기 겉싸개',
    '유아 점퍼', '아기 모자', '유아 양말', '아기 장갑',
    '수영복 아기', '한복 돌', '외출복 유아', '등원룩 유아'
  ],
  stroller: [
    '유모차 추천', '절충형 유모차', '휴대용 유모차', '디럭스 유모차',
    '쌍둥이 유모차', '유모차 액세서리', '유모차 모기장', '유모차 우비',
    '유모차 컵홀더', '유모차 발싸개', '카시트 유모차', '여행용 유모차',
    '부가부', '스토케', '싸이벡스 유모차', '조이 유모차'
  ],
  furniture: [
    '아기침대', '유아 하이체어', '범보의자', '아기 바운서',
    '아기 그네', '젖병건조대', '아기 서랍장', '유아 책장',
    '아기 매트', '유아 텐트', '놀이방 매트', '범퍼침대',
    '아기 욕조', '기저귀 갈이대', '수유등', '아기 모빌'
  ],
  etc: [
    '아기띠 추천', '힙시트', '슬링', '아기 캐리어',
    '아기 체온계', '콧물흡입기', '손톱깎이 아기', '아기 빗',
    '아기 세제', '섬유유연제 아기', '아기 로션', '아기 샴푸',
    '젖꼭지 소독기', '노리개 젖꼭지', '치발기', '공갈 젖꼭지'
  ]
};

// 연령대 매핑 (카테고리별 권장 연령)
const AGE_RANGES: Record<string, { start: number; end: number }> = {
  toy: { start: 6, end: 72 },
  book: { start: 0, end: 84 },
  feeding: { start: 0, end: 36 },
  diaper: { start: 0, end: 36 },
  clothing: { start: 0, end: 84 },
  stroller: { start: 0, end: 48 },
  furniture: { start: 0, end: 72 },
  etc: { start: 0, end: 72 },
};

interface NaverProduct {
  title: string;
  link: string;
  image: string;
  lprice: string;
  hprice: string;
  mallName: string;
  productId: string;
  brand: string;
  maker: string;
  category1: string;
  category2: string;
  category3: string;
  category4: string;
}

interface NaverSearchResponse {
  total: number;
  start: number;
  display: number;
  items: NaverProduct[];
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

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`   ❌ API 오류 (${response.status}): ${errorText}`);
      return [];
    }

    const data: NaverSearchResponse = await response.json();
    return data.items || [];
  } catch (error) {
    console.error(`   ❌ 검색 실패 (${query}):`, error);
    return [];
  }
}

// 제품 데이터 변환
function transformProduct(item: NaverProduct, category: string) {
  const ageRange = AGE_RANGES[category] || { start: 0, end: 72 };

  return {
    name: cleanTitle(item.title).substring(0, 200), // 이름 길이 제한
    brand: (item.brand || item.maker || '브랜드 미상').substring(0, 100),
    category,
    image_url: item.image || null,
    recommended_age_start: ageRange.start,
    recommended_age_end: ageRange.end,
  };
}

// 중복 제거 (이름 기준)
function deduplicateProducts(products: ReturnType<typeof transformProduct>[]) {
  const seen = new Set<string>();
  return products.filter((p) => {
    // 이름의 앞 50자로 중복 체크 (유사 상품 제거)
    const key = p.name.substring(0, 50).toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

// 메인 실행 함수
async function main() {
  console.log('\n🍼 Mommy Picks - 실제 제품 데이터 수집 시작\n');
  console.log('━'.repeat(50));
  console.log(`📡 네이버 쇼핑 API 연결 확인...`);
  console.log(`   Client ID: ${NAVER_CLIENT_ID.substring(0, 8)}...`);

  const allProducts: ReturnType<typeof transformProduct>[] = [];

  // 카테고리별 제품 수집
  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    console.log(`\n📦 [${category}] 카테고리 수집 중...`);

    for (const keyword of keywords) {
      console.log(`   🔍 "${keyword}" 검색...`);

      const items = await searchNaverShopping(keyword, 15);

      if (items.length > 0) {
        const products = items.map((item) => transformProduct(item, category));
        allProducts.push(...products);
        console.log(`   ✓ ${items.length}개 제품 발견`);
      } else {
        console.log(`   ⚠ 결과 없음`);
      }

      // API 호출 간격 (rate limiting)
      await new Promise((r) => setTimeout(r, 300));
    }
  }

  // 중복 제거
  const uniqueProducts = deduplicateProducts(allProducts);
  console.log('\n' + '━'.repeat(50));
  console.log(`📊 총 ${allProducts.length}개 중 ${uniqueProducts.length}개 고유 제품`);

  if (uniqueProducts.length === 0) {
    console.error('❌ 수집된 제품이 없습니다. API 키를 확인해주세요.');
    process.exit(1);
  }

  // Supabase에 저장
  console.log('\n💾 Supabase에 저장 중...');

  // 기존 데이터 개수 확인
  const { count: existingCount } = await supabase
    .from('products')
    .select('*', { count: 'exact', head: true });

  console.log(`   기존 제품 수: ${existingCount || 0}개`);

  // 배치로 삽입 (50개씩)
  const batchSize = 50;
  let inserted = 0;
  let errors = 0;

  for (let i = 0; i < uniqueProducts.length; i += batchSize) {
    const batch = uniqueProducts.slice(i, i + batchSize);

    const { data, error } = await supabase
      .from('products')
      .upsert(batch, {
        onConflict: 'name,brand',
        ignoreDuplicates: true
      })
      .select();

    if (error) {
      console.error(`   ❌ 배치 ${Math.floor(i / batchSize) + 1} 오류:`, error.message);
      errors++;

      // 개별 삽입 시도
      for (const product of batch) {
        const { error: singleError } = await supabase
          .from('products')
          .insert(product);

        if (!singleError) inserted++;
      }
    } else {
      inserted += data?.length || batch.length;
      console.log(`   ✓ ${inserted}/${uniqueProducts.length} 저장 완료`);
    }
  }

  console.log('\n' + '━'.repeat(50));
  console.log(`✅ 완료! ${inserted}개 제품이 저장되었습니다.`);

  if (errors > 0) {
    console.log(`⚠️  ${errors}개 배치에서 오류 발생 (중복 무시됨)`);
  }

  // 카테고리별 통계
  console.log('\n📈 카테고리별 제품 수:');
  const stats: Record<string, number> = {};
  uniqueProducts.forEach((p) => {
    stats[p.category] = (stats[p.category] || 0) + 1;
  });
  Object.entries(stats)
    .sort((a, b) => b[1] - a[1])
    .forEach(([cat, count]) => {
      console.log(`   ${cat.padEnd(12)} ${count}개`);
    });

  // 최종 DB 제품 수 확인
  const { count: finalCount } = await supabase
    .from('products')
    .select('*', { count: 'exact', head: true });

  console.log(`\n📊 DB 총 제품 수: ${finalCount}개`);
  console.log('\n🎉 시드 데이터 생성 완료!\n');
}

// 실행
main().catch((err) => {
  console.error('스크립트 실행 오류:', err);
  process.exit(1);
});
