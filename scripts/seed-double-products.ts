/**
 * 상품 수를 두 배로 늘리는 스크립트
 *
 * 네이버 쇼핑 API를 사용하여 추가 제품 데이터를 수집하고
 * Supabase에 저장합니다.
 *
 * 실행: npx tsx scripts/seed-double-products.ts
 */

import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import * as path from 'path';

// Load environment variables
dotenv.config({ path: path.resolve(__dirname, '../.env.local') });

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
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
  process.exit(1);
}

console.log('🔑 Using:', process.env.SUPABASE_SERVICE_ROLE_KEY ? 'Service Role Key' : 'Anon Key');
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

// 확장된 검색 키워드 (더 다양한 검색어로 더 많은 상품 수집)
const EXTENDED_KEYWORDS: Record<string, string[]> = {
  toy: [
    // 연령별 장난감
    '신생아 장난감 모빌', '100일 아기 장난감', '6개월 아기 장난감', '돌아기 장난감 추천',
    '18개월 장난감', '24개월 장난감', '36개월 유아 장난감', '4세 장난감', '5세 장난감',
    // 브랜드별
    '뽀로로 장난감 세트', '타요 버스 장난감', '핑크퐁 장난감', '코코몽 장난감',
    '리틀타익스', '멜리사앤더그', '하페 장난감', '플랜토이즈', '브리오 장난감',
    // 종류별
    '목재 장난감 유아', '원목 블럭', '감각 발달 장난감', '소근육 발달 장난감',
    '대근육 발달 장난감', '인지 발달 장난감', '언어 발달 장난감', '창의력 장난감',
    '역할놀이 장난감', '공구놀이 세트', '병원놀이 세트', '주방놀이 세트',
    '마트놀이 세트', '미용실놀이', '청소놀이 세트', '캠핑놀이 세트',
    // 야외/활동
    '킥보드 유아', '밸런스바이크', '세발자전거', '유아 자전거',
    '트램폴린 유아', '미끄럼틀 실내', '정글짐 유아', '그네 실내',
    // 교육용
    '한글 장난감', '숫자 장난감', '영어 장난감', '코딩 장난감',
    '과학 장난감', '실험 키트 어린이', '현미경 유아', '망원경 어린이'
  ],
  book: [
    // 연령별
    '신생아 책 흑백', '100일 아기 책', '6개월 아기 책', '돌아기 책 추천',
    '18개월 책', '24개월 책', '3세 그림책', '4세 동화책', '5세 창작동화',
    // 종류별
    '사운드북 아기', '촉감책 유아', '팝업북 유아', '스티커북 유아',
    '색칠공부 유아', '점잇기 유아', '미로찾기 유아', '숨은그림찾기',
    // 주제별
    '감정 그림책', '자존감 그림책', '친구 그림책', '배변훈련 책',
    '생활습관 책', '인성 그림책', '수면교육 책', '식습관 책',
    // 학습
    '한글 학습 그림책', '숫자 학습 그림책', '영어 학습 그림책',
    '과학 그림책', '자연관찰 그림책', '우주 그림책', '공룡 그림책',
    // 전집/세트
    '명작동화 전집', '위인전 유아', '한국전래동화', '세계명작동화',
    '창작그림책 세트', '자연관찰 전집', '영어동화 세트', '수학동화'
  ],
  feeding: [
    // 수유용품
    '젖병 세트 신생아', '젖꼭지 신생아', '분유포트', '젖병소독기',
    '젖병세정제', '젖병솔', '젖병건조대', '수유쿠션 수유베개',
    '수유등', '수유케이프', '모유저장팩', '유축기',
    // 이유식
    '이유식 그릇 세트', '이유식 숟가락', '이유식 냄비', '이유식 믹서기',
    '이유식 조리세트', '이유식 보관용기', '이유식 냉동보관', '이유식 큐브',
    // 유아식기
    '유아 식기세트', '흘림방지 그릇', '빨대컵 유아', '유아 물컵',
    '유아 스푼 포크', '어린이 젓가락', '유아 도시락', '어린이 보온도시락',
    // 기타
    '유아 턱받이', '실리콘 턱받이', '앞치마 턱받이', '일회용 턱받이',
    '하이체어', '부스터시트', '유아 식탁의자', '범보의자'
  ],
  diaper: [
    // 기저귀 브랜드
    '하기스 프리미엄', '팸퍼스 기저귀', '보솜이 기저귀', '군밤 기저귀',
    '리베로 기저귀', '머미포코 기저귀', '마마베어 기저귀', '베피스 기저귀',
    // 종류별
    '밴드형 기저귀', '팬티형 기저귀', '밤기저귀', '오버나이트 기저귀',
    '수영장 기저귀', '친환경 기저귀', '천기저귀', '배변훈련 팬티',
    // 사이즈별
    '신생아 기저귀', '소형 기저귀', '중형 기저귀', '대형 기저귀',
    '특대형 기저귀', '점보 기저귀', '빅사이즈 기저귀',
    // 물티슈
    '아기 물티슈', '프리미엄 물티슈', '캡형 물티슈', '휴대용 물티슈',
    '두꺼운 물티슈', '엠보싱 물티슈', '저자극 물티슈', '무향 물티슈',
    // 케어
    '기저귀발진 크림', '기저귀 크림', '베이비파우더', '아기 로션'
  ],
  clothing: [
    // 신생아
    '신생아 우주복', '신생아 내복', '신생아 배냇저고리', '신생아 손싸개',
    '신생아 양말', '신생아 모자', '신생아 겉싸개', '신생아 속싸개',
    // 계절별
    '아기 여름옷', '아기 겨울옷', '아기 간절기옷', '아기 실내복',
    '유아 여름옷', '유아 겨울옷', '유아 외출복', '유아 파자마',
    // 종류별
    '아기 바디수트', '아기 상하세트', '유아 레깅스', '유아 원피스',
    '유아 점퍼', '유아 패딩', '유아 조끼', '아기 카디건',
    // 특수
    '돌복 여아', '돌복 남아', '돌잔치 한복', '백일 한복',
    '유아 수영복', '유아 래쉬가드', '유아 방한복', '스키복 어린이'
  ],
  stroller: [
    // 유모차 종류
    '디럭스 유모차', '절충형 유모차', '휴대용 유모차', '초경량 유모차',
    '양대면 유모차', '유모차 트래블시스템', '쌍둥이 유모차', '연년생 유모차',
    // 브랜드
    '부가부 유모차', '스토케 유모차', '싸이벡스 유모차', '잉글레시나',
    '브리안토', '에르고베이비 유모차', '부가부 폭스', '스토케 익스플로리',
    // 액세서리
    '유모차 방한커버', '유모차 우비', '유모차 모기장', '유모차 선쉐이드',
    '유모차 컵홀더', '유모차 정리함', '유모차 발싸개', '유모차 쿨시트',
    // 카시트
    '신생아 카시트', '컨버터블 카시트', '주니어 카시트', '부스터 시트',
    '카시트 브랜드', '아이소픽스 카시트', '회전형 카시트', '카시트 액세서리'
  ],
  furniture: [
    // 침대/침구
    '아기 침대', '범퍼침대', '유아 침대', '아기 요람',
    '바운서', '아기 그네', '스윙', '아기 이불 세트',
    // 수납/가구
    '아기 옷장', '아기 서랍장', '기저귀 정리함', '장난감 정리함',
    '유아 책장', '유아 책상', '유아 의자', '어린이 책상세트',
    // 매트/안전
    '놀이방 매트', '폴더매트', '퍼즐매트', '아기 범퍼가드',
    '코너 보호대', '서랍 잠금장치', '안전문', '계단 안전문',
    // 욕실
    '아기 욕조', '접이식 아기욕조', '목욕의자', '샴푸의자',
    '기저귀 갈이대', '기저귀 교환대', '욕조 온도계', '아기 목욕타올'
  ],
  etc: [
    // 외출용품
    '아기띠', '힙시트 캐리어', '슬링', '아기 포대기',
    '아기 백팩', '미아방지 가방', '유아 캐리어', '미아방지 끈',
    // 건강/위생
    '아기 체온계', '콧물흡입기', '네일 세트 아기', '아기 손톱깎이',
    '아기 빗', '아기 칫솔', '아기 치약', '아기 면봉',
    // 스킨케어
    '아기 로션', '아기 크림', '아기 오일', '아기 샴푸',
    '아기 바디워시', '아기 선크림', '아기 버물리', '아기 모기약',
    // 수유/위생
    '노리개 젖꼭지', '치발기', '공갈젖꼭지', '젖꼭지 케이스',
    '아기 세탁세제', '섬유유연제 아기', '젖병세정제', '주방세제 아기',
    // 전자제품
    '아기 모니터', '베이비캠', '체온계 디지털', '가습기 아기',
    '공기청정기', '백색소음기', '수유등 무드등', '아기 타이머'
  ]
};

