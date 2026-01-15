/**
 * 연령 언급 데이터와 제품 매칭 스크립트
 *
 * product_age_mentions 테이블의 product_name을
 * products 테이블의 id와 매칭합니다.
 *
 * 실행: npx tsx scripts/link-age-mentions-to-products.ts
 */

import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../.env.local') });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

interface AgeMention {
  id: string;
  product_name: string;
  product_id: string | null;
}

interface Product {
  id: string;
  name: string;
  brand: string;
}

async function main() {
  console.log('=== 연령 언급 데이터 - 제품 매칭 ===\n');

  // 1. product_id가 없는 연령 언급 조회
  const { data: mentions, error: mentionsError } = await supabase
    .from('product_age_mentions')
    .select('id, product_name, product_id')
    .is('product_id', null);

  if (mentionsError) {
    console.error('Error fetching mentions:', mentionsError);
    return;
  }

  console.log(`매칭 대기 중인 언급: ${mentions?.length || 0}개\n`);

  if (!mentions || mentions.length === 0) {
    console.log('모든 언급이 이미 매칭되었습니다.');
    return;
  }

  // 2. 고유한 제품명 목록
  const uniqueProductNames = [...new Set(mentions.map((m) => m.product_name))];
  console.log('고유 제품명:', uniqueProductNames.join(', '));

  // 3. 제품 테이블에서 매칭 시도
  const { data: products, error: productsError } = await supabase
    .from('products')
    .select('id, name, brand');

  if (productsError) {
    console.error('Error fetching products:', productsError);
    return;
  }

  console.log(`\nDB 제품 수: ${products?.length || 0}개\n`);

  // 4. 매칭 로직
  const matchResults: Record<string, { productId: string; productName: string } | null> = {};

  for (const productName of uniqueProductNames) {
    // 정확한 이름 매칭
    let matched = products?.find(
      (p) => p.name.toLowerCase().includes(productName.toLowerCase()) ||
             productName.toLowerCase().includes(p.name.toLowerCase())
    );

    // 브랜드 + 키워드 매칭
    if (!matched) {
      const keywords = productName.split(' ').filter((k) => k.length > 1);
      matched = products?.find((p) =>
        keywords.some(
          (kw) =>
            p.name.toLowerCase().includes(kw.toLowerCase()) ||
            p.brand.toLowerCase().includes(kw.toLowerCase())
        )
      );
    }

    if (matched) {
      matchResults[productName] = { productId: matched.id, productName: matched.name };
      console.log(`  [MATCH] "${productName}" -> "${matched.name}" (${matched.id})`);
    } else {
      matchResults[productName] = null;
      console.log(`  [NO MATCH] "${productName}"`);
    }
  }

  // 5. 매칭된 것들 업데이트
  let updatedCount = 0;
  for (const [productName, match] of Object.entries(matchResults)) {
    if (match) {
      const { error } = await supabase
        .from('product_age_mentions')
        .update({ product_id: match.productId })
        .eq('product_name', productName);

      if (error) {
        console.error(`Update error for "${productName}":`, error);
      } else {
        const count = mentions.filter((m) => m.product_name === productName).length;
        updatedCount += count;
      }
    }
  }

  console.log(`\n=== 결과 ===`);
  console.log(`매칭 성공: ${Object.values(matchResults).filter((m) => m !== null).length}개 제품`);
  console.log(`업데이트된 언급: ${updatedCount}개`);
}

main().catch(console.error);
