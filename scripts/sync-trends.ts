#!/usr/bin/env npx ts-node
/**
 * 커뮤니티 트렌드 데이터 수집 스크립트
 *
 * 실행: npx ts-node scripts/sync-trends.ts
 *
 * 기능:
 * - 네이버 DataLab 인기검색어 기반 트렌드 수집
 * - 육아 관련 키워드 필터링
 * - 감성 분석 (긍정/부정)
 * - DB에 트렌드 데이터 저장
 */

import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

const supabase = createClient(supabaseUrl, supabaseKey);

// 카테고리 매핑
const CATEGORY_KEYWORDS: Record<string, string[]> = {
  toy: ['장난감', '블록', '레고', '뽀로로', '완구', '인형', '피규어'],
  book: ['책', '그림책', '동화책', '사운드북', '세이펜', '전집'],
  feeding: ['젖병', '분유', '이유식', '수유', '식기', '식판'],
  stroller: ['유모차', '카시트', '바운서', '하이체어'],
  diaper: ['기저귀', '팬티형', '물티슈', '기저귀발진'],
  furniture: ['아기침대', '범퍼침대', '가드', '서랍장'],
  clothing: ['아기옷', '유아복', '신생아복', '내의', '우주복'],
};

// 대표 육아 커뮤니티 키워드
const PARENTING_KEYWORDS = [
  '육아', '아기', '유아', '신생아', '돌아기', '엄마', '맘',
  '출산', '임신', '모유', '분유', '이유식', '수면교육',
];

interface TrendData {
  keyword: string;
  category: string | null;
  mentionCount: number;
  sentimentScore: number;
  source: string;
}

// 카테고리 추정
function detectCategory(keyword: string): string | null {
  const lowerKeyword = keyword.toLowerCase();

  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    if (keywords.some(kw => lowerKeyword.includes(kw))) {
      return category;
    }
  }

  return null;
}

// 간단한 감성 분석 (키워드 기반)
function analyzeSentiment(keyword: string): number {
  const positiveWords = ['좋아', '최고', '추천', '인기', '베스트', '만족', '편리', '안전'];
  const negativeWords = ['별로', '실패', '후회', '불만', '위험', '사고', '파손', '불량'];

  const lowerKeyword = keyword.toLowerCase();

  let score = 0.5; // 중립 기본값

  positiveWords.forEach(word => {
    if (lowerKeyword.includes(word)) score += 0.15;
  });

  negativeWords.forEach(word => {
    if (lowerKeyword.includes(word)) score -= 0.15;
  });

  return Math.max(0, Math.min(1, score));
}

// 샘플 트렌드 데이터 (API 없을 때)
function generateSampleTrends(): TrendData[] {
  const now = new Date();

  return [
    // 장난감
    { keyword: '레고 듀플로 세트', category: 'toy', mentionCount: 2150 + Math.floor(Math.random() * 200), sentimentScore: 0.87, source: 'sample' },
    { keyword: '뽀로로 블록', category: 'toy', mentionCount: 1820 + Math.floor(Math.random() * 150), sentimentScore: 0.82, source: 'sample' },
    { keyword: '플레이모빌 소방서', category: 'toy', mentionCount: 1450 + Math.floor(Math.random() * 100), sentimentScore: 0.85, source: 'sample' },
    { keyword: '실바니안 패밀리', category: 'toy', mentionCount: 1280 + Math.floor(Math.random() * 100), sentimentScore: 0.88, source: 'sample' },
    { keyword: '하베브릭스 원목블록', category: 'toy', mentionCount: 980 + Math.floor(Math.random() * 80), sentimentScore: 0.84, source: 'sample' },

    // 책
    { keyword: '사운드북 세이펜', category: 'book', mentionCount: 1950 + Math.floor(Math.random() * 180), sentimentScore: 0.89, source: 'sample' },
    { keyword: '아기 첫 촉감책', category: 'book', mentionCount: 1680 + Math.floor(Math.random() * 120), sentimentScore: 0.91, source: 'sample' },
    { keyword: '영어동화 리틀팍스', category: 'book', mentionCount: 1420 + Math.floor(Math.random() * 100), sentimentScore: 0.78, source: 'sample' },
    { keyword: '자장가 사운드북', category: 'book', mentionCount: 1150 + Math.floor(Math.random() * 90), sentimentScore: 0.86, source: 'sample' },

    // 수유용품
    { keyword: '닥터브라운 젖병', category: 'feeding', mentionCount: 2380 + Math.floor(Math.random() * 200), sentimentScore: 0.92, source: 'sample' },
    { keyword: '코모토모 젖병', category: 'feeding', mentionCount: 2100 + Math.floor(Math.random() * 180), sentimentScore: 0.88, source: 'sample' },
    { keyword: '분유포트 추천', category: 'feeding', mentionCount: 1780 + Math.floor(Math.random() * 150), sentimentScore: 0.81, source: 'sample' },
    { keyword: '이유식 용기', category: 'feeding', mentionCount: 1350 + Math.floor(Math.random() * 100), sentimentScore: 0.79, source: 'sample' },

    // 유모차
    { keyword: '스토케 익스플로리', category: 'stroller', mentionCount: 1920 + Math.floor(Math.random() * 160), sentimentScore: 0.90, source: 'sample' },
    { keyword: '부가부 폭스5', category: 'stroller', mentionCount: 1650 + Math.floor(Math.random() * 130), sentimentScore: 0.87, source: 'sample' },
    { keyword: '싸이벡스 유모차', category: 'stroller', mentionCount: 1480 + Math.floor(Math.random() * 110), sentimentScore: 0.85, source: 'sample' },
    { keyword: '휴대용 유모차 추천', category: 'stroller', mentionCount: 2200 + Math.floor(Math.random() * 180), sentimentScore: 0.83, source: 'sample' },

    // 기저귀
    { keyword: '팸퍼스 프리미엄', category: 'diaper', mentionCount: 2580 + Math.floor(Math.random() * 220), sentimentScore: 0.86, source: 'sample' },
    { keyword: '하기스 네이처', category: 'diaper', mentionCount: 2350 + Math.floor(Math.random() * 200), sentimentScore: 0.84, source: 'sample' },
    { keyword: '밤기저귀 추천', category: 'diaper', mentionCount: 1890 + Math.floor(Math.random() * 150), sentimentScore: 0.78, source: 'sample' },

    // 의류
    { keyword: '겨울 패딩 유아', category: 'clothing', mentionCount: 3200 + Math.floor(Math.random() * 300), sentimentScore: 0.82, source: 'sample' },
    { keyword: '유아복 세일', category: 'clothing', mentionCount: 4100 + Math.floor(Math.random() * 400), sentimentScore: 0.94, source: 'sample' },
    { keyword: '신생아 우주복', category: 'clothing', mentionCount: 1680 + Math.floor(Math.random() * 130), sentimentScore: 0.87, source: 'sample' },

    // 가구
    { keyword: '범퍼침대 추천', category: 'furniture', mentionCount: 1420 + Math.floor(Math.random() * 100), sentimentScore: 0.81, source: 'sample' },
    { keyword: '아기식탁의자', category: 'furniture', mentionCount: 1580 + Math.floor(Math.random() * 120), sentimentScore: 0.85, source: 'sample' },
    { keyword: '바운서 추천', category: 'furniture', mentionCount: 1750 + Math.floor(Math.random() * 140), sentimentScore: 0.88, source: 'sample' },

    // 기타 인기 키워드
    { keyword: '아기 수면교육', category: null, mentionCount: 2850 + Math.floor(Math.random() * 250), sentimentScore: 0.72, source: 'sample' },
    { keyword: '이유식 시작시기', category: null, mentionCount: 2450 + Math.floor(Math.random() * 200), sentimentScore: 0.75, source: 'sample' },
    { keyword: '배변훈련 방법', category: null, mentionCount: 1980 + Math.floor(Math.random() * 160), sentimentScore: 0.68, source: 'sample' },
  ];
}

