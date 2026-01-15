/**
 * 추가 트렌드 수집 스크립트
 *
 * 더 많은 키워드로 트렌드 데이터를 수집합니다.
 *
 * 실행: npx tsx scripts/collect-extra-trends.ts
 */

import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../.env.local') });

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const NAVER_CLIENT_ID = process.env.NAVER_CLIENT_ID!;
const NAVER_CLIENT_SECRET = process.env.NAVER_CLIENT_SECRET!;

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

// 추가 트렌드 키워드
const EXTRA_KEYWORDS = [
  // 특정 상황/문제 해결
  '아기 변비 해결 제품',
  '아기 야제증 추천',
  '젖병 거부 해결',
  '이유식 거부 아기',
  '아기 수면교육 용품',
  '아기 피부 발진 관리',

  // 시기별 필수템
  '출산 후 1개월 필수템',
  '100일 아기 추천템',
  '6개월 아기 필수 용품',
  '돌 전후 아기 장난감',
  '18개월 아기 발달',
  '24개월 아기 교육',

  // 워킹맘/워킹대디 관련
  '워킹맘 육아용품',
  '맞벌이 육아 필수템',
  '직장맘 이유식 추천',
  '어린이집 보낼때 준비물',

  // 쌍둥이/다둥이
  '쌍둥이 유모차 추천',
  '쌍둥이 육아용품',
  '다둥이 외출 준비물',

  // 예민한 아기
  '예민한 아기 육아용품',
  '아토피 아기 추천',
  '민감성 피부 아기',
  '알러지 아기 이유식',

  // 할머니/할아버지 육아
  '손주 선물 추천',
  '조부모 육아 필수템',
  '육아 도우미 추천템',

  // 브랜드 비교
  '하기스 vs 팸퍼스',
  '베이비젠 vs 부가부',
  '에르고베이비 vs 베이비뵨',
  '스토케 vs 야마토야',

  // 최신 트렌드
  '2025 육아용품 트렌드',
  '올해 아기용품 인기',
  '최신 유모차 추천',
  '요즘 뜨는 장난감',
];

interface NaverBlogItem {
  title: string;
  link: string;
  description: string;
  bloggername: string;
  postdate: string;
}

function cleanText(text: string): string {
  return text
    .replace(/<[^>]*>/g, '')
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .trim();
}

async function searchNaverBlog(query: string, display: number = 15): Promise<NaverBlogItem[]> {
  const encodedQuery = encodeURIComponent(query);
  const url = `https://openapi.naver.com/v1/search/blog.json?query=${encodedQuery}&display=${display}&sort=date`;

  try {
    const response = await fetch(url, {
      headers: {
        'X-Naver-Client-Id': NAVER_CLIENT_ID,
        'X-Naver-Client-Secret': NAVER_CLIENT_SECRET,
      },
    });

    if (!response.ok) return [];
    const data = await response.json();
    return data.items || [];
  } catch {
    return [];
  }
}

async function main() {
  console.log('\n📰 Mommy Picks - 추가 트렌드 수집\n');
  console.log('━'.repeat(50));

  const allTrends: {
    keyword: string;
    title: string;
    description: string;
    source_url: string;
    source_type: string;
    author: string;
    published_at: string;
    collected_at: string;
  }[] = [];

  for (const keyword of EXTRA_KEYWORDS) {
    console.log(`   🔍 "${keyword}" 검색...`);

    const items = await searchNaverBlog(keyword, 10);

    if (items.length > 0) {
      const trends = items.map(item => {
        const postdate = item.postdate;
        const formattedDate = postdate
          ? `${postdate.slice(0, 4)}-${postdate.slice(4, 6)}-${postdate.slice(6, 8)}`
          : new Date().toISOString().split('T')[0];

        return {
          keyword,
          title: cleanText(item.title).substring(0, 200),
          description: cleanText(item.description).substring(0, 500),
          source_url: item.link,
          source_type: 'blog',
          author: item.bloggername || 'Unknown',
          published_at: formattedDate,
          collected_at: new Date().toISOString(),
        };
      });
      allTrends.push(...trends);
      console.log(`   ✓ ${items.length}건 수집`);
    }

    await new Promise(r => setTimeout(r, 250));
  }

  console.log('\n' + '━'.repeat(50));
  console.log(`📊 총 ${allTrends.length}건 수집`);

  // 중복 제거
  const seen = new Set<string>();
  const uniqueTrends = allTrends.filter(t => {
    if (seen.has(t.source_url)) return false;
    seen.add(t.source_url);
    return true;
  });

  console.log(`📊 고유 ${uniqueTrends.length}건`);

  // 저장
  console.log('\n💾 Supabase에 저장 중...');

  const batchSize = 50;
  let saved = 0;

  for (let i = 0; i < uniqueTrends.length; i += batchSize) {
    const batch = uniqueTrends.slice(i, i + batchSize);

    const { error } = await supabase
      .from('product_trends')
      .upsert(batch, { onConflict: 'source_url', ignoreDuplicates: true });

    if (!error) {
      saved += batch.length;
    }
  }

  console.log(`   ✓ ${saved}건 저장 완료`);

  // 최종 통계
  const { count } = await supabase
    .from('product_trends')
    .select('*', { count: 'exact', head: true });

  console.log(`\n📊 DB 총 트렌드 수: ${count}건`);
  console.log('\n🎉 추가 트렌드 수집 완료!\n');
}

main().catch(console.error);
