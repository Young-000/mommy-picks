/**
 * 계절/이벤트 컬렉션 생성 스크립트
 *
 * 계절별, 이벤트별 큐레이션 컬렉션을 생성합니다.
 *
 * 실행: npx tsx scripts/create-seasonal-collections.ts
 */

import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../.env.local') });

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

// 추가 컬렉션 정의
const SEASONAL_COLLECTIONS = [
  {
    name: '여름 물놀이 준비물',
    slug: 'summer-water-play',
    description: '수영복, 튜브, 물놀이 장난감 등 여름철 필수 아이템',
    category: 'seasonal',
    searchKeywords: ['수영', '래쉬가드', '물놀이', '튜브', '선크림'],
  },
  {
    name: '겨울 방한 아이템',
    slug: 'winter-warmth',
    description: '패딩, 방한우주복, 털모자 등 따뜻한 겨울 준비물',
    category: 'seasonal',
    searchKeywords: ['패딩', '방한', '겨울', '털모자', '장갑'],
  },
  {
    name: '돌잔치 준비 가이드',
    slug: 'first-birthday-party',
    description: '돌잔치 한복, 돌잡이 세트, 돌반지 등 첫 돌 준비물',
    category: 'event',
    searchKeywords: ['돌잔치', '돌잡이', '돌반지', '한복'],
  },
  {
    name: '어린이집 입학 준비물',
    slug: 'daycare-essentials',
    description: '어린이집 가방, 실내화, 낮잠이불, 도시락통 등',
    category: 'event',
    searchKeywords: ['어린이집', '실내화', '낮잠이불', '가방', '도시락'],
  },
  {
    name: '출산 선물 세트',
    slug: 'baby-shower-gifts',
    description: '신생아 선물세트, 출산선물로 인기 있는 제품 모음',
    category: 'gift',
    searchKeywords: ['선물세트', '출산선물', '신생아 선물'],
  },
];

async function main() {
  console.log('\n🗓️  Mommy Picks - 계절/이벤트 컬렉션 생성\n');
  console.log('━'.repeat(50));

  let created = 0;

  for (const collection of SEASONAL_COLLECTIONS) {
    console.log(`\n📁 "${collection.name}" 생성 중...`);

    // 컬렉션 생성/업데이트
    const { data: collectionData, error: collectionError } = await supabase
      .from('collections')
      .upsert({
        name: collection.name,
        slug: collection.slug,
        description: collection.description,
        category: collection.category,
        is_featured: true,
      }, { onConflict: 'slug' })
      .select()
      .single();

    if (collectionError) {
      console.log(`   ❌ 컬렉션 생성 실패: ${collectionError.message}`);
      continue;
    }

    const collectionId = collectionData.id;

    // 키워드로 제품 검색
    const allProducts: { id: string; name: string }[] = [];

    for (const keyword of collection.searchKeywords) {
      const { data: products } = await supabase
        .from('products')
        .select('id, name')
        .ilike('name', `%${keyword}%`)
        .limit(10);

      if (products) {
        allProducts.push(...products);
      }
    }

    // 중복 제거
    const seen = new Set<string>();
    const uniqueProducts = allProducts.filter(p => {
      if (seen.has(p.id)) return false;
      seen.add(p.id);
      return true;
    });

    if (uniqueProducts.length === 0) {
      console.log(`   ⚠️ 매칭 제품 없음`);
      continue;
    }

    // 컬렉션-제품 연결
    const collectionProducts = uniqueProducts.slice(0, 20).map((p, idx) => ({
      collection_id: collectionId,
      product_id: p.id,
      sort_order: idx + 1,
    }));

    // 기존 연결 삭제 후 새로 생성
    await supabase
      .from('collection_products')
      .delete()
      .eq('collection_id', collectionId);

    const { error: linkError } = await supabase
      .from('collection_products')
      .insert(collectionProducts);

    if (linkError) {
      console.log(`   ⚠️ 제품 연결 실패: ${linkError.message}`);
    } else {
      console.log(`   ✓ ${collectionProducts.length}개 제품 연결`);
      created++;
    }
  }

  console.log('\n' + '━'.repeat(50));
  console.log(`✅ ${created}개 컬렉션 생성/업데이트 완료`);

  // 최종 통계
  const { count: finalCount } = await supabase
    .from('collections')
    .select('*', { count: 'exact', head: true });

  const { count: linkCount } = await supabase
    .from('collection_products')
    .select('*', { count: 'exact', head: true });

  console.log(`\n📊 최종 통계:`);
  console.log(`   컬렉션 수: ${finalCount}개`);
  console.log(`   컬렉션-제품 연결: ${linkCount}개`);
  console.log('\n🎉 계절/이벤트 컬렉션 생성 완료!\n');
}

main().catch(console.error);
