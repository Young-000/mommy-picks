/**
 * 카테고리별 제품 수 정확히 확인
 */
import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../.env.local') });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

const CATEGORIES = ['toy', 'book', 'feeding', 'diaper', 'clothing', 'stroller', 'furniture', 'etc'];

async function main() {
  console.log('\n📊 카테고리별 제품 수\n');
  console.log('─'.repeat(50));

  let total = 0;

  for (const category of CATEGORIES) {
    const { count, error } = await supabase
      .from('products')
      .select('*', { count: 'exact', head: true })
      .eq('category', category);

    if (error) {
      console.log(`   ${category.padEnd(12)} 오류: ${error.message}`);
    } else {
      const countNum = count || 0;
      total += countNum;
      const bar = '█'.repeat(Math.floor(countNum / 50));
      console.log(`   ${category.padEnd(12)} ${String(countNum).padStart(5)}개 ${bar}`);
    }
  }

  console.log('─'.repeat(50));
  console.log(`   ${'총계'.padEnd(12)} ${String(total).padStart(5)}개`);
  console.log('');
}

main().catch(console.error);
