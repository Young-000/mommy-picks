/**
 * 인기 검색어 기반 제품 수집
 *
 * 최신 인기 검색어를 기반으로 제품을 수집합니다.
 *
 * 실행: npx tsx scripts/seed-popular.ts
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

// 인기 검색어 (최신 트렌드 반영)
const POPULAR_KEYWORDS: { query: string; category: string; ageStart: number; ageEnd: number }[] = [
  // 2025 인기 브랜드
  { query: '레고 듀플로 2025', category: 'toy', ageStart: 18, ageEnd: 72 },
  { query: '뉴나 유모차', category: 'stroller', ageStart: 0, ageEnd: 48 },
  { query: '사이벡스 카시트', category: 'stroller', ageStart: 0, ageEnd: 72 },
  { query: '트립트랩 하이체어', category: 'furniture', ageStart: 6, ageEnd: 72 },

  // 인기 제품군
  { query: '아기 물티슈 대용량', category: 'diaper', ageStart: 0, ageEnd: 72 },
  { query: '유아 치발기', category: 'toy', ageStart: 3, ageEnd: 18 },
  { query: '아기 손잡이 컵', category: 'feeding', ageStart: 6, ageEnd: 24 },
  { query: '유아 LED 신발', category: 'clothing', ageStart: 24, ageEnd: 84 },

  // 최신 트렌드
  { query: '유아 코딩 교구', category: 'toy', ageStart: 36, ageEnd: 84 },
  { query: 'AI 아기 모니터', category: 'etc', ageStart: 0, ageEnd: 24 },
  { query: '친환경 유아 식기', category: 'feeding', ageStart: 6, ageEnd: 72 },
  { query: '유아 태블릿 거치대', category: 'etc', ageStart: 24, ageEnd: 84 },

  // 계절 인기 (겨울)
  { query: '유아 스키복', category: 'clothing', ageStart: 24, ageEnd: 84 },
  { query: '아기 귀마개', category: 'clothing', ageStart: 6, ageEnd: 48 },
  { query: '유아 겨울 장화', category: 'clothing', ageStart: 18, ageEnd: 84 },

  // 인기 출산용품
  { query: '신생아 방수 침대패드', category: 'furniture', ageStart: 0, ageEnd: 36 },
  { query: '아기 공기청정기', category: 'etc', ageStart: 0, ageEnd: 72 },
  { query: '유아 가습기', category: 'etc', ageStart: 0, ageEnd: 72 },

  // SNS 인기
  { query: '아기 사진 프레임', category: 'etc', ageStart: 0, ageEnd: 72 },
  { query: '아기 발자국 액자', category: 'etc', ageStart: 0, ageEnd: 12 },
  { query: '유아 캐릭터 가방', category: 'etc', ageStart: 24, ageEnd: 84 },

  // 실용 아이템
  { query: '아기 안전 거울', category: 'stroller', ageStart: 0, ageEnd: 48 },
  { query: '유모차 수납백', category: 'stroller', ageStart: 0, ageEnd: 48 },
  { query: '아기 식탁 매트', category: 'feeding', ageStart: 6, ageEnd: 48 },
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
  console.log('\n🔥 Mommy Picks - 인기 제품 수집\n');
  console.log('━'.repeat(50));

  const allProducts: {
    name: string;
    brand: string;
    category: string;
    image_url: string | null;
    recommended_age_start: number;
    recommended_age_end: number;
  }[] = [];

  for (const kw of POPULAR_KEYWORDS) {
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
  console.log('\n🎉 인기 제품 수집 완료!\n');
}

main().catch(console.error);
