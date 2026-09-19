/**
 * 연령 언급 수집 스크립트
 *
 * 네이버 블로그 API를 사용하여 제품별 연령 언급 데이터를 수집하고
 * Supabase에 저장합니다.
 *
 * 실행: npx tsx scripts/collect-age-mentions.ts [제품명]
 * 예시: npx tsx scripts/collect-age-mentions.ts "레고 듀플로"
 */

import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import * as path from 'path';

// Load environment variables
dotenv.config({ path: path.resolve(__dirname, '../.env.local') });

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPABASE_KEY =
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const NAVER_CLIENT_ID = process.env.NAVER_CLIENT_ID!;
const NAVER_CLIENT_SECRET = process.env.NAVER_CLIENT_SECRET!;

// 환경변수 확인
function checkEnvironment() {
  const missing: string[] = [];

  if (!SUPABASE_URL) missing.push('NEXT_PUBLIC_SUPABASE_URL');
  if (!SUPABASE_KEY) missing.push('SUPABASE_SERVICE_ROLE_KEY or NEXT_PUBLIC_SUPABASE_ANON_KEY');
  if (!NAVER_CLIENT_ID) missing.push('NAVER_CLIENT_ID');
  if (!NAVER_CLIENT_SECRET) missing.push('NAVER_CLIENT_SECRET');

  if (missing.length > 0) {
    console.error('필수 환경변수가 설정되지 않았습니다:');
    missing.forEach((key) => console.error(`   - ${key}`));
    process.exit(1);
  }

  console.log('Using:', process.env.SUPABASE_SERVICE_ROLE_KEY ? 'Service Role Key' : 'Anon Key');
}

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

// ============================================
// 블로그 검색 API
// ============================================

interface BlogItem {
  title: string;
  link: string;
  description: string;
  bloggername: string;
  postdate: string;
}

interface BlogSearchResponse {
  total: number;
  display: number;
  items: BlogItem[];
}

