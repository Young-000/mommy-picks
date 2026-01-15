/**
 * 육아용품 트렌드 및 리뷰 수집 스크립트
 *
 * 네이버 블로그 검색 API를 활용하여 육아용품 관련
 * 트렌드, 리뷰, 추천 키워드를 수집합니다.
 *
 * 실행: npx tsx scripts/collect-trends.ts
 */

import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import * as path from 'path';

// Load environment variables
dotenv.config({ path: path.resolve(__dirname, '../.env.local') });

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const NAVER_CLIENT_ID = process.env.NAVER_CLIENT_ID!;
const NAVER_CLIENT_SECRET = process.env.NAVER_CLIENT_SECRET!;

// 환경변수 확인
if (!SUPABASE_URL || !SUPABASE_KEY) {
  console.error('❌ Supabase 환경변수가 설정되지 않았습니다.');
  process.exit(1);
}

if (!NAVER_CLIENT_ID || !NAVER_CLIENT_SECRET) {
  console.error('❌ 네이버 API 키가 설정되지 않았습니다.');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

// 트렌드 검색 키워드 (확장)
const TREND_KEYWORDS = [
  // 시기별 인기 제품
  '2024 육아용품 추천',
  '2025 아기용품 트렌드',
  '올해 유아용품 인기',

  // 맘카페 스타일 키워드
  '육아템 추천 맘',
  '아기용품 필수템',
  '출산준비물 리스트',
  '신생아 필수템',
  '육아템 후회없는',

  // 제품별 비교/추천
  '유모차 비교 후기',
  '기저귀 브랜드 비교',
  '젖병 추천 후기',
  '분유 추천 후기',
  '아기띠 추천 맘',

  // 개월수별 추천
  '돌아기 장난감 추천',
  '100일 선물 추천',
  '6개월 아기 용품',
  '12개월 아기 발달',
  '신생아 필수 육아템',

  // 카테고리별 인기
  '유아 그림책 추천',
  '아기 식기 추천',
  '아기 로션 추천',
  '아기 침대 추천',

  // 계절별 추천 (추가)
  '겨울 아기용품',
  '여름 아기 필수템',
  '환절기 아기 건강',
  '외출 아기 준비물',

  // 상황별 추천 (추가)
  '비행기 아기 준비물',
  '캠핑 아기 용품',
  '아기 여행 필수템',
  '어린이집 준비물',

  // 브랜드 후기 (추가)
  '스토케 후기',
  '부가부 후기',
  '싸이벡스 후기',
  '에르고베이비 후기',

  // 맘카페 인기 주제 (추가)
  '아기 변비 해결',
  '이유식 알러지',
  '아기 수면교육',
  '모유수유 팁',
];

interface NaverBlogItem {
  title: string;
  link: string;
  description: string;
  bloggername: string;
  bloggerlink: string;
  postdate: string;
}

interface NaverSearchResponse {
  total: number;
  start: number;
  display: number;
  items: NaverBlogItem[];
}

interface TrendData {
  keyword: string;
  title: string;
  description: string;
  source_url: string;
  source_type: string;
  author: string;
  published_at: string;
  collected_at: string;
}

// HTML 태그 제거
function cleanText(text: string): string {
  return text
    .replace(/<[^>]*>/g, '')
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .trim();
}

// 네이버 블로그 검색
async function searchNaverBlog(query: string, display: number = 20): Promise<NaverBlogItem[]> {
  const encodedQuery = encodeURIComponent(query);
  const url = `https://openapi.naver.com/v1/search/blog.json?query=${encodedQuery}&display=${display}&sort=date`;

  try {
    const response = await fetch(url, {
      headers: {
        'X-Naver-Client-Id': NAVER_CLIENT_ID,
        'X-Naver-Client-Secret': NAVER_CLIENT_SECRET,
      },
    });

    if (!response.ok) {
      console.error(`   ❌ API 오류 (${response.status})`);
      return [];
    }

    const data: NaverSearchResponse = await response.json();
    return data.items || [];
  } catch (error) {
    console.error(`   ❌ 검색 실패:`, error);
    return [];
  }
}

// 네이버 카페 검색 (추가)
async function searchNaverCafe(query: string, display: number = 10): Promise<NaverBlogItem[]> {
  const encodedQuery = encodeURIComponent(query);
  const url = `https://openapi.naver.com/v1/search/cafearticle.json?query=${encodedQuery}&display=${display}&sort=date`;

  try {
    const response = await fetch(url, {
      headers: {
        'X-Naver-Client-Id': NAVER_CLIENT_ID,
        'X-Naver-Client-Secret': NAVER_CLIENT_SECRET,
      },
    });

    if (!response.ok) {
      return [];
    }

    const data: NaverSearchResponse = await response.json();
    return data.items || [];
  } catch {
    return [];
  }
}

// 트렌드 데이터 변환
function transformTrend(item: NaverBlogItem, keyword: string, sourceType: string): TrendData {
  // 날짜 형식 변환 (YYYYMMDD -> YYYY-MM-DD)
  const postdate = item.postdate;
  const formattedDate = postdate
    ? `${postdate.slice(0, 4)}-${postdate.slice(4, 6)}-${postdate.slice(6, 8)}`
    : new Date().toISOString().split('T')[0];

  return {
    keyword,
    title: cleanText(item.title).substring(0, 200),
    description: cleanText(item.description).substring(0, 500),
    source_url: item.link,
    source_type: sourceType,
    author: item.bloggername || 'Unknown',
    published_at: formattedDate,
    collected_at: new Date().toISOString(),
  };
}

// 트렌드 테이블 생성 확인/생성
async function ensureTrendsTable() {
  // 먼저 테이블 존재 여부 확인
  const { error: checkError } = await supabase
    .from('product_trends')
    .select('id')
    .limit(1);

  if (checkError && checkError.code === '42P01') {
    // 테이블이 없으면 생성
    console.log('📝 product_trends 테이블 생성 중...');

    const { error: createError } = await supabase.rpc('exec_sql', {
      sql: `
        CREATE TABLE IF NOT EXISTS product_trends (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          keyword TEXT NOT NULL,
          title TEXT NOT NULL,
          description TEXT,
          source_url TEXT,
          source_type TEXT DEFAULT 'blog',
          author TEXT,
          published_at DATE,
          collected_at TIMESTAMPTZ DEFAULT NOW(),
          created_at TIMESTAMPTZ DEFAULT NOW()
        );

        CREATE INDEX IF NOT EXISTS idx_trends_keyword ON product_trends(keyword);
        CREATE INDEX IF NOT EXISTS idx_trends_published ON product_trends(published_at DESC);

        ALTER TABLE product_trends ENABLE ROW LEVEL SECURITY;

        CREATE POLICY IF NOT EXISTS "Anyone can view trends" ON product_trends
          FOR SELECT USING (true);
      `
    });

    if (createError) {
      console.log('   ⚠️ 테이블 생성 RPC 실패, 마이그레이션으로 진행합니다.');
      return false;
    }
    console.log('   ✓ 테이블 생성 완료');
  }

  return true;
}

// 제품 키워드 추출 (트렌드에서 언급된 제품)
function extractProductMentions(text: string): string[] {
  const patterns = [
    // 브랜드명 패턴
    /(?:뽀로로|콩순이|레고|피셔프라이스|하기스|팸퍼스|보솜이|스토케|부가부|싸이벡스|조이|범보)/g,
    // 제품 유형 패턴
    /(?:유모차|기저귀|젖병|분유|아기띠|힙시트|하이체어|바운서|카시트)/g,
  ];

  const mentions: string[] = [];
  for (const pattern of patterns) {
    const matches = text.match(pattern);
    if (matches) {
      mentions.push(...matches);
    }
  }
  return [...new Set(mentions)];
}

// 메인 실행 함수
async function main() {
  console.log('\n📰 Mommy Picks - 트렌드 데이터 수집 시작\n');
  console.log('━'.repeat(50));

  const allTrends: TrendData[] = [];
  const productMentions: Record<string, number> = {};

  // 블로그 트렌드 수집
  console.log('\n📝 블로그 트렌드 수집...\n');

  for (const keyword of TREND_KEYWORDS) {
    console.log(`   🔍 "${keyword}" 검색...`);

    // 블로그 검색
    const blogItems = await searchNaverBlog(keyword, 15);
    if (blogItems.length > 0) {
      const trends = blogItems.map(item => transformTrend(item, keyword, 'blog'));
      allTrends.push(...trends);
      console.log(`   ✓ 블로그 ${blogItems.length}건`);

      // 제품 언급 추출
      for (const item of blogItems) {
        const text = `${item.title} ${item.description}`;
        const mentions = extractProductMentions(text);
        for (const mention of mentions) {
          productMentions[mention] = (productMentions[mention] || 0) + 1;
        }
      }
    }

    // 카페 검색
    const cafeItems = await searchNaverCafe(keyword, 10);
    if (cafeItems.length > 0) {
      const trends = cafeItems.map(item => transformTrend(item, keyword, 'cafe'));
      allTrends.push(...trends);
      console.log(`   ✓ 카페 ${cafeItems.length}건`);
    }

    // API 호출 간격
    await new Promise(r => setTimeout(r, 300));
  }

  console.log('\n' + '━'.repeat(50));
  console.log(`📊 총 ${allTrends.length}건의 트렌드 데이터 수집`);

  // DB 저장 시도
  console.log('\n💾 데이터 저장 중...');

  // product_trends 테이블이 없으면 생성하는 마이그레이션 필요
  const tableReady = await ensureTrendsTable();

  if (tableReady) {
    // 중복 제거 (URL 기준)
    const seen = new Set<string>();
    const uniqueTrends = allTrends.filter(t => {
      if (seen.has(t.source_url)) return false;
      seen.add(t.source_url);
      return true;
    });

    console.log(`   고유 트렌드: ${uniqueTrends.length}건`);

    // 배치 저장
    const batchSize = 50;
    let saved = 0;

    for (let i = 0; i < uniqueTrends.length; i += batchSize) {
      const batch = uniqueTrends.slice(i, i + batchSize);

      const { error } = await supabase
        .from('product_trends')
        .upsert(batch, {
          onConflict: 'source_url',
          ignoreDuplicates: true
        });

      if (!error) {
        saved += batch.length;
        console.log(`   ✓ ${saved}/${uniqueTrends.length} 저장`);
      }
    }

    console.log(`\n✅ ${saved}건 트렌드 저장 완료`);
  } else {
    console.log('   ⚠️ DB 저장 스킵 (테이블 없음, 마이그레이션 필요)');
    console.log('   트렌드 데이터는 로컬에 저장합니다...');

    // 로컬 파일로 저장
    const fs = await import('fs');
    fs.writeFileSync(
      path.resolve(__dirname, '../data/trends.json'),
      JSON.stringify(allTrends, null, 2),
      'utf-8'
    );
    console.log('   ✓ data/trends.json 저장 완료');
  }

  // 인기 제품 언급 통계
  console.log('\n📈 인기 제품 언급 TOP 10:');
  const sortedMentions = Object.entries(productMentions)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10);

  for (const [product, count] of sortedMentions) {
    console.log(`   ${product.padEnd(15)} ${count}회`);
  }

  console.log('\n🎉 트렌드 수집 완료!\n');
}

// 실행
main().catch(err => {
  console.error('스크립트 실행 오류:', err);
  process.exit(1);
});
