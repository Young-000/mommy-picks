import { createClient } from '@supabase/supabase-js';
import 'dotenv/config';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing environment variables:');
  console.error('  NEXT_PUBLIC_SUPABASE_URL:', supabaseUrl ? '✓' : '✗');
  console.error('  NEXT_PUBLIC_SUPABASE_ANON_KEY:', supabaseKey ? '✓' : '✗');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkPriceStatus() {
  console.log('=== 상품 가격 정보 현황 ===\n');

  // 전체 상품 수
  const { count: totalCount } = await supabase
    .from('products')
    .select('*', { count: 'exact', head: true });

  // 가격 있는 상품 수
  const { count: withPrice } = await supabase
    .from('products')
    .select('*', { count: 'exact', head: true })
    .not('lowest_price', 'is', null);

  // 가격 없는 상품 수
  const { count: withoutPrice } = await supabase
    .from('products')
    .select('*', { count: 'exact', head: true })
    .is('lowest_price', null);

  console.log(`전체 상품: ${totalCount}개`);
  console.log(`가격 있음: ${withPrice}개 (${((withPrice || 0) / (totalCount || 1) * 100).toFixed(1)}%)`);
  console.log(`가격 없음: ${withoutPrice}개 (${((withoutPrice || 0) / (totalCount || 1) * 100).toFixed(1)}%)`);
  console.log('');

  // 가격 있는 상품 샘플
  const { data: sampleWithPrice } = await supabase
    .from('products')
    .select('id, name, brand, lowest_price, highest_price, category')
    .not('lowest_price', 'is', null)
    .order('lowest_price', { ascending: false })
    .limit(10);

  console.log('=== 가격 있는 상품 (높은 순 10개) ===');
  sampleWithPrice?.forEach((p, i) => {
    const priceRange = p.highest_price && p.highest_price !== p.lowest_price
      ? `${p.lowest_price?.toLocaleString()}원 ~ ${p.highest_price?.toLocaleString()}원`
      : `${p.lowest_price?.toLocaleString()}원`;
    console.log(`${i + 1}. [${p.category}] ${p.name} (${p.brand || '브랜드없음'}) - ${priceRange}`);
  });
  console.log('');

  // 가격 없는 상품 샘플
  const { data: sampleWithoutPrice } = await supabase
    .from('products')
    .select('id, name, brand, category')
    .is('lowest_price', null)
    .limit(10);

  if (sampleWithoutPrice && sampleWithoutPrice.length > 0) {
    console.log('=== 가격 없는 상품 샘플 (10개) ===');
    sampleWithoutPrice.forEach((p, i) => {
      console.log(`${i + 1}. [${p.category}] ${p.name} (${p.brand || '브랜드없음'})`);
    });
  }
  console.log('');

  // 카테고리별 통계
  const { data: categoryStats } = await supabase
    .from('products')
    .select('category, lowest_price')
    .not('lowest_price', 'is', null);

  if (categoryStats) {
    const stats: Record<string, { count: number; minPrice: number; maxPrice: number; sumPrice: number }> = {};
    categoryStats.forEach(p => {
      const cat = p.category || 'unknown';
      if (!stats[cat]) {
        stats[cat] = { count: 0, minPrice: Infinity, maxPrice: 0, sumPrice: 0 };
      }
      stats[cat].count++;
      stats[cat].minPrice = Math.min(stats[cat].minPrice, p.lowest_price);
      stats[cat].maxPrice = Math.max(stats[cat].maxPrice, p.lowest_price);
      stats[cat].sumPrice += p.lowest_price;
    });

    console.log('=== 카테고리별 가격 통계 ===');
    Object.entries(stats)
      .sort((a, b) => b[1].count - a[1].count)
      .forEach(([cat, s]) => {
        const avgPrice = Math.round(s.sumPrice / s.count);
        console.log(`${cat}: ${s.count}개 | 최저 ${s.minPrice.toLocaleString()}원 | 최고 ${s.maxPrice.toLocaleString()}원 | 평균 ${avgPrice.toLocaleString()}원`);
      });
  }
}

checkPriceStatus().catch(console.error);
