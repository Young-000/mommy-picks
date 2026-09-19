/**
 * DB 상태 확인 스크립트
 */
import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../.env.local') });

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

async function main() {
  console.log('\n📊 DB 상태 확인\n');
  console.log('━'.repeat(50));

  // 전체 상품 수
  const { count: totalCount } = await supabase
    .from('products')
    .select('*', { count: 'exact', head: true });

  console.log(`총 상품 수: ${totalCount}개`);

  // 가격 정보 있는 상품 수
  const { count: withPriceCount } = await supabase
    .from('products')
    .select('*', { count: 'exact', head: true })
    .not('lowest_price', 'is', null);

  console.log(`가격 정보 있는 상품: ${withPriceCount}개`);
  console.log(`가격 정보 없는 상품: ${(totalCount || 0) - (withPriceCount || 0)}개`);

  // 카테고리별 분포
  const { data: categories } = await supabase
    .from('products')
    .select('category')
    .order('category');

  const categoryStats: Record<string, number> = {};
  categories?.forEach((p) => {
    categoryStats[p.category] = (categoryStats[p.category] || 0) + 1;
  });

  console.log('\n카테고리별 분포:');
  Object.entries(categoryStats)
    .sort((a, b) => b[1] - a[1])
    .forEach(([cat, count]) => {
      console.log(`   ${cat.padEnd(12)} ${count}개`);
    });

  // 샘플 상품 (가격 정보 확인)
  const { data: samples } = await supabase
    .from('products')
    .select('name, brand, category, lowest_price, highest_price')
    .limit(5);

  console.log('\n샘플 상품:');
  samples?.forEach((p, i) => {
    const price = p.lowest_price
      ? `${p.lowest_price.toLocaleString()}원 ~ ${(p.highest_price || p.lowest_price).toLocaleString()}원`
      : '가격 없음';
    console.log(`  ${i+1}. ${p.name.substring(0, 30)}... | ${price}`);
  });

  console.log('\n' + '━'.repeat(50));
}

main().catch(console.error);