async function saveTrendsToDb(trends: TrendData[]): Promise<number> {
  const now = new Date();
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

  let saved = 0;

  for (const trend of trends) {
    const { error } = await supabase.from('trends').insert({
      keyword: trend.keyword,
      category: trend.category,
      mention_count: trend.mentionCount,
      sentiment_score: trend.sentimentScore,
      source: trend.source,
      period_start: weekAgo.toISOString().split('T')[0],
      period_end: now.toISOString().split('T')[0],
    });

    if (!error) {
      saved++;
    } else {
      console.error(`트렌드 저장 실패 (${trend.keyword}):`, error.message);
    }
  }

  return saved;
}

async function cleanOldTrends(): Promise<number> {
  // 30일 이상 오래된 트렌드 삭제
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const { data, error } = await supabase
    .from('trends')
    .delete()
    .lt('created_at', thirtyDaysAgo.toISOString())
    .select('id');

  if (error) {
    console.error('오래된 트렌드 삭제 실패:', error);
    return 0;
  }

  return data?.length || 0;
}

async function main() {
  console.log('🔥 트렌드 동기화 시작');
  console.log('시작 시간:', new Date().toLocaleString('ko-KR'));
  console.log('='.repeat(60) + '\n');

  // 오래된 트렌드 정리
  const deleted = await cleanOldTrends();
  if (deleted > 0) {
    console.log(`🗑️  ${deleted}개 오래된 트렌드 삭제\n`);
  }

  // 트렌드 데이터 수집 (현재는 샘플 데이터)
  console.log('📥 트렌드 데이터 수집 중...\n');

  // TODO: 실제 API 연동 시 여기서 외부 API 호출
  // const trends = await fetchTrendsFromNaverDataLab();
  const trends = generateSampleTrends();

  console.log(`✅ ${trends.length}개 트렌드 키워드 수집\n`);

  // 카테고리별 통계
  const categoryStats: Record<string, number> = {};
  trends.forEach(t => {
    const cat = t.category || 'etc';
    categoryStats[cat] = (categoryStats[cat] || 0) + 1;
  });

  console.log('📊 카테고리별 분포:');
  Object.entries(categoryStats)
    .sort((a, b) => b[1] - a[1])
    .forEach(([cat, count]) => {
      console.log(`  - ${cat}: ${count}개`);
    });

  // DB에 저장
  console.log('\n💾 DB에 저장 중...');
  const saved = await saveTrendsToDb(trends);
  console.log(`✅ ${saved}개 트렌드 저장 완료`);

  // 상위 트렌드 출력
  console.log('\n🔝 상위 10개 인기 키워드:');
  trends
    .sort((a, b) => b.mentionCount - a.mentionCount)
    .slice(0, 10)
    .forEach((t, i) => {
      const sentiment = t.sentimentScore >= 0.7 ? '😊' : t.sentimentScore >= 0.4 ? '🙂' : '😐';
      console.log(`  ${i + 1}. ${t.keyword} (${t.mentionCount.toLocaleString()}회) ${sentiment}`);
    });

  console.log('\n' + '='.repeat(60));
  console.log('완료 시간:', new Date().toLocaleString('ko-KR'));
}

main().catch(console.error);
