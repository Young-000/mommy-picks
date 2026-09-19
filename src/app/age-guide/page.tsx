import Link from 'next/link';
import type { Metadata } from 'next';
import { Header } from '@/presentation/components/Header';
import { Card, CardContent } from '@/presentation/components/Card';
import { createServerSupabaseClient } from '@/data/datasources/supabase/server';

export const metadata: Metadata = {
  title: '연령별 육아용품 가이드 | Mommy Picks',
  description: '아이 연령에 맞는 장난감과 책을 찾아보세요. 실제 사용 후기 기반 연령별 추천.',
  keywords: ['연령별 장난감', '돌 선물', '두돌 장난감', '아기 책 추천', '유아 교구'],
};

const AGE_GROUPS = [
  { id: '0-6', label: '0-6개월', emoji: '👶', description: '감각 발달 시기' },
  { id: '6-12', label: '6-12개월', emoji: '🍼', description: '탐색과 인지 발달' },
  { id: '12-24', label: '12-24개월', emoji: '🎂', description: '첫돌~두돌, 대근육 발달' },
  { id: '24-36', label: '24-36개월', emoji: '🧩', description: '상상력과 언어 폭발기' },
  { id: '36-48', label: '36-48개월', emoji: '🎨', description: '사회성 발달 시작' },
  { id: '48-60', label: '48-60개월', emoji: '📚', description: '학습 준비기' },
  { id: '60+', label: '5세 이상', emoji: '🎮', description: '논리적 사고 발달' },
];

interface AgeStats {
  ageGroup: string;
  totalMentions: number;
  topProducts: Array<{
    productId: string;
    productName: string;
    mentionCount: number;
    avgSentiment: number;
    recommendationRate: number;
  }>;
}

async function getAgeStats(): Promise<Record<string, AgeStats>> {
  const supabase = await createServerSupabaseClient();

  const { data: mentions } = await supabase
    .from('product_age_mentions')
    .select('product_id, product_name, mentioned_age_months, sentiment, is_recommendation')
    .not('product_id', 'is', null);

  if (!mentions) return {};

  // 연령대별 집계
  const stats: Record<string, {
    products: Record<string, {
      productId: string;
      productName: string;
      count: number;
      sentiments: number[];
      recommendations: number;
    }>;
    total: number;
  }> = {};

  for (const m of mentions) {
    const months = m.mentioned_age_months;
    let groupId: string;

    if (months < 6) groupId = '0-6';
    else if (months < 12) groupId = '6-12';
    else if (months < 24) groupId = '12-24';
    else if (months < 36) groupId = '24-36';
    else if (months < 48) groupId = '36-48';
    else if (months < 60) groupId = '48-60';
    else groupId = '60+';

    if (!stats[groupId]) {
      stats[groupId] = { products: {}, total: 0 };
    }

    stats[groupId].total++;

    const key = m.product_id;
    if (!stats[groupId].products[key]) {
      stats[groupId].products[key] = {
        productId: m.product_id,
        productName: m.product_name,
        count: 0,
        sentiments: [],
        recommendations: 0,
      };
    }

    stats[groupId].products[key].count++;
    if (m.sentiment !== null) {
      stats[groupId].products[key].sentiments.push(m.sentiment);
    }
    if (m.is_recommendation) {
      stats[groupId].products[key].recommendations++;
    }
  }

  // 결과 변환
  const result: Record<string, AgeStats> = {};

  for (const [groupId, data] of Object.entries(stats)) {
    const topProducts = Object.values(data.products)
      .sort((a, b) => b.count - a.count)
      .slice(0, 5)
      .map((p) => ({
        productId: p.productId,
        productName: p.productName,
        mentionCount: p.count,
        avgSentiment: p.sentiments.length > 0
          ? p.sentiments.reduce((a, b) => a + b, 0) / p.sentiments.length
          : 0,
        recommendationRate: p.count > 0 ? (p.recommendations / p.count) * 100 : 0,
      }));

    result[groupId] = {
      ageGroup: groupId,
      totalMentions: data.total,
      topProducts,
    };
  }

  return result;
}

export default async function AgeGuidePage() {
  const ageStats = await getAgeStats();

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      <Header />

      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* 히어로 섹션 */}
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            연령별 육아용품 가이드
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            실제 사용 후기를 분석하여 연령별로 가장 많이 추천받는 제품을 알려드립니다.
            <br />
            <span className="text-rose-600 font-medium">제조사 권장 연령</span>과{' '}
            <span className="text-blue-600 font-medium">실제 사용 연령</span>의 차이를 확인하세요.
          </p>
        </div>

        {/* 연령대별 카드 */}
        <div className="grid md:grid-cols-2 gap-6">
          {AGE_GROUPS.map((group) => {
            const stats = ageStats[group.id];
            const hasData = stats && stats.totalMentions > 0;

            return (
              <Card key={group.id} hoverable>
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="text-4xl">{group.emoji}</div>
                    <div className="flex-1">
                      <h2 className="text-xl font-bold text-gray-900 mb-1">
                        {group.label}
                      </h2>
                      <p className="text-sm text-gray-500 mb-3">{group.description}</p>

                      {hasData ? (
                        <>
                          <div className="flex items-center gap-2 mb-3">
                            <span className="text-2xl font-bold text-rose-600">
                              {stats.totalMentions}
                            </span>
                            <span className="text-sm text-gray-500">개 언급 분석</span>
                          </div>

                          {/* 인기 제품 미리보기 */}
                          <div className="space-y-2">
                            {stats.topProducts.slice(0, 3).map((product, idx) => (
                              <Link
                                key={product.productId}
                                href={`/products/${product.productId}`}
                                className="flex items-center justify-between text-sm hover:bg-gray-50 rounded p-2 -mx-2 transition-colors"
                              >
                                <div className="flex items-center gap-2 flex-1 min-w-0">
                                  <span className="text-rose-600 font-medium">{idx + 1}</span>
                                  <span className="text-gray-700 truncate">
                                    {product.productName.substring(0, 18)}
                                  </span>
                                </div>
                                <div className="flex items-center gap-2 ml-2">
                                  {product.avgSentiment > 0.3 && (
                                    <span className="text-green-500 text-xs">👍</span>
                                  )}
                                  <span className="text-gray-400 text-xs">
                                    {product.mentionCount}회
                                  </span>
                                </div>
                              </Link>
                            ))}
                          </div>

                          <Link
                            href={`/age-guide/${group.id}`}
                            className="inline-flex items-center text-sm text-rose-600 hover:text-rose-700 mt-3 font-medium"
                          >
                            더 보기 →
                          </Link>
                        </>
                      ) : (
                        <p className="text-sm text-gray-400">데이터 수집 중...</p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* 데이터 출처 안내 */}
        <div className="mt-12 text-center">
          <p className="text-sm text-gray-400">
            * 블로그, 카페 등 커뮤니티 언급을 AI로 분석한 결과입니다.
            <br />
            실제 제조사 권장 연령과 다를 수 있습니다.
          </p>
        </div>
      </main>
    </div>
  );
}