// 연령대 매핑
const AGE_RANGES: Record<string, { start: number; end: number }> = {
  toy: { start: 3, end: 72 },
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
async function searchNaverShopping(query: string, display: number = 30, start: number = 1): Promise<NaverProduct[]> {
  const encodedQuery = encodeURIComponent(query);
  const url = `https://openapi.naver.com/v1/search/shop.json?query=${encodedQuery}&display=${display}&start=${start}&sort=sim`;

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

// 제품 데이터 변환 (가격 포함)
function transformProduct(item: NaverProduct, category: string) {
  const ageRange = AGE_RANGES[category] || { start: 0, end: 72 };
  const lprice = parseInt(item.lprice) || null;
  const hprice = parseInt(item.hprice) || lprice;

  return {
    name: cleanTitle(item.title).substring(0, 200),
    brand: (item.brand || item.maker || '브랜드 미상').substring(0, 100),
    category,
    image_url: item.image || null,
    recommended_age_start: ageRange.start,
    recommended_age_end: ageRange.end,
    lowest_price: lprice,
    highest_price: hprice,
    price_updated_at: new Date().toISOString(),
    external_source: 'naver',
    external_id: item.productId || null,
    affiliate_url: item.link || null,
  };
}

// 중복 제거 (이름 기준)
function deduplicateProducts(products: ReturnType<typeof transformProduct>[]) {
  const seen = new Set<string>();
  return products.filter((p) => {
    const key = p.name.substring(0, 50).toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

// 메인 실행 함수
async function main() {
  console.log('\n🍼 Mommy Picks - 상품 데이터 확장 (두 배로 증가)\n');
  console.log('━'.repeat(50));

  // 현재 상품 수 확인
  const { count: currentCount } = await supabase
    .from('products')
    .select('*', { count: 'exact', head: true });

  console.log(`📊 현재 상품 수: ${currentCount}개`);
  const targetCount = (currentCount || 0) * 2;
  console.log(`🎯 목표 상품 수: ${targetCount}개 (약 ${targetCount - (currentCount || 0)}개 추가 필요)`);

  const allProducts: ReturnType<typeof transformProduct>[] = [];
  let totalKeywords = 0;

  // 각 카테고리의 키워드 수 계산
  for (const keywords of Object.values(EXTENDED_KEYWORDS)) {
    totalKeywords += keywords.length;
  }
  console.log(`🔍 총 ${totalKeywords}개 키워드로 검색 예정\n`);

  // 카테고리별 제품 수집
  for (const [category, keywords] of Object.entries(EXTENDED_KEYWORDS)) {
    console.log(`\n📦 [${category}] 카테고리 수집 중... (${keywords.length}개 키워드)`);

    for (const keyword of keywords) {
      process.stdout.write(`   🔍 "${keyword}" ... `);

      // 첫 페이지
      const items1 = await searchNaverShopping(keyword, 30, 1);
      // 두 번째 페이지 (더 많은 상품 수집)
      const items2 = await searchNaverShopping(keyword, 30, 31);

      const allItems = [...items1, ...items2];

      if (allItems.length > 0) {
        const products = allItems.map((item) => transformProduct(item, category));
        allProducts.push(...products);
        console.log(`✓ ${allItems.length}개 발견`);
      } else {
        console.log(`⚠ 결과 없음`);
      }

      // API 호출 간격 (rate limiting)
      await new Promise((r) => setTimeout(r, 200));
    }
  }

  // 중복 제거
  const uniqueProducts = deduplicateProducts(allProducts);
  console.log('\n' + '━'.repeat(50));
  console.log(`📊 수집 결과: ${allProducts.length}개 중 ${uniqueProducts.length}개 고유 제품`);

  if (uniqueProducts.length === 0) {
    console.error('❌ 수집된 제품이 없습니다.');
    process.exit(1);
  }

  // Supabase에 저장
  console.log('\n💾 Supabase에 저장 중...');

  // 배치로 삽입 (50개씩)
  const batchSize = 50;
  let inserted = 0;
  let skipped = 0;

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
      console.error(`   ❌ 배치 오류:`, error.message);
      // 개별 삽입 시도
      for (const product of batch) {
        const { error: singleError } = await supabase
          .from('products')
          .insert(product);
        if (!singleError) inserted++;
        else skipped++;
      }
    } else {
      inserted += data?.length || 0;
      skipped += batch.length - (data?.length || 0);
    }

    // 진행률 표시
    const progress = Math.min(100, Math.round(((i + batchSize) / uniqueProducts.length) * 100));
    process.stdout.write(`\r   💾 저장 중... ${progress}% (${inserted}개 저장, ${skipped}개 스킵)`);
  }

  console.log('\n\n' + '━'.repeat(50));

  // 최종 DB 제품 수 확인
  const { count: finalCount } = await supabase
    .from('products')
    .select('*', { count: 'exact', head: true });

  // 가격 정보 있는 상품 수
  const { count: withPriceCount } = await supabase
    .from('products')
    .select('*', { count: 'exact', head: true })
    .not('lowest_price', 'is', null);

  console.log(`\n📈 결과 요약:`);
  console.log(`   시작 상품 수: ${currentCount}개`);
  console.log(`   최종 상품 수: ${finalCount}개 (+${(finalCount || 0) - (currentCount || 0)}개)`);
  console.log(`   가격 정보 있음: ${withPriceCount}개 (${Math.round((withPriceCount || 0) / (finalCount || 1) * 100)}%)`);

  if ((finalCount || 0) >= targetCount) {
    console.log(`\n🎉 목표 달성! (${targetCount}개 이상)`);
  } else {
    console.log(`\n⚠️ 목표 미달 (${finalCount}/${targetCount}개). 추가 실행 필요.`);
  }

  console.log('\n');
}

// 실행
main().catch((err) => {
  console.error('스크립트 실행 오류:', err);
  process.exit(1);
});
