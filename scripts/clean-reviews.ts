/**
 * 가짜 리뷰 삭제 스크립트
 */

import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

const supabase = createClient(supabaseUrl, supabaseKey);

async function main() {
  console.log('=== 리뷰 데이터 확인 ===\n');

  // 전체 리뷰 개수
  const { count: totalCount, error: countError } = await supabase
    .from('reviews')
    .select('*', { count: 'exact', head: true });

  console.log(`전체 리뷰 개수: ${totalCount}`);

  // user_id가 NULL인 리뷰 (익명/가짜)
  const { count: nullUserCount } = await supabase
    .from('reviews')
    .select('*', { count: 'exact', head: true })
    .is('user_id', null);

  console.log(`user_id가 NULL인 리뷰: ${nullUserCount}`);

  // 샘플 리뷰 5개 확인
  const { data: sampleReviews } = await supabase
    .from('reviews')
    .select('id, user_id, comment, rating')
    .limit(5);

  console.log('\n샘플 리뷰:');
  sampleReviews?.forEach((r, i) => {
    console.log(`${i + 1}. user_id: ${r.user_id || 'NULL'}, rating: ${r.rating}, comment: ${r.comment?.substring(0, 50)}...`);
  });

  // 삭제 실행
  console.log('\n=== 익명 리뷰 삭제 시작 ===');

  const { data: deleted, error: deleteError } = await supabase
    .from('reviews')
    .delete()
    .is('user_id', null)
    .select();

  if (deleteError) {
    console.log(`삭제 오류: ${deleteError.message}`);
  } else {
    console.log(`삭제된 리뷰 개수: ${deleted?.length || 0}`);
  }

  // 삭제 후 확인
  const { count: afterCount } = await supabase
    .from('reviews')
    .select('*', { count: 'exact', head: true });

  console.log(`\n삭제 후 남은 리뷰: ${afterCount}`);
}

main().catch(console.error);
