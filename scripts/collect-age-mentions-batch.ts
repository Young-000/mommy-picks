/**
 * 인기 제품 연령 언급 대량 수집 스크립트
 *
 * DB의 제품들에 대해 자동으로 연령 언급 데이터를 수집합니다.
 *
 * 실행: npx tsx scripts/collect-age-mentions-batch.ts [limit]
 * 예시: npx tsx scripts/collect-age-mentions-batch.ts 20
 */

import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../.env.local') });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

const NAVER_CLIENT_ID = process.env.NAVER_CLIENT_ID!;
const NAVER_CLIENT_SECRET = process.env.NAVER_CLIENT_SECRET!;

// Rate limiting
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

interface BlogItem {
  title: string;
  link: string;
  description: string;
  postdate: string;
}

const KOREAN_NUMBERS: Record<string, number> = {
  한: 1, 두: 2, 세: 3, 네: 4, 다섯: 5,
  여섯: 6, 일곱: 7, 여덟: 8, 아홉: 9, 열: 10,
};

const IDIOMATIC_AGES: Record<string, number> = {
  신생아: 0, 백일: 3, 돌: 12, 첫돌: 12,
  두돌: 24, 세돌: 36, 네돌: 48,
};

const POSITIVE_KEYWORDS = ['좋아해요', '좋아합니다', '추천', '만족', '최고', '잘 놀아', '대만족', '강추'];
const NEGATIVE_KEYWORDS = ['별로', '실망', '후회', '안 좋아', '비추', '아쉬워'];
const RECOMMENDATION_KEYWORDS = ['추천', '추천해요', '강추', '강력추천'];

function cleanHtml(text: string): string {
  return text.replace(/<[^>]*>/g, '').replace(/&[^;]+;/g, ' ');
}

function extractAges(text: string): Array<{ age: number; expr: string; ctx: string }> {
  const results: Array<{ age: number; expr: string; ctx: string }> = [];
  const getContext = (idx: number, len: number) => {
    const start = Math.max(0, idx - 20);
    const end = Math.min(text.length, idx + len + 20);
    return text.substring(start, end).replace(/\s+/g, ' ');
  };

  // 개월 단위
  const monthPattern = /(\d{1,3})\s*개월/g;
  let match;
  while ((match = monthPattern.exec(text)) !== null) {
    const age = parseInt(match[1], 10);
    if (age <= 144) results.push({ age, expr: match[0], ctx: getContext(match.index, match[0].length) });
  }

  // 세/살 단위
  const yearPattern = /(만\s*)?(\d{1,2})\s*(세|살)/g;
  while ((match = yearPattern.exec(text)) !== null) {
    const years = parseInt(match[2], 10);
    if (years <= 12) results.push({ age: years * 12, expr: match[0], ctx: getContext(match.index, match[0].length) });
  }

  // 한글 숫자 + 살
  const koreanPattern = /(한|두|세|네|다섯|여섯|일곱|여덟|아홉|열)\s*살/g;
  while ((match = koreanPattern.exec(text)) !== null) {
    const years = KOREAN_NUMBERS[match[1]];
    if (years) results.push({ age: years * 12, expr: match[0], ctx: getContext(match.index, match[0].length) });
  }

  // 관용 표현
  for (const [expr, months] of Object.entries(IDIOMATIC_AGES)) {
    const pattern = new RegExp(expr, 'g');
    while ((match = pattern.exec(text)) !== null) {
      if (expr === '돌') {
        const prev = text[match.index - 1] || ' ';
        if (/[가-힣]/.test(prev)) continue;
        if (text.substring(match.index, match.index + 3) === '돌아가') continue;
      }
      results.push({ age: months, expr, ctx: getContext(match.index, expr.length) });
    }
  }

  return results;
}

function analyzeSentiment(text: string): number | null {
  let positive = 0, negative = 0;
  for (const kw of POSITIVE_KEYWORDS) if (text.includes(kw)) positive++;
  for (const kw of NEGATIVE_KEYWORDS) if (text.includes(kw)) negative++;
  if (positive === 0 && negative === 0) return null;
  return (positive - negative) / (positive + negative);
}

function isRecommendation(text: string): boolean {
  return RECOMMENDATION_KEYWORDS.some((kw) => text.includes(kw));
}

function parseDate(dateStr: string): string | null {
  if (!dateStr || dateStr.length !== 8) return null;
  return `${dateStr.substring(0, 4)}-${dateStr.substring(4, 6)}-${dateStr.substring(6, 8)}`;
}

