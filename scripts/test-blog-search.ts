/**
 * 블로그 검색 API 테스트 스크립트
 *
 * 실행: npx tsx scripts/test-blog-search.ts "레고 듀플로"
 */

import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../.env.local') });

const NAVER_CLIENT_ID = process.env.NAVER_CLIENT_ID;
const NAVER_CLIENT_SECRET = process.env.NAVER_CLIENT_SECRET;

// 연령 추출 패턴
const KOREAN_NUMBERS: Record<string, number> = {
  한: 1, 두: 2, 세: 3, 네: 4, 다섯: 5,
  여섯: 6, 일곱: 7, 여덟: 8, 아홉: 9, 열: 10,
};

const IDIOMATIC_AGES: Record<string, number> = {
  신생아: 0, 백일: 3, 돌: 12, 첫돌: 12,
  두돌: 24, 세돌: 36, 네돌: 48,
};

function extractAges(text: string): Array<{ age: number; expr: string }> {
  const results: Array<{ age: number; expr: string }> = [];

  // 개월 단위
  const monthPattern = /(\d{1,3})\s*개월/g;
  let match;
  while ((match = monthPattern.exec(text)) !== null) {
    const age = parseInt(match[1], 10);
    if (age <= 144) results.push({ age, expr: match[0] });
  }

  // 세/살 단위
  const yearPattern = /(만\s*)?(\d{1,2})\s*(세|살)/g;
  while ((match = yearPattern.exec(text)) !== null) {
    const years = parseInt(match[2], 10);
    if (years <= 12) results.push({ age: years * 12, expr: match[0] });
  }

  // 관용 표현
  for (const [expr, months] of Object.entries(IDIOMATIC_AGES)) {
    if (text.includes(expr)) {
      results.push({ age: months, expr });
    }
  }

  return results;
}

function cleanHtml(text: string): string {
  return text.replace(/<[^>]*>/g, '').replace(/&[^;]+;/g, ' ');
}

async function main() {
  const query = process.argv[2] || '레고 듀플로';

  console.log('=== Blog Search API Test ===\n');

  if (!NAVER_CLIENT_ID || !NAVER_CLIENT_SECRET) {
    console.error('Environment variables not set:');
    console.error('  NAVER_CLIENT_ID:', NAVER_CLIENT_ID ? 'OK' : 'MISSING');
    console.error('  NAVER_CLIENT_SECRET:', NAVER_CLIENT_SECRET ? 'OK' : 'MISSING');
    process.exit(1);
  }

  console.log(`Query: "${query}"\n`);

  const url = new URL('https://openapi.naver.com/v1/search/blog.json');
  url.searchParams.set('query', query);
  url.searchParams.set('display', '10');
  url.searchParams.set('sort', 'sim');

  try {
    const response = await fetch(url.toString(), {
      headers: {
        'X-Naver-Client-Id': NAVER_CLIENT_ID,
        'X-Naver-Client-Secret': NAVER_CLIENT_SECRET,
      },
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status} - ${await response.text()}`);
    }

    const data = await response.json();

    console.log(`Total ${data.total} results, showing ${data.display}\n`);
    console.log('--- Blog List ---\n');

    let totalAgeMatches = 0;
    const ageStats: Record<number, number> = {};

    for (let i = 0; i < data.items.length; i++) {
      const item = data.items[i];
      const title = cleanHtml(item.title);
      const desc = cleanHtml(item.description);
      const fullText = `${title} ${desc}`;

      console.log(`[${i + 1}] ${title}`);
      console.log(`    ${item.bloggername} | ${item.postdate}`);

      const ages = extractAges(fullText);
      if (ages.length > 0) {
        console.log(`    Ages found: ${ages.map((a) => `${a.expr}(${a.age}mo)`).join(', ')}`);
        totalAgeMatches += ages.length;

        for (const { age } of ages) {
          const group = Math.floor(age / 6) * 6;
          ageStats[group] = (ageStats[group] || 0) + 1;
        }
      }
      console.log();
    }

    console.log('--- Age Statistics ---\n');
    console.log(`Total age mentions: ${totalAgeMatches}`);

    if (Object.keys(ageStats).length > 0) {
      console.log('\nAge group distribution:');
      const sorted = Object.entries(ageStats).sort((a, b) => b[1] - a[1]);
      for (const [group, count] of sorted) {
        const startMonths = parseInt(group, 10);
        const label =
          startMonths < 12
            ? `${startMonths}-${startMonths + 6}mo`
            : `${Math.floor(startMonths / 12)}-${Math.floor((startMonths + 6) / 12)}yo`;
        console.log(`  ${label}: ${count}`);
      }
    }

    console.log('\nAPI test successful!');
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

main();
