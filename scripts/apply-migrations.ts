/**
 * 마이그레이션 적용 스크립트
 * Supabase SQL Editor에서 직접 실행하거나 이 스크립트로 적용
 */

import { createClient } from '@supabase/supabase-js';
import * as fs from 'fs';
import * as path from 'path';
import * as dotenv from 'dotenv';

// .env.local 로드
dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

console.log('Supabase URL:', supabaseUrl ? 'Found' : 'Not found');
console.log('Supabase Key:', supabaseKey ? 'Found' : 'Not found');

const supabase = createClient(supabaseUrl, supabaseKey);

async function applyImageMigration() {
  console.log('=== 제품 이미지 업데이트 시작 ===\n');

  // 주요 제품 이미지 업데이트
  const imageUpdates = [
    // Fisher-Price
    { name: '점퍼루 레인포레스트', brand: 'Fisher-Price', image: 'https://m.media-amazon.com/images/I/81vO2gA3YkL._AC_SL1500_.jpg' },
    { name: '디럭스 킥앤플레이 아기체육관', brand: 'Fisher-Price', image: 'https://m.media-amazon.com/images/I/81yG2C6Q3HL._AC_SL1500_.jpg' },

    // Comotomo
    { name: '실리콘 젖병', brand: 'Comotomo', image: 'https://m.media-amazon.com/images/I/61NuEIYLKRL._AC_SL1500_.jpg' },

    // Dr. Browns
    { name: '옵션스+ 젖병 세트', brand: 'Dr. Browns', image: 'https://m.media-amazon.com/images/I/71VNj6LfKyL._AC_SL1500_.jpg' },

    // Baby Brezza
    { name: '포뮬러 프로 어드밴스드', brand: 'Baby Brezza', image: 'https://m.media-amazon.com/images/I/61Qh4YZkHNL._AC_SL1500_.jpg' },

    // Stokke
    { name: '트립트랩 하이체어', brand: 'Stokke', image: 'https://m.media-amazon.com/images/I/71RvjRQyxtL._AC_SL1500_.jpg' },

    // Bugaboo
    { name: '폭스 5', brand: 'Bugaboo', image: 'https://m.media-amazon.com/images/I/61YL4w1K5yL._AC_SL1500_.jpg' },

    // Babyzen
    { name: '요요2', brand: 'Babyzen', image: 'https://m.media-amazon.com/images/I/61WBqHvXDnL._AC_SL1500_.jpg' },

    // BabyBjorn
    { name: '바운서 블리스', brand: 'BabyBjorn', image: 'https://m.media-amazon.com/images/I/61rSQuYkxYL._AC_SL1500_.jpg' },

    // Ergobaby
    { name: '옴니 360 아기띠', brand: 'Ergobaby', image: 'https://m.media-amazon.com/images/I/71b8VUyEivL._AC_SL1500_.jpg' },

    // Sophie la Girafe
    { name: '소피 더 기린', brand: 'Sophie la Girafe', image: 'https://m.media-amazon.com/images/I/61Zs3Z6DY0L._AC_SL1500_.jpg' },

    // Bumbo
    { name: '범보 플로어시트', brand: 'Bumbo', image: 'https://m.media-amazon.com/images/I/71X0nQhM3TL._AC_SL1500_.jpg' },

    // 4moms
    { name: '마마루 스윙', brand: '4moms', image: 'https://m.media-amazon.com/images/I/71y2S-SPDVL._AC_SL1500_.jpg' },
  ];

  let updated = 0;
  for (const item of imageUpdates) {
    const { error } = await supabase
      .from('products')
      .update({ image_url: item.image })
      .eq('name', item.name)
      .eq('brand', item.brand);

    if (error) {
      console.log(`[FAIL] ${item.brand} ${item.name}: ${error.message}`);
    } else {
      console.log(`[OK] ${item.brand} ${item.name}`);
      updated++;
    }
  }

  console.log(`\n${updated}개 제품 이미지 업데이트 완료`);
}

async function updateCategoryImages() {
  console.log('\n=== 카테고리별 기본 이미지 업데이트 ===\n');

  const categoryImages: Record<string, string> = {
    toy: 'https://m.media-amazon.com/images/I/81RVh+iHUbL._AC_SL1500_.jpg',
    book: 'https://m.media-amazon.com/images/I/81YkqyaFVEL._AC_SL1500_.jpg',
    feeding: 'https://m.media-amazon.com/images/I/61TYnhbfAeL._AC_SL1500_.jpg',
    stroller: 'https://m.media-amazon.com/images/I/71vK9eK3bTL._AC_SL1500_.jpg',
    diaper: 'https://m.media-amazon.com/images/I/71Y4YDlRLwL._AC_SL1500_.jpg',
    clothing: 'https://m.media-amazon.com/images/I/71i5xNpMM8L._AC_SL1500_.jpg',
    furniture: 'https://m.media-amazon.com/images/I/71X4DQFK4WL._AC_SL1500_.jpg',
    etc: 'https://m.media-amazon.com/images/I/71tCbZL6fRL._AC_SL1500_.jpg',
  };

  for (const [category, imageUrl] of Object.entries(categoryImages)) {
    const { data, error } = await supabase
      .from('products')
      .update({ image_url: imageUrl })
      .eq('category', category)
      .or('image_url.is.null,image_url.ilike.%unsplash%');

    if (error) {
      console.log(`[FAIL] ${category}: ${error.message}`);
    } else {
      console.log(`[OK] ${category} 카테고리 기본 이미지 설정`);
    }
  }
}

async function cleanFakeReviews() {
  console.log('\n=== 가짜 리뷰 정리 ===\n');

  // 익명 리뷰 (user_id가 NULL) 개수 확인
  const { count: fakeCount } = await supabase
    .from('reviews')
    .select('*', { count: 'exact', head: true })
    .is('user_id', null);

  console.log(`익명(가짜) 리뷰 개수: ${fakeCount}`);

  // 삭제
  const { error } = await supabase
    .from('reviews')
    .delete()
    .is('user_id', null);

  if (error) {
    console.log(`[FAIL] 리뷰 삭제 실패: ${error.message}`);
  } else {
    console.log(`[OK] ${fakeCount}개 가짜 리뷰 삭제 완료`);
  }

  // 남은 리뷰 확인
  const { count: remainingCount } = await supabase
    .from('reviews')
    .select('*', { count: 'exact', head: true });

  console.log(`남은 실제 리뷰 개수: ${remainingCount}`);
}

async function main() {
  console.log('========================================');
  console.log('Mommy Picks 데이터 정리 스크립트');
  console.log('========================================\n');

  await applyImageMigration();
  await updateCategoryImages();
  await cleanFakeReviews();

  console.log('\n========================================');
  console.log('모든 작업 완료!');
  console.log('========================================');
}

main().catch(console.error);
