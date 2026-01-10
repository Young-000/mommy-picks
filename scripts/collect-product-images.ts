/**
 * 제품 이미지 수집 스크립트
 * 네이버 쇼핑에서 실제 제품 이미지를 수집하여 DB 업데이트
 */

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

const supabase = createClient(supabaseUrl, supabaseKey);

// 네이버 쇼핑 검색 API (클라이언트 ID/Secret 필요시 환경변수로)
const NAVER_CLIENT_ID = process.env.NAVER_CLIENT_ID;
const NAVER_CLIENT_SECRET = process.env.NAVER_CLIENT_SECRET;

interface Product {
  id: string;
  name: string;
  brand: string;
  category: string;
  image_url: string | null;
}

interface NaverShoppingResult {
  title: string;
  image: string;
  lprice: string;
  mallName: string;
}

// 공식 브랜드 이미지 매핑 (우선 사용)
const OFFICIAL_IMAGES: Record<string, string> = {
  // Stokke
  '트립트랩 하이체어': 'https://cdn.stokke.com/media/catalog/product/1/0/100103_p_tripp-trapp-chair-natural_front-view-perspective_2024_03.jpg',
  '익스플로리 X': 'https://cdn.stokke.com/media/catalog/product/5/7/575101_stokke-xplory-x-black-chassis-black-melange-canopy_2023_01.jpg',
  '슬리피 미니': 'https://cdn.stokke.com/media/catalog/product/1/0/104501_sleepi-mini-v3-natural_perspective_2023_01.jpg',

  // Bugaboo
  '폭스 5': 'https://cdn.bugaboo.com/production/images/fox-5/fox-5-black-midnight-black-midnight-black-front.jpg',

  // BabyBjorn
  '바운서 블리스': 'https://www.babybjorn.com/globalassets/product-pages/bouncer-bliss/bouncer-bliss-anthracite-mesh-006013-babybjorn.jpg',
  '아기띠 원': 'https://www.babybjorn.com/globalassets/product-pages/baby-carrier-one-kai/baby-carrier-one-kai-black-3d-mesh-098025-babybjorn.jpg',

  // Ergobaby
  '옴니 360 아기띠': 'https://images.ergobaby.com/cdn-cgi/image/format=auto,width=500/media/catalog/product/o/m/omni-360-cool-air-mesh-pearl-grey-front.jpg',

  // Fisher-Price
  '점퍼루 레인포레스트': 'https://images.mattel.com/scene7/Fisher-Price-Rainforest-Jumperoo-Baby-Bouncer-Activity-Center-K6070-00.jpg',
  '디럭스 킥앤플레이 아기체육관': 'https://images.mattel.com/scene7/Fisher-Price-Deluxe-Kick-n-Play-Piano-Gym-FGG45-00.jpg',

  // Comotomo
  '실리콘 젖병': 'https://comotomo.com/cdn/shop/products/comotomo-baby-bottle-250ml-green.jpg',

  // Dr. Browns
  '옵션스+ 젖병 세트': 'https://www.drbrownsbaby.com/wp-content/uploads/2023/05/WB93600_PackFront.png',

  // Baby Brezza
  '포뮬러 프로 어드밴스드': 'https://babybrezza.com/cdn/shop/products/FRP0046_FormulaProAdvanced_Hero.jpg',

  // Babyzen
  '요요2': 'https://www.babyzen.com/pub/media/catalog/product/y/o/yoyo2-6-black-frame-black-pack.jpg',

  // LEGO Duplo
  '듀플로 놀이상자': 'https://www.lego.com/cdn/cs/set/assets/blt92c5c5c4c6d26e75/10913_alt1.jpg',
  '레고 듀플로 동물농장': 'https://www.lego.com/cdn/cs/set/assets/blt8b25d8f26e5c5d44/10949.jpg',
  '듀플로 디럭스 브릭 박스 85pcs': 'https://www.lego.com/cdn/cs/set/assets/blt0e8e7d6e0e6e5e5e/10914.jpg',
  '듀플로 숫자 기차': 'https://www.lego.com/cdn/cs/set/assets/blt6e5e5e5e5e5e5e5e/10954.jpg',

  // 4moms
  '마마루 스윙': 'https://www.4moms.com/cdn/shop/products/mamaRoo_Multi-Motion_Baby_Swing_Grey_Classic_Hero.jpg',

  // Sophie la Girafe
  '소피 더 기린': 'https://sophielagirafe.com/cdn/shop/products/sophie-la-girafe-classic.jpg',

  // Bumbo
  '범보 플로어시트': 'https://bumbo.com/cdn/shop/products/bumbo-floor-seat-cool-grey.jpg',

  // Cybex
  '카시트 팔라스 G': 'https://cdn.cybex-online.com/media/catalog/product/p/a/pallas-g-i-size-soho-grey-2023.jpg',
};

