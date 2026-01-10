/**
 * 무료 데이터 소스를 활용한 데이터 시딩 스크립트
 * API 키 없이 동작하는 초기 데이터 생성
 *
 * 실행: npx tsx scripts/seed-from-free-sources.ts
 */
import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import * as path from 'path';
import { fileURLToPath } from 'url';

// ES Module에서 __dirname 설정
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 환경 변수 로드
dotenv.config({ path: path.resolve(__dirname, '../.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ SUPABASE_URL 또는 SUPABASE_KEY가 설정되지 않았습니다.');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

// ============================================
// 브랜드 정보 (free-data-sources.ts와 동일)
// ============================================
const POPULAR_BRANDS = [
  { name: 'Dr.Brown', nameKo: '닥터브라운', country: 'USA', categories: ['feeding'] },
  { name: 'Comotomo', nameKo: '코모토모', country: 'USA', categories: ['feeding'] },
  { name: 'Philips Avent', nameKo: '필립스 아벤트', country: 'Netherlands', categories: ['feeding'] },
  { name: 'Stokke', nameKo: '스토케', country: 'Norway', categories: ['stroller', 'furniture'] },
  { name: 'Bugaboo', nameKo: '부가부', country: 'Netherlands', categories: ['stroller'] },
  { name: 'Cybex', nameKo: '싸이벡스', country: 'Germany', categories: ['stroller'] },
  { name: 'LEGO', nameKo: '레고', country: 'Denmark', categories: ['toy'] },
  { name: 'Playmobil', nameKo: '플레이모빌', country: 'Germany', categories: ['toy'] },
  { name: 'Hape', nameKo: '하페', country: 'Germany', categories: ['toy'] },
  { name: 'Fisher-Price', nameKo: '피셔프라이스', country: 'USA', categories: ['toy'] },
  { name: 'Pampers', nameKo: '팸퍼스', country: 'USA', categories: ['diaper'] },
  { name: 'Huggies', nameKo: '하기스', country: 'USA', categories: ['diaper'] },
  { name: 'BabyBjorn', nameKo: '베이비뵨', country: 'Sweden', categories: ['etc', 'furniture'] },
  { name: 'Ergobaby', nameKo: '에르고베이비', country: 'USA', categories: ['etc'] },
];

// ============================================
// 제품 템플릿
// ============================================
interface ProductTemplate {
  name: string;
  ageStart: number;
  ageEnd: number;
  priceMin: number;
  priceMax: number;
  features: string[];
}

const PRODUCT_TEMPLATES: Record<string, ProductTemplate[]> = {
  feeding: [
    { name: '광구 젖병 260ml', ageStart: 0, ageEnd: 12, priceMin: 12000, priceMax: 18000, features: ['배앓이 방지', 'PP 소재'] },
    { name: '실리콘 젖병 150ml', ageStart: 0, ageEnd: 6, priceMin: 22000, priceMax: 32000, features: ['모유 실감', '실리콘'] },
    { name: 'PPSU 젖병 세트', ageStart: 0, ageEnd: 12, priceMin: 35000, priceMax: 55000, features: ['열탕 소독', '내구성'] },
    { name: '젖병 소독기', ageStart: 0, ageEnd: 24, priceMin: 70000, priceMax: 120000, features: ['UV 살균', '대용량'] },
    { name: '분유 포트', ageStart: 0, ageEnd: 12, priceMin: 100000, priceMax: 180000, features: ['온도 조절', '자동 보온'] },
    { name: '이유식 용기 세트', ageStart: 4, ageEnd: 24, priceMin: 25000, priceMax: 45000, features: ['전자레인지 가능', 'BPA Free'] },
    { name: '이유식 마스터기', ageStart: 4, ageEnd: 18, priceMin: 150000, priceMax: 250000, features: ['삶기+갈기', '타이머'] },
    { name: '빨대컵 트레이닝', ageStart: 6, ageEnd: 36, priceMin: 12000, priceMax: 22000, features: ['360도', '누수방지'] },
  ],
  toy: [
    { name: '블록 세트 100pcs', ageStart: 18, ageEnd: 60, priceMin: 35000, priceMax: 65000, features: ['대형 블록', 'ABS 소재'] },
    { name: '소꿉놀이 세트', ageStart: 24, ageEnd: 72, priceMin: 28000, priceMax: 45000, features: ['역할놀이', '안전 인증'] },
    { name: '원목 퍼즐', ageStart: 12, ageEnd: 36, priceMin: 15000, priceMax: 28000, features: ['천연 원목', '무독성 도료'] },
    { name: '사운드 북', ageStart: 6, ageEnd: 36, priceMin: 18000, priceMax: 32000, features: ['12가지 효과음', '촉감 놀이'] },
    { name: '물놀이 장난감 세트', ageStart: 6, ageEnd: 48, priceMin: 18000, priceMax: 35000, features: ['욕조용', '물에 뜨는'] },
    { name: '아기체육관', ageStart: 0, ageEnd: 12, priceMin: 45000, priceMax: 89000, features: ['촉감놀이', '음악'] },
    { name: '점퍼루', ageStart: 4, ageEnd: 12, priceMin: 120000, priceMax: 200000, features: ['360도 회전', '높이 조절'] },
    { name: '워커 보행기', ageStart: 6, ageEnd: 18, priceMin: 80000, priceMax: 150000, features: ['속도 조절', '음악'] },
  ],
  stroller: [
    { name: '디럭스 유모차', ageStart: 0, ageEnd: 36, priceMin: 700000, priceMax: 1200000, features: ['양대면', '풀 리클라이닝'] },
    { name: '휴대용 유모차', ageStart: 6, ageEnd: 36, priceMin: 250000, priceMax: 450000, features: ['5kg 경량', '원터치 폴딩'] },
    { name: '절충형 유모차', ageStart: 1, ageEnd: 36, priceMin: 350000, priceMax: 600000, features: ['절충형', '대형 바퀴'] },
    { name: '카시트 (신생아용)', ageStart: 0, ageEnd: 12, priceMin: 350000, priceMax: 600000, features: ['ISOFIX', '충격 흡수'] },
    { name: '카시트 (주니어)', ageStart: 36, ageEnd: 144, priceMin: 200000, priceMax: 400000, features: ['부스터 변환', '헤드레스트 조절'] },
  ],
  diaper: [
    { name: '프리미엄 기저귀 (신생아)', ageStart: 0, ageEnd: 3, priceMin: 28000, priceMax: 42000, features: ['12시간 흡수', '통기성'] },
    { name: '테이프형 기저귀 (소형)', ageStart: 1, ageEnd: 6, priceMin: 26000, priceMax: 38000, features: ['부드러운 촉감', '샘 방지'] },
    { name: '팬티형 기저귀 (대형)', ageStart: 12, ageEnd: 36, priceMin: 30000, priceMax: 45000, features: ['360도 허리밴드', '오래 보송'] },
    { name: '밤기저귀', ageStart: 6, ageEnd: 36, priceMin: 32000, priceMax: 48000, features: ['12시간 지속', '추가 흡수층'] },
    { name: '물티슈 80매 10팩', ageStart: 0, ageEnd: 60, priceMin: 12000, priceMax: 20000, features: ['순면', '무향료'] },
  ],
  furniture: [
    { name: '범퍼 침대', ageStart: 0, ageEnd: 36, priceMin: 350000, priceMax: 600000, features: ['높이 조절', '원목 프레임'] },
    { name: '하이체어', ageStart: 6, ageEnd: 36, priceMin: 280000, priceMax: 500000, features: ['성장형', '쉬운 세척'] },
    { name: '바운서', ageStart: 0, ageEnd: 24, priceMin: 180000, priceMax: 350000, features: ['자동 흔들림', '음악 기능'] },
    { name: '아기 서랍장', ageStart: 0, ageEnd: 72, priceMin: 200000, priceMax: 400000, features: ['넘어짐 방지', '부드러운 모서리'] },
    { name: '플레이매트', ageStart: 0, ageEnd: 48, priceMin: 80000, priceMax: 180000, features: ['폴딩형', 'PVC 무독성'] },
  ],
  book: [
    { name: '촉감책 세트', ageStart: 0, ageEnd: 12, priceMin: 22000, priceMax: 38000, features: ['다양한 촉감', '안전 소재'] },
    { name: '사운드북 동물', ageStart: 6, ageEnd: 36, priceMin: 18000, priceMax: 28000, features: ['소리 버튼', '두꺼운 페이지'] },
    { name: '세이펜 호환 전집', ageStart: 24, ageEnd: 84, priceMin: 280000, priceMax: 450000, features: ['음성 지원', '50권 세트'] },
    { name: '영어 그림책 세트', ageStart: 12, ageEnd: 60, priceMin: 65000, priceMax: 120000, features: ['원어민 음원', '20권'] },
    { name: '자연관찰 전집', ageStart: 36, ageEnd: 84, priceMin: 180000, priceMax: 350000, features: ['사진 중심', '관찰 가이드'] },
  ],
  clothing: [
    { name: '신생아 우주복 3종', ageStart: 0, ageEnd: 6, priceMin: 28000, priceMax: 45000, features: ['순면 100%', '똑딱이 버튼'] },
    { name: '유아 내의 세트', ageStart: 6, ageEnd: 36, priceMin: 20000, priceMax: 35000, features: ['사계절', '신축성'] },
    { name: '겨울 패딩', ageStart: 12, ageEnd: 48, priceMin: 70000, priceMax: 150000, features: ['덕다운', '방수'] },
    { name: '래쉬가드 세트', ageStart: 12, ageEnd: 60, priceMin: 35000, priceMax: 65000, features: ['자외선 차단', '속건성'] },
  ],
  etc: [
    { name: '아기띠', ageStart: 0, ageEnd: 36, priceMin: 150000, priceMax: 280000, features: ['인체공학', '통기성'] },
    { name: '힙시트', ageStart: 4, ageEnd: 36, priceMin: 80000, priceMax: 150000, features: ['허리 지지', '수납'] },
    { name: '베이비 모니터', ageStart: 0, ageEnd: 36, priceMin: 120000, priceMax: 250000, features: ['야간 시야', '양방향 음성'] },
    { name: '백색소음기', ageStart: 0, ageEnd: 60, priceMin: 50000, priceMax: 120000, features: ['다양한 소리', '타이머'] },
    { name: '기저귀 가방', ageStart: 0, ageEnd: 36, priceMin: 45000, priceMax: 120000, features: ['방수', '다수납'] },
  ],
};

// ============================================
// 시즌별 트렌드 키워드
// ============================================
function getSeasonalKeywords(): Array<{ keyword: string; category: string; count: number; sentiment: number }> {
  const month = new Date().getMonth() + 1;
  const base = [
    { keyword: '젖병 추천', category: 'feeding', count: 2500, sentiment: 0.82 },
    { keyword: '기저귀 추천', category: 'diaper', count: 3000, sentiment: 0.78 },
    { keyword: '유모차 비교', category: 'stroller', count: 1800, sentiment: 0.85 },
    { keyword: '아기 장난감', category: 'toy', count: 2200, sentiment: 0.88 },
    { keyword: '이유식 용기', category: 'feeding', count: 1900, sentiment: 0.81 },
    { keyword: '아기 침대', category: 'furniture', count: 1400, sentiment: 0.79 },
    { keyword: '신생아 용품', category: 'etc', count: 2800, sentiment: 0.84 },
    { keyword: '분유 추천', category: 'feeding', count: 2600, sentiment: 0.76 },
    { keyword: '아기띠 추천', category: 'etc', count: 1600, sentiment: 0.87 },
    { keyword: '카시트 추천', category: 'stroller', count: 1500, sentiment: 0.83 },
  ];

  // 시즌별 추가 키워드
  const seasonal: Record<number, Array<{ keyword: string; category: string }>> = {
    1: [{ keyword: '신년 유아복 세일', category: 'clothing' }, { keyword: '겨울 패딩', category: 'clothing' }],
    3: [{ keyword: '봄 외출복', category: 'clothing' }, { keyword: '유모차 시즌', category: 'stroller' }],
    5: [{ keyword: '여름 준비', category: 'clothing' }, { keyword: '물놀이 장난감', category: 'toy' }],
    7: [{ keyword: '휴가 용품', category: 'etc' }, { keyword: '썬크림', category: 'etc' }],
    9: [{ keyword: '가을 외출복', category: 'clothing' }, { keyword: '개학 준비', category: 'book' }],
    11: [{ keyword: '블랙프라이데이', category: 'etc' }, { keyword: '크리스마스 선물', category: 'toy' }],
    12: [{ keyword: '크리스마스 장난감', category: 'toy' }, { keyword: '연말 세일', category: 'etc' }],
  };

  const seasonalItems = seasonal[month] || [];
  seasonalItems.forEach((item, idx) => {
    base.push({
      keyword: item.keyword,
      category: item.category,
      count: 3500 - idx * 300,
      sentiment: 0.85 + Math.random() * 0.1,
    });
  });

  return base;
}

// ============================================
// 데이터 시딩 함수들
// ============================================

async function seedProducts() {
  console.log('\n📦 제품 데이터 시딩 시작...');

  const products: Array<{
    name: string;
    brand: string;
    category: string;
    recommended_age_start: number;
    recommended_age_end: number;
    lowest_price: number;
    highest_price: number;
  }> = [];

  for (const [category, templates] of Object.entries(PRODUCT_TEMPLATES)) {
    const categoryBrands = POPULAR_BRANDS.filter((b) => b.categories.includes(category));

    for (const template of templates) {
      // 각 템플릿에 여러 브랜드 제품 생성
      const brandsToUse = categoryBrands.length > 0 ? categoryBrands : [{ nameKo: '기타' }];

      for (let i = 0; i < Math.min(brandsToUse.length, 3); i++) {
        const brand = brandsToUse[i];
        const priceVariation = Math.random() * 0.3 - 0.15; // -15% ~ +15%
        const lowestPrice = Math.round(template.priceMin * (1 + priceVariation));
        const highestPrice = Math.round(template.priceMax * (1 + priceVariation));

        products.push({
          name: `${brand.nameKo} ${template.name}`,
          brand: brand.nameKo,
          category,
          recommended_age_start: template.ageStart,
          recommended_age_end: template.ageEnd,
          lowest_price: lowestPrice,
          highest_price: highestPrice,
        });
      }
    }
  }

  // 기존 제품 확인
  const { count } = await supabase
    .from('products')
    .select('*', { count: 'exact', head: true });

  if (count && count > 50) {
    console.log(`  ⏭️  이미 ${count}개의 제품이 있습니다. 건너뜁니다.`);
    return;
  }

  // 배치 삽입 (50개씩)
  const batchSize = 50;
  let inserted = 0;

  for (let i = 0; i < products.length; i += batchSize) {
    const batch = products.slice(i, i + batchSize);
    const { error } = await supabase.from('products').insert(batch);

    if (error) {
      console.error(`  ❌ 배치 ${i / batchSize + 1} 삽입 실패:`, error.message);
    } else {
      inserted += batch.length;
    }
  }

  console.log(`  ✅ ${inserted}개 제품 시딩 완료`);
}

async function seedTrends() {
  console.log('\n📈 트렌드 데이터 시딩 시작...');

  const trends = getSeasonalKeywords();
  const now = new Date();
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

  const trendRecords = trends.map((t) => ({
    keyword: t.keyword,
    category: t.category,
    mention_count: t.count + Math.floor(Math.random() * 500),
    sentiment_score: t.sentiment,
    source: 'seed-script',
    period_start: weekAgo.toISOString().split('T')[0],
    period_end: now.toISOString().split('T')[0],
  }));

  // 기존 트렌드 확인
  const { count } = await supabase
    .from('trends')
    .select('*', { count: 'exact', head: true });

  if (count && count > 10) {
    console.log(`  ⏭️  이미 ${count}개의 트렌드가 있습니다. 건너뜁니다.`);
    return;
  }

  const { error } = await supabase.from('trends').insert(trendRecords);

  if (error) {
    console.error('  ❌ 트렌드 시딩 실패:', error.message);
  } else {
    console.log(`  ✅ ${trendRecords.length}개 트렌드 시딩 완료`);
  }
}

async function seedSampleReviews() {
  console.log('\n⭐ 샘플 리뷰 시딩 시작...');

  // 제품 ID 가져오기
  const { data: products } = await supabase
    .from('products')
    .select('id, name, category')
    .limit(30);

  if (!products || products.length === 0) {
    console.log('  ⏭️  제품이 없습니다. 먼저 제품을 시딩하세요.');
    return;
  }

  // 기존 리뷰 확인
  const { count } = await supabase
    .from('reviews')
    .select('*', { count: 'exact', head: true });

  if (count && count > 50) {
    console.log(`  ⏭️  이미 ${count}개의 리뷰가 있습니다. 건너뜁니다.`);
    return;
  }

  const reviewTemplates = [
    { rating: 5, text: '정말 좋아요! 아기가 너무 좋아해요.', pros: '품질 좋음, 사용 편리', cons: '없음' },
    { rating: 5, text: '두 번째 구매입니다. 역시 믿고 쓰는 제품이에요.', pros: '내구성, 가성비', cons: '배송이 느림' },
    { rating: 4, text: '전반적으로 만족합니다. 가격 대비 좋아요.', pros: '가격 합리적', cons: '설명서 부실' },
    { rating: 4, text: '무난하게 사용하고 있어요. 추천합니다.', pros: '사용 편리', cons: '색상 선택지 적음' },
    { rating: 3, text: '그냥 보통이에요. 기대만큼은 아니었어요.', pros: '기본 기능 충실', cons: '가격이 비쌈' },
  ];

  const reviews: Array<{
    product_id: string;
    rating: number;
    content: string;
    pros: string;
    cons: string;
    child_age_at_use: number;
    usage_period_months: number;
  }> = [];

  for (const product of products) {
    // 제품당 2~5개 리뷰
    const reviewCount = 2 + Math.floor(Math.random() * 4);

    for (let i = 0; i < reviewCount; i++) {
      const template = reviewTemplates[Math.floor(Math.random() * reviewTemplates.length)];

      reviews.push({
        product_id: product.id,
        rating: template.rating,
        content: `[${product.name}] ${template.text}`,
        pros: template.pros,
        cons: template.cons,
        child_age_at_use: Math.floor(Math.random() * 24) + 1,
        usage_period_months: Math.floor(Math.random() * 12) + 1,
      });
    }
  }

  const { error } = await supabase.from('reviews').insert(reviews);

  if (error) {
    console.error('  ❌ 리뷰 시딩 실패:', error.message);
  } else {
    console.log(`  ✅ ${reviews.length}개 리뷰 시딩 완료`);
  }
}

// ============================================
// 메인 실행
// ============================================

async function main() {
  console.log('🚀 무료 데이터 소스 시딩 시작');
  console.log('='.repeat(50));

  try {
    await seedProducts();
    await seedTrends();
    await seedSampleReviews();

    console.log('\n' + '='.repeat(50));
    console.log('✅ 모든 시딩 완료!');
    console.log('\n📊 데이터 현황:');

    // 최종 카운트
    const { count: productCount } = await supabase.from('products').select('*', { count: 'exact', head: true });
    const { count: trendCount } = await supabase.from('trends').select('*', { count: 'exact', head: true });
    const { count: reviewCount } = await supabase.from('reviews').select('*', { count: 'exact', head: true });

    console.log(`  - 제품: ${productCount || 0}개`);
    console.log(`  - 트렌드: ${trendCount || 0}개`);
    console.log(`  - 리뷰: ${reviewCount || 0}개`);
  } catch (error) {
    console.error('\n❌ 시딩 중 오류 발생:', error);
    process.exit(1);
  }
}

main();
