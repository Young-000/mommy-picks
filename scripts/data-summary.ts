/**
 * 데이터베이스 요약 및 품질 검증 스크립트
 *
 * Supabase에 저장된 데이터의 통계와 품질을 확인합니다.
 *
 * 실행: npx tsx scripts/data-summary.ts
 */

import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../.env.local') });

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

async function main() {
  console.log('\n📊 Mommy Picks - 데이터베이스 요약\n');
  console.log('═'.repeat(60));

  // 1. 제품 통계
  console.log('\n🛍️  제품 (Products)');
  console.log('─'.repeat(60));

  const { count: productCount } = await supabase
    .from('products')
    .select('*', { count: 'exact', head: true });

  console.log(`   총 제품 수: ${productCount}개`);

  // 카테고리별 제품 수 (전체 데이터 조회)
  const { data: allProducts } = await supabase
    .from('products')
    .select('category')
    .limit(10000);

  if (allProducts) {
    const categoryCounts: Record<string, number> = {};
    allProducts.forEach(p => {
      categoryCounts[p.category] = (categoryCounts[p.category] || 0) + 1;
    });

    console.log('\n   카테고리별:');
    Object.entries(categoryCounts)
      .sort((a, b) => b[1] - a[1])
      .forEach(([cat, count]) => {
        const percentNum = (count / allProducts.length) * 100;
        const percent = percentNum.toFixed(1);
        const bar = '█'.repeat(Math.floor(percentNum / 5));
        console.log(`     ${cat.padEnd(12)} ${String(count).padStart(5)}개 (${percent.padStart(5)}%) ${bar}`);
      });
  }

  // 이미지 있는 제품 비율
  const { count: withImageCount } = await supabase
    .from('products')
    .select('*', { count: 'exact', head: true })
    .not('image_url', 'is', null);

  if (productCount && withImageCount) {
    const imagePercent = ((withImageCount / productCount) * 100).toFixed(1);
    console.log(`\n   이미지 있는 제품: ${withImageCount}개 (${imagePercent}%)`);
  }

  // 연령대 정보 있는 제품
  const { count: withAgeCount } = await supabase
    .from('products')
    .select('*', { count: 'exact', head: true })
    .not('recommended_age_start', 'is', null);

  if (productCount && withAgeCount) {
    const agePercent = ((withAgeCount / productCount) * 100).toFixed(1);
    console.log(`   연령대 정보 있는 제품: ${withAgeCount}개 (${agePercent}%)`);
  }

  // 2. 리뷰 통계
  console.log('\n\n📝 리뷰 (Reviews)');
  console.log('─'.repeat(60));

  const { count: reviewCount } = await supabase
    .from('reviews')
    .select('*', { count: 'exact', head: true });

  console.log(`   총 리뷰 수: ${reviewCount || 0}개`);

  if (reviewCount && reviewCount > 0) {
    // 평균 평점
    const { data: ratings } = await supabase
      .from('reviews')
      .select('rating');

    if (ratings && ratings.length > 0) {
      const avgRating = ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length;
      console.log(`   평균 평점: ${avgRating.toFixed(2)}/5.0`);
    }
  }

  // 3. 사용자 통계
  console.log('\n\n👥 사용자 (Users)');
  console.log('─'.repeat(60));

  const { count: userCount } = await supabase
    .from('users')
    .select('*', { count: 'exact', head: true });

  console.log(`   총 사용자 수: ${userCount || 0}명`);

  // 4. 아이 프로필 통계
  const { count: childCount } = await supabase
    .from('children')
    .select('*', { count: 'exact', head: true });

  console.log(`   등록된 아이 프로필: ${childCount || 0}개`);

  // 5. 트렌드 통계
  console.log('\n\n📰 트렌드 (Trends)');
  console.log('─'.repeat(60));

  const { count: trendCount } = await supabase
    .from('product_trends')
    .select('*', { count: 'exact', head: true });

  console.log(`   총 트렌드 데이터: ${trendCount || 0}건`);

  if (trendCount && trendCount > 0) {
    // 소스별 분포
    const { data: trends } = await supabase
      .from('product_trends')
      .select('source_type');

    if (trends) {
      const sourceCounts: Record<string, number> = {};
      trends.forEach(t => {
        sourceCounts[t.source_type] = (sourceCounts[t.source_type] || 0) + 1;
      });

      console.log('\n   소스별:');
      Object.entries(sourceCounts)
        .forEach(([src, count]) => {
          console.log(`     ${src.padEnd(10)} ${String(count).padStart(5)}건`);
        });
    }

    // 최근 수집일
    const { data: latestTrend } = await supabase
      .from('product_trends')
      .select('collected_at')
      .order('collected_at', { ascending: false })
      .limit(1)
      .single();

    if (latestTrend) {
      console.log(`\n   최근 수집: ${new Date(latestTrend.collected_at).toLocaleString('ko-KR')}`);
    }
  }

  // 6. 북마크 통계
  console.log('\n\n⭐ 북마크 (Bookmarks)');
  console.log('─'.repeat(60));

  const { count: bookmarkCount } = await supabase
    .from('bookmarks')
    .select('*', { count: 'exact', head: true });

  console.log(`   총 북마크 수: ${bookmarkCount || 0}개`);

  // 7. 컬렉션 통계
  console.log('\n\n📚 컬렉션 (Collections)');
  console.log('─'.repeat(60));

  const { count: collectionCount } = await supabase
    .from('collections')
    .select('*', { count: 'exact', head: true });

  console.log(`   총 컬렉션 수: ${collectionCount || 0}개`);

  // 요약
  console.log('\n\n' + '═'.repeat(60));
  console.log('📋 전체 요약');
  console.log('═'.repeat(60));
  console.log(`
   🛍️  제품:      ${productCount || 0}개
   📝 리뷰:      ${reviewCount || 0}개
   👥 사용자:    ${userCount || 0}명
   👶 아이:      ${childCount || 0}개
   📰 트렌드:    ${trendCount || 0}건
   ⭐ 북마크:    ${bookmarkCount || 0}개
   📚 컬렉션:    ${collectionCount || 0}개
  `);

  // 데이터 품질 점수
  const qualityScore = calculateQualityScore({
    products: productCount || 0,
    reviews: reviewCount || 0,
    trends: trendCount || 0,
    withImages: withImageCount || 0,
    withAge: withAgeCount || 0,
  });

  console.log('═'.repeat(60));
  console.log(`🏆 데이터 품질 점수: ${qualityScore}/100`);
  console.log('═'.repeat(60));

  if (qualityScore < 50) {
    console.log('\n⚠️  개선 필요: 더 많은 데이터 수집이 필요합니다.');
  } else if (qualityScore < 80) {
    console.log('\n👍 양호: 기본 데이터가 충분히 확보되었습니다.');
  } else {
    console.log('\n🎉 우수: 데이터가 잘 구축되어 있습니다!');
  }

  console.log('\n');
}

