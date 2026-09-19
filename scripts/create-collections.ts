/**
 * 큐레이션 컬렉션 생성 스크립트
 *
 * 서비스에서 사용할 제품 컬렉션을 생성합니다.
 *
 * 실행: npx tsx scripts/create-collections.ts
 */

import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../.env.local') });

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

// 생성할 컬렉션 정의
const COLLECTIONS = [
  {
    name: '신생아 필수템 TOP 20',
    slug: 'newborn-essentials',
    description: '출산 준비물 리스트! 신생아에게 꼭 필요한 필수 육아용품 모음',
    category: 'newborn',
    filter: {
      ageStart: 0,
      ageEnd: 3,
      categories: ['feeding', 'diaper', 'clothing', 'furniture'],
    },
  },
  {
    name: '돌아기 선물 추천',
    slug: 'first-birthday-gifts',
    description: '첫 돌을 맞이하는 아기에게 선물하기 좋은 장난감과 용품',
    category: 'gift',
    filter: {
      ageStart: 7,
      ageEnd: 12,
      categories: ['toy', 'clothing', 'book'],
    },
  },
  {
    name: '이유식 시작 준비물',
    slug: 'weaning-essentials',
    description: '6개월 아기 이유식 시작에 필요한 모든 것',
    category: 'feeding',
    filter: {
      ageStart: 4,
      ageEnd: 12,
      categories: ['feeding'],
    },
  },
  {
    name: '유모차 & 카시트 베스트',
    slug: 'stroller-carseat-best',
    description: '엄마들이 추천하는 유모차와 카시트 인기 제품',
    category: 'mobility',
    filter: {
      ageStart: 0,
      ageEnd: 48,
      categories: ['stroller'],
    },
  },
  {
    name: '프리미엄 기저귀 비교',
    slug: 'premium-diapers',
    description: '하기스, 팸퍼스, 보솜이 등 프리미엄 기저귀 총정리',
    category: 'diaper',
    filter: {
      ageStart: 0,
      ageEnd: 36,
      categories: ['diaper'],
    },
  },
  {
    name: '아기 그림책 베스트셀러',
    slug: 'baby-books-bestseller',
    description: '0-3세 아기를 위한 그림책, 사운드북, 촉감책 추천',
    category: 'book',
    filter: {
      ageStart: 0,
      ageEnd: 36,
      categories: ['book'],
    },
  },
  {
    name: '24개월 발달 장난감',
    slug: 'toys-24-months',
    description: '두돌 아기의 발달에 좋은 교육용 장난감 모음',
    category: 'development',
    filter: {
      ageStart: 13,
      ageEnd: 24,
      categories: ['toy'],
    },
  },
  {
    name: '아기 스킨케어 추천',
    slug: 'baby-skincare',
    description: '아토피, 민감성 피부에 좋은 아기 로션과 크림',
    category: 'skincare',
    filter: {
      ageStart: 0,
      ageEnd: 72,
      categories: ['etc'],
      keywords: ['로션', '크림', '바디워시', '샴푸'],
    },
  },
  {
    name: '아기띠 & 힙시트 비교',
    slug: 'baby-carrier-guide',
    description: '에르고베이비, 베이비뵨 등 인기 아기띠 브랜드 비교',
    category: 'carrier',
    filter: {
      ageStart: 0,
      ageEnd: 36,
      categories: ['etc'],
      keywords: ['아기띠', '힙시트', '캐리어', '슬링'],
    },
  },
  {
    name: '유아 가구 & 침구',
    slug: 'baby-furniture',
    description: '아기 침대, 하이체어, 놀이매트 등 유아 가구 추천',
    category: 'furniture',
    filter: {
      ageStart: 0,
      ageEnd: 72,
      categories: ['furniture'],
    },
  },
];

async function main() {
  console.log('\n📚 Mommy Picks - 컬렉션 생성\n');
  console.log('━'.repeat(50));

  // 기존 컬렉션 확인
  const { count: existingCount } = await supabase
    .from('collections')
    .select('*', { count: 'exact', head: true });

  console.log(`📊 기존 컬렉션 수: ${existingCount || 0}개`);

  let created = 0;

  for (const collection of COLLECTIONS) {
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

    // 필터 조건에 맞는 제품 조회
    const query = supabase
      .from('products')
      .select('id, name, brand, category, recommended_age_start, recommended_age_end')
      .in('category', collection.filter.categories)
      .gte('recommended_age_start', collection.filter.ageStart)
      .lte('recommended_age_end', collection.filter.ageEnd);

    const { data: products, error: productsError } = await query.limit(30);

    if (productsError || !products || products.length === 0) {
      console.log(`   ⚠️ 매칭 제품 없음`);
      continue;
    }

    // 키워드 필터 적용 (있는 경우)
    let filteredProducts = products;
    if (collection.filter.keywords) {
      filteredProducts = products.filter(p =>
        collection.filter.keywords!.some(kw =>
          p.name.toLowerCase().includes(kw.toLowerCase())
        )
      );

      // 키워드 매칭이 적으면 전체에서 선택
      if (filteredProducts.length < 10) {
        filteredProducts = products.slice(0, 20);
      }
    }

    // 컬렉션-제품 연결
    const collectionProducts = filteredProducts.slice(0, 20).map((p, idx) => ({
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
  console.log('\n🎉 컬렉션 생성 완료!\n');
}

main().catch(console.error);