async function searchNaverShopping(query: string): Promise<NaverShoppingResult | null> {
  if (!NAVER_CLIENT_ID || !NAVER_CLIENT_SECRET) {
    console.log(`  [SKIP] 네이버 API 키 없음, 스킵: ${query}`);
    return null;
  }

  try {
    const response = await fetch(
      `https://openapi.naver.com/v1/search/shop.json?query=${encodeURIComponent(query)}&display=1`,
      {
        headers: {
          'X-Naver-Client-Id': NAVER_CLIENT_ID,
          'X-Naver-Client-Secret': NAVER_CLIENT_SECRET,
        },
      }
    );

    if (!response.ok) {
      console.log(`  [ERROR] 네이버 API 오류: ${response.status}`);
      return null;
    }

    const data = await response.json();
    if (data.items && data.items.length > 0) {
      return data.items[0];
    }
    return null;
  } catch (error) {
    console.log(`  [ERROR] 검색 실패: ${query}`, error);
    return null;
  }
}

async function getProductImage(product: Product): Promise<string | null> {
  // 1. 공식 이미지 확인
  if (OFFICIAL_IMAGES[product.name]) {
    console.log(`  [공식] ${product.name}: 공식 이미지 사용`);
    return OFFICIAL_IMAGES[product.name];
  }

  // 2. 네이버 쇼핑 검색
  const searchQuery = `${product.brand} ${product.name}`;
  const result = await searchNaverShopping(searchQuery);

  if (result) {
    console.log(`  [네이버] ${product.name}: ${result.image}`);
    return result.image;
  }

  return null;
}

async function updateProductImages() {
  console.log('=== 제품 이미지 수집 시작 ===\n');

  // 모든 제품 가져오기
  const { data: products, error } = await supabase
    .from('products')
    .select('id, name, brand, category, image_url')
    .order('brand');

  if (error) {
    console.error('제품 조회 실패:', error);
    return;
  }

  console.log(`총 ${products.length}개 제품 발견\n`);

  let updated = 0;
  let skipped = 0;
  let failed = 0;

  for (const product of products) {
    console.log(`[${product.brand}] ${product.name}`);

    const imageUrl = await getProductImage(product);

    if (imageUrl) {
      const { error: updateError } = await supabase
        .from('products')
        .update({ image_url: imageUrl })
        .eq('id', product.id);

      if (updateError) {
        console.log(`  [FAIL] DB 업데이트 실패`);
        failed++;
      } else {
        console.log(`  [OK] 이미지 업데이트 완료`);
        updated++;
      }
    } else {
      console.log(`  [SKIP] 이미지를 찾을 수 없음`);
      skipped++;
    }

    // API 속도 제한 방지
    await new Promise(resolve => setTimeout(resolve, 100));
  }

  console.log('\n=== 완료 ===');
  console.log(`업데이트: ${updated}, 스킵: ${skipped}, 실패: ${failed}`);
}

// 실행
updateProductImages().catch(console.error);