async function searchBlogs(query: string): Promise<BlogItem[]> {
  const url = new URL('https://openapi.naver.com/v1/search/blog.json');
  url.searchParams.set('query', query);
  url.searchParams.set('display', '30');
  url.searchParams.set('sort', 'sim');

  try {
    const response = await fetch(url.toString(), {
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

async function collectForProduct(
  product: { id: string; name: string; brand: string },
  existingUrls: Set<string>
) {
  const searchQueries = [
    `${product.brand} ${product.name}`,
    `${product.name} 아기`,
    `${product.name} 개월`,
  ];

  const mentions: Array<{
    product_id: string;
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
  }> = [];

  const seenUrls = new Set<string>();

  for (const query of searchQueries) {
    const items = await searchBlogs(query);
    await delay(200);

    for (const item of items) {
      // 이미 DB에 존재하는 URL이거나 현재 배치에서 이미 처리한 URL은 스킵
      if (existingUrls.has(item.link) || seenUrls.has(item.link)) continue;
      seenUrls.add(item.link);

      const title = cleanHtml(item.title);
      const desc = cleanHtml(item.description);
      const fullText = `${title} ${desc}`;

      const ages = extractAges(fullText);
      for (const { age, expr, ctx } of ages) {
        mentions.push({
          product_id: product.id,
          product_name: product.name,
          source_type: 'blog',
          source_url: item.link,
          source_title: title,
          source_date: parseDate(item.postdate),
          mentioned_age_months: age,
          age_expression: expr,
          mention_context: ctx,
          sentiment: analyzeSentiment(fullText),
          is_recommendation: isRecommendation(fullText),
        });
      }
    }
  }

  return mentions;
}

async function main() {
  const limit = parseInt(process.argv[2] || '10', 10);
  const skipExisting = process.argv[3] !== '--force';

  console.log('=== Batch Age Mention Collection ===\n');
  console.log(`Target: ${limit} products`);
  console.log(`Skip existing: ${skipExisting}\n`);

  // 이미 수집된 제품 ID와 URL 조회
  const { data: existingData } = await supabase
    .from('product_age_mentions')
    .select('product_id, source_url')
    .not('product_id', 'is', null);

  const existingIds = new Set((existingData || []).map((p) => p.product_id));
  const existingUrls = new Set((existingData || []).map((p) => p.source_url));

  console.log(`Already collected: ${existingIds.size} products, ${existingUrls.size} URLs\n`);

  // 수집 대상 제품 조회 (장난감, 책 우선, 일관된 정렬)
  const { data: products, error } = await supabase
    .from('products')
    .select('id, name, brand, category')
    .in('category', ['toy', 'book', 'feeding'])
    .order('created_at', { ascending: true })
    .limit(limit + existingIds.size + 50);

  if (error) {
    console.error('Error fetching products:', error);
    return;
  }

  // 이미 수집된 제품 제외
  const targetProducts = (products || []).filter((p) => !existingIds.has(p.id)).slice(0, limit);

  console.log(`Products to collect: ${targetProducts.length}\n`);
  if (targetProducts.length === 0) {
    console.log('All products already collected! Use --force to recollect.');
    return;
  }

  let totalMentions = 0;

  for (let i = 0; i < targetProducts.length; i++) {
    const product = targetProducts[i];
    console.log(`[${i + 1}/${targetProducts.length}] ${product.brand} ${product.name}`);

    const mentions = await collectForProduct(product, existingUrls);

    if (mentions.length > 0) {
      // upsert로 중복 시 무시 (onConflict 설정)
      const { error: insertError, count } = await supabase
        .from('product_age_mentions')
        .upsert(mentions, {
          onConflict: 'source_url,mentioned_age_months',
          ignoreDuplicates: true,
        });

      if (insertError) {
        console.log(`   Error: ${insertError.message}`);
      } else {
        console.log(`   -> ${mentions.length} saved`);
        totalMentions += mentions.length;
        // 저장된 URL들을 existingUrls에 추가하여 다음 제품 수집 시 중복 방지
        for (const m of mentions) {
          existingUrls.add(m.source_url);
        }
      }
    } else {
      console.log(`   -> No age mentions found`);
    }

    await delay(500);
  }

  console.log(`\n=== Complete ===`);
  console.log(`Total: ${totalMentions} mentions collected`);
}

main().catch(console.error);
