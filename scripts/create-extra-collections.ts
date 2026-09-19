/**
 * 추가 컬렉션 생성 스크립트
 *
 * 더 많은 큐레이션 컬렉션을 생성합니다.
 *
 * 실행: npx tsx scripts/create-extra-collections.ts
 */

import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../.env.local') });

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

// 추가 컬렉션 정의
const EXTRA_COLLECTIONS = [
  {
    name: '친환경 육아용품',
    slug: 'eco-friendly-baby',
    description: '오가닉, 친환경 소재로 만든 안전한 육아용품 모음',
    category: 'eco',
    searchKeywords: ['오가닉', '친환경', '유기농', '천연'],
  },
  {
    name: '스마트 육아 기기',
    slug: 'smart-baby-devices',
    description: '아기 모니터, 스마트 체온계 등 편리한 육아 기기',
    category: 'smart',
    searchKeywords: ['스마트', '모니터', '센서', '측정'],
  },
  {
    name: '0-3개월 신생아용',
    slug: 'newborn-0-3-months',
    description: '갓 태어난 아기를 위한 필수 용품',
    category: 'age-based',
    ageFilter: { start: 0, end: 3 },
  },
  {
    name: '4-6개월 이유식 준비',
    slug: 'baby-4-6-months',
    description: '이유식 시작 전 준비해야 할 용품들',
    category: 'age-based',
    ageFilter: { start: 4, end: 6 },
  },
  {
    name: '7-12개월 활동기',
    slug: 'baby-7-12-months',
    description: '기어다니고 서기 시작하는 아기를 위한 용품',
    category: 'age-based',
    ageFilter: { start: 7, end: 12 },
  },
  {
    name: '쌍둥이/다둥이 용품',
    slug: 'twins-multiples',
    description: '쌍둥이와 다둥이 가정을 위한 특수 용품',
    category: 'special',
    searchKeywords: ['쌍둥이', '다둥이', '2인용'],
  },
  {
    name: '프리미엄 유모차 컬렉션',
    slug: 'premium-strollers',
    description: '부가부, 스토케, 베이비젠 등 프리미엄 유모차',
    category: 'premium',
    searchKeywords: ['부가부', '스토케', '베이비젠', '누나', '맥시코시'],
    categoryFilter: 'stroller',
  },
  {
    name: '예민한 아기를 위한 제품',
    slug: 'sensitive-baby',
    description: '아토피, 민감성 피부 아기를 위한 순한 제품',
    category: 'special',
    searchKeywords: ['아토피', '민감성', '순한', '저자극'],
  },
];

async function main() {
  console.log('\n📚 Mommy Picks - 추가 컬렉션 생성\n');
  console.log('━'.repeat(50));

  let created = 0;

  for (const collection of EXTRA_COLLECTIONS) {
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
    const allProducts: { id: string; name: string }[] = [];

    // 키워드 검색 방식
    if (collection.searchKeywords) {
      for (const keyword of collection.searchKeywords) {
        let query = supabase
          .from('products')
          .select('id, name')
          .ilike('name', `%${keyword}%`)
          .limit(10);

        if ('categoryFilter' in collection && collection.categoryFilter) {
          query = query.eq('category', collection.categoryFilter);
        }

        const { data: products } = await query;
        if (products) {
          allProducts.push(...products);
        }
      }
    }

    // 연령대 필터 방식
    if ('ageFilter' in collection && collection.ageFilter) {
      const { data: products } = await supabase
        .from('products')
        .select('id, name')
        .gte('recommended_age_end', collection.ageFilter.start)
        .lte('recommended_age_start', collection.ageFilter.end)
        .limit(30);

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
  console.log('\n🎉 추가 컬렉션 생성 완료!\n');
}

main().catch(console.error);