function calculateQualityScore(data: {
  products: number;
  reviews: number;
  trends: number;
  withImages: number;
  withAge: number;
}): number {
  let score = 0;

  // 제품 수 (최대 30점)
  if (data.products >= 2000) score += 30;
  else if (data.products >= 1000) score += 25;
  else if (data.products >= 500) score += 20;
  else if (data.products >= 100) score += 10;
  else score += Math.floor(data.products / 10);

  // 리뷰 수 (최대 20점)
  if (data.reviews >= 500) score += 20;
  else if (data.reviews >= 100) score += 15;
  else if (data.reviews >= 50) score += 10;
  else score += Math.floor(data.reviews / 5);

  // 트렌드 수 (최대 20점)
  if (data.trends >= 500) score += 20;
  else if (data.trends >= 200) score += 15;
  else if (data.trends >= 100) score += 10;
  else score += Math.floor(data.trends / 10);

  // 이미지 비율 (최대 15점)
  if (data.products > 0) {
    const imageRatio = data.withImages / data.products;
    score += Math.floor(imageRatio * 15);
  }

  // 연령대 정보 비율 (최대 15점)
  if (data.products > 0) {
    const ageRatio = data.withAge / data.products;
    score += Math.floor(ageRatio * 15);
  }

  return Math.min(100, score);
}

main().catch(console.error);