async function searchBlogs(query: string, display = 50): Promise<BlogSearchResponse | null> {
  const url = new URL('https://openapi.naver.com/v1/search/blog.json');
  url.searchParams.set('query', query);
  url.searchParams.set('display', String(display));
  url.searchParams.set('sort', 'sim');

  try {
    const response = await fetch(url.toString(), {
      headers: {
        'X-Naver-Client-Id': NAVER_CLIENT_ID,
        'X-Naver-Client-Secret': NAVER_CLIENT_SECRET,
      },
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    return response.json();
  } catch (error) {
    console.error('Blog search failed:', error);
    return null;
  }
}

// ============================================
// 연령 추출
// ============================================

interface AgeMatch {
  ageMonths: number;
  expression: string;
  context: string;
  confidence: number;
}

const KOREAN_NUMBERS: Record<string, number> = {
  한: 1, 두: 2, 세: 3, 네: 4, 다섯: 5,
  여섯: 6, 일곱: 7, 여덟: 8, 아홉: 9, 열: 10,
  열한: 11, 열두: 12,
};

const IDIOMATIC_AGES: Record<string, number> = {
  신생아: 0, 백일: 3, 돌: 12, 첫돌: 12,
  두돌: 24, 세돌: 36, 네돌: 48, 다섯돌: 60,
};

function extractAges(text: string): AgeMatch[] {
  const matches: AgeMatch[] = [];

  // 1. 개월 단위: "36개월"
  const monthPattern = /(\d{1,3})\s*개월/g;
  let match;
  while ((match = monthPattern.exec(text)) !== null) {
    const ageMonths = parseInt(match[1], 10);
    if (ageMonths >= 0 && ageMonths <= 144) {
      matches.push({
        ageMonths,
        expression: match[0],
        context: extractContext(text, match.index, match[0].length),
        confidence: 0.95,
      });
    }
  }

  // 2. 세/살 단위: "3세", "5살", "만 3세"
  const ageYearPattern = /(만\s*)?(\d{1,2})\s*(세|살)/g;
  while ((match = ageYearPattern.exec(text)) !== null) {
    const years = parseInt(match[2], 10);
    const ageMonths = years * 12;
    if (ageMonths >= 0 && ageMonths <= 144) {
      matches.push({
        ageMonths,
        expression: match[0],
        context: extractContext(text, match.index, match[0].length),
        confidence: match[1] ? 0.9 : 0.85,
      });
    }
  }

  // 3. 한글 숫자 + 살: "다섯 살"
  const koreanAgePattern = /(한|두|세|네|다섯|여섯|일곱|여덟|아홉|열|열한|열두)\s*살/g;
  while ((match = koreanAgePattern.exec(text)) !== null) {
    const years = KOREAN_NUMBERS[match[1]];
    if (years) {
      matches.push({
        ageMonths: years * 12,
        expression: match[0],
        context: extractContext(text, match.index, match[0].length),
        confidence: 0.85,
      });
    }
  }

  // 4. 관용 표현: "돌", "두돌"
  for (const [expr, months] of Object.entries(IDIOMATIC_AGES)) {
    const pattern = new RegExp(expr, 'g');
    while ((match = pattern.exec(text)) !== null) {
      // "돌아가다" 같은 표현 제외
      if (expr === '돌') {
        const prevChar = text[match.index - 1] || ' ';
        if (/[가-힣]/.test(prevChar)) continue;
        if (text.substring(match.index, match.index + 3) === '돌아가') continue;
      }

      matches.push({
        ageMonths: months,
        expression: match[0],
        context: extractContext(text, match.index, match[0].length),
        confidence: 0.8,
      });
    }
  }

  return deduplicateMatches(matches);
}

function extractContext(text: string, index: number, matchLength: number): string {
  const radius = 25;
  const start = Math.max(0, index - radius);
  const end = Math.min(text.length, index + matchLength + radius);

  let context = text.substring(start, end);
  if (start > 0) context = '...' + context;
  if (end < text.length) context = context + '...';

  return context.replace(/\s+/g, ' ').trim();
}

function deduplicateMatches(matches: AgeMatch[]): AgeMatch[] {
  matches.sort((a, b) => matches.indexOf(a) - matches.indexOf(b));

  const result: AgeMatch[] = [];
  for (const match of matches) {
    const overlapping = result.find(
      (r) => Math.abs(r.context.indexOf(r.expression) - match.context.indexOf(match.expression)) < 10
    );
    if (!overlapping || match.confidence > overlapping.confidence) {
      if (overlapping) {
        const idx = result.indexOf(overlapping);
        result[idx] = match;
      } else {
        result.push(match);
      }
    }
  }

  return result;
}

// ============================================
// 감성 분석
// ============================================

const POSITIVE_KEYWORDS = [
  '좋아해요', '좋아합니다', '추천', '만족', '최고', '잘 놀아', '대만족', '강추',
];

const NEGATIVE_KEYWORDS = ['별로', '실망', '후회', '안 좋아', '비추', '아쉬워'];

const RECOMMENDATION_KEYWORDS = ['추천', '추천해요', '강추', '강력추천'];

function analyzeSentiment(text: string): number | null {
  let positive = 0;
  let negative = 0;

  for (const kw of POSITIVE_KEYWORDS) {
    if (text.includes(kw)) positive++;
  }
  for (const kw of NEGATIVE_KEYWORDS) {
    if (text.includes(kw)) negative++;
  }

  if (positive === 0 && negative === 0) return null;
  return (positive - negative) / (positive + negative);
}

function isRecommendation(text: string): boolean {
  return RECOMMENDATION_KEYWORDS.some((kw) => text.includes(kw));
}

function cleanHtml(text: string): string {
  return text.replace(/<[^>]*>/g, '').replace(/&[^;]+;/g, ' ');
}

function parseDate(dateStr: string): string | null {
  if (!dateStr || dateStr.length !== 8) return null;
  return `${dateStr.substring(0, 4)}-${dateStr.substring(4, 6)}-${dateStr.substring(6, 8)}`;
}

// ============================================
// 데이터 수집 및 저장
// ============================================

interface AgeMention {
  product_name: string;
  source_type: 'blog';
  source_url: string;
  source_title: string;
  source_date: string | null;
  mentioned_age_months: number;
  age_expression: string;
  mention_context: string;
  sentiment: number | null;
  is_recommendation: boolean;
}

async function collectAgeMentions(productName: string): Promise<AgeMention[]> {
  console.log(`\nSearching blogs for "${productName}"...`);

  const queries = [
    productName,
    `${productName} 개월`,
    `${productName} 아기`,
    `${productName} 아이 추천`,
  ];

  const allMentions: AgeMention[] = [];
  const seenUrls = new Set<string>();

  for (const query of queries) {
    console.log(`   Query: "${query}"`);
    const result = await searchBlogs(query, 30);

    if (!result?.items) {
      console.log(`   No results`);
      continue;
    }

    console.log(`   Found ${result.items.length} blogs`);

    for (const item of result.items) {
      // 중복 URL 제외
      if (seenUrls.has(item.link)) continue;
      seenUrls.add(item.link);

      const title = cleanHtml(item.title);
      const desc = cleanHtml(item.description);
      const fullText = `${title} ${desc}`;

      const ageMatches = extractAges(fullText);

      for (const match of ageMatches) {
        allMentions.push({
          product_name: productName,
          source_type: 'blog',
          source_url: item.link,
          source_title: title,
          source_date: parseDate(item.postdate),
          mentioned_age_months: match.ageMonths,
          age_expression: match.expression,
          mention_context: match.context,
          sentiment: analyzeSentiment(fullText),
          is_recommendation: isRecommendation(fullText),
        });
      }
    }

    // Rate limiting
    await new Promise((resolve) => setTimeout(resolve, 200));
  }

  return allMentions;
}

async function saveToDatabase(mentions: AgeMention[]): Promise<number> {
  if (mentions.length === 0) {
    console.log('No data to save.');
    return 0;
  }

  console.log(`\nSaving ${mentions.length} records...`);

  const { data, error } = await supabase
    .from('product_age_mentions')
    .insert(mentions)
    .select('id');

  if (error) {
    console.error('Save failed:', error.message);
    return 0;
  }

  return data?.length || 0;
}

function printSummary(mentions: AgeMention[]) {
  if (mentions.length === 0) {
    console.log('\nAnalysis: No age mentions found.');
    return;
  }

  const ages = mentions.map((m) => m.mentioned_age_months);
  const ageGroups: Record<number, number> = {};

  for (const age of ages) {
    const group = Math.floor(age / 6) * 6;
    ageGroups[group] = (ageGroups[group] || 0) + 1;
  }

  const sortedGroups = Object.entries(ageGroups)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  console.log('\nAnalysis Summary:');
  console.log(`   Total mentions: ${mentions.length}`);
  console.log(`   Age range: ${Math.min(...ages)}mo ~ ${Math.max(...ages)}mo`);
  console.log(`   Recommendation rate: ${((mentions.filter((m) => m.is_recommendation).length / mentions.length) * 100).toFixed(1)}%`);

  console.log('\n   Most mentioned age groups:');
  for (const [group, count] of sortedGroups) {
    const startMonths = parseInt(group, 10);
    const endMonths = startMonths + 6;
    const label =
      startMonths < 12
        ? `${startMonths}-${endMonths}mo`
        : `${Math.floor(startMonths / 12)}-${Math.floor(endMonths / 12)}yo`;
    console.log(`      ${label}: ${count} mentions`);
  }
}

// ============================================
// Main
// ============================================

async function main() {
  checkEnvironment();

  const productName = process.argv[2];

  if (!productName) {
    console.log('Usage: npx tsx scripts/collect-age-mentions.ts "product name"');
    console.log('Example: npx tsx scripts/collect-age-mentions.ts "레고 듀플로"');
    process.exit(1);
  }

  console.log('Starting age mention collection');
  console.log(`Target product: ${productName}`);

  const mentions = await collectAgeMentions(productName);

  printSummary(mentions);

  const savedCount = await saveToDatabase(mentions);
  console.log(`\nComplete: ${savedCount} records saved`);
}

main().catch((error) => {
  console.error('Error:', error);
  process.exit(1);
});
