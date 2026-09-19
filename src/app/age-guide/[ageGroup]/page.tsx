import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Header } from '@/presentation/components/Header';
import { Card, CardContent } from '@/presentation/components/Card';
import { createServerSupabaseClient } from '@/data/datasources/supabase/server';

const AGE_GROUP_INFO: Record<string, { label: string; emoji: string; description: string; range: [number, number] }> = {
  '0-6': { label: '0-6개월', emoji: '👶', description: '감각 발달 시기', range: [0, 6] },
  '6-12': { label: '6-12개월', emoji: '🍼', description: '탐색과 인지 발달', range: [6, 12] },
  '12-24': { label: '12-24개월', emoji: '🎂', description: '첫돌~두돌, 대근육 발달', range: [12, 24] },
  '24-36': { label: '24-36개월', emoji: '🧩', description: '상상력과 언어 폭발기', range: [24, 36] },
  '36-48': { label: '36-48개월', emoji: '🎨', description: '사회성 발달 시작', range: [36, 48] },
  '48-60': { label: '48-60개월', emoji: '📚', description: '학습 준비기', range: [48, 60] },
  '60+': { label: '5세 이상', emoji: '🎮', description: '논리적 사고 발달', range: [60, 144] },
};

interface ProductWithMentions {
  productId: string;
  productName: string;
  brand: string | null;
  category: string | null;
  mentionCount: number;
  avgSentiment: number | null;
  recommendationRate: number;
  recentMentions: Array<{
    context: string;
    ageExpression: string;
    sourceDate: string | null;
  }>;
}

type Params = Promise<{ ageGroup: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { ageGroup } = await params;
  const info = AGE_GROUP_INFO[ageGroup];

  if (!info) {
    return { title: '연령대를 찾을 수 없습니다' };
  }

  return {
    title: `${info.label} 추천 육아용품 | Mommy Picks`,
    description: `${info.label} 아이를 위한 장난감과 책 추천. ${info.description}에 맞는 실제 사용 후기 기반 제품.`,
    keywords: [`${info.label} 장난감`, `${info.label} 선물`, `${info.label} 책`, '육아용품 추천'],
  };
}

async function getProductsForAgeGroup(ageGroup: string): Promise<ProductWithMentions[]> {
  const info = AGE_GROUP_INFO[ageGroup];
  if (!info) return [];

  const supabase = await createServerSupabaseClient();

  const { data: mentions } = await supabase
    .from('product_age_mentions')
    .select('product_id, product_name, mentioned_age_months, sentiment, is_recommendation, mention_context, age_expression, source_date')
    .gte('mentioned_age_months', info.range[0])
    .lt('mentioned_age_months', info.range[1])
    .not('product_id', 'is', null);

  if (!mentions || mentions.length === 0) return [];

  // 제품 정보 조회
  const productIds = [...new Set(mentions.map((m) => m.product_id))];
  const { data: products } = await supabase
    .from('products')
    .select('id, name, brand, category')
    .in('id', productIds);

  const productMap = new Map(products?.map((p) => [p.id, p]) || []);

  // 제품별 집계
  const productStats: Record<string, {
    productId: string;
    productName: string;
    brand: string | null;
    category: string | null;
    count: number;
    sentiments: number[];
    recommendations: number;
    mentions: Array<{ context: string; ageExpression: string; sourceDate: string | null }>;
  }> = {};

  for (const m of mentions) {
    const key = m.product_id;
    if (!productStats[key]) {
      const product = productMap.get(m.product_id);
      productStats[key] = {
        productId: m.product_id,
        productName: product?.name || m.product_name,
        brand: product?.brand || null,
        category: product?.category || null,
        count: 0,
        sentiments: [],
        recommendations: 0,
        mentions: [],
      };
    }

    productStats[key].count++;
    if (m.sentiment !== null) {
      productStats[key].sentiments.push(m.sentiment);
    }
    if (m.is_recommendation) {
      productStats[key].recommendations++;
    }
    if (m.mention_context && productStats[key].mentions.length < 3) {
      productStats[key].mentions.push({
        context: m.mention_context,
        ageExpression: m.age_expression,
        sourceDate: m.source_date,
      });
    }
  }

  // 정렬 및 변환
  return Object.values(productStats)
    .sort((a, b) => b.count - a.count)
    .map((p) => ({
      productId: p.productId,
      productName: p.productName,
      brand: p.brand,
      category: p.category,
      mentionCount: p.count,
      avgSentiment: p.sentiments.length > 0
        ? p.sentiments.reduce((a, b) => a + b, 0) / p.sentiments.length
        : null,
      recommendationRate: p.count > 0 ? Math.round((p.recommendations / p.count) * 100) : 0,
      recentMentions: p.mentions,
    }));
}

function getSentimentBadge(sentiment: number | null): { text: string; color: string } {
  if (sentiment === null) return { text: '보통', color: 'bg-gray-100 text-gray-600' };
  if (sentiment >= 0.5) return { text: '매우 긍정', color: 'bg-green-100 text-green-700' };
  if (sentiment >= 0) return { text: '긍정', color: 'bg-blue-100 text-blue-700' };
  if (sentiment >= -0.5) return { text: '보통', color: 'bg-gray-100 text-gray-600' };
  return { text: '부정', color: 'bg-red-100 text-red-700' };
}

function getCategoryLabel(category: string | null): string {
  const labels: Record<string, string> = {
    toy: '장난감',
    book: '책',
    feeding: '수유/이유식',
    hygiene: '위생용품',
    safety: '안전용품',
    furniture: '가구',
  };
  return category ? labels[category] || category : '기타';
}

export default async function AgeGroupPage({ params }: { params: Params }) {
  const { ageGroup } = await params;
  const info = AGE_GROUP_INFO[ageGroup];

  if (!info) {
    notFound();
  }

  const products = await getProductsForAgeGroup(ageGroup);
  const totalMentions = products.reduce((sum, p) => sum + p.mentionCount, 0);

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      <Header />

      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* 히어로 섹션 */}
        <div className="mb-8">
          <Link
            href="/age-guide"
            className="text-sm text-gray-500 hover:text-gray-700 mb-4 inline-flex items-center"
          >
            ← 연령별 가이드
          </Link>

          <div className="flex items-center gap-4 mt-4">
            <span className="text-5xl">{info.emoji}</span>
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900">
                {info.label} 추천 제품
              </h1>
              <p className="text-lg text-gray-600 mt-1">
                {info.description}
              </p>
            </div>
          </div>

          <div className="mt-6 flex gap-4">
            <div className="bg-white rounded-xl px-4 py-3 border border-gray-200">
              <p className="text-2xl font-bold text-rose-600">{products.length}</p>
              <p className="text-sm text-gray-500">추천 제품</p>
            </div>
            <div className="bg-white rounded-xl px-4 py-3 border border-gray-200">
              <p className="text-2xl font-bold text-blue-600">{totalMentions}</p>
              <p className="text-sm text-gray-500">커뮤니티 언급</p>
            </div>
          </div>
        </div>

        {/* 제품 목록 */}
        {products.length > 0 ? (
          <div className="space-y-4">
            {products.map((product, idx) => {
              const sentiment = getSentimentBadge(product.avgSentiment);

              return (
                <Card key={product.productId} hoverable>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <span className="text-lg font-bold text-rose-600">
                            #{idx + 1}
                          </span>
                          <span className="text-xs px-2 py-0.5 bg-gray-100 rounded text-gray-600">
                            {getCategoryLabel(product.category)}
                          </span>
                          <span className={`text-xs px-2 py-0.5 rounded ${sentiment.color}`}>
                            {sentiment.text}
                          </span>
                        </div>

                        <Link
                          href={`/products/${product.productId}`}
                          className="text-lg font-semibold text-gray-900 hover:text-rose-600 transition-colors"
                        >
                          {product.productName}
                        </Link>

                        {product.brand && (
                          <p className="text-sm text-gray-500 mt-1">{product.brand}</p>
                        )}

                        {/* 언급 샘플 */}
                        {product.recentMentions.length > 0 && (
                          <div className="mt-4 space-y-2">
                            <p className="text-xs text-gray-400">커뮤니티 언급 예시</p>
                            {product.recentMentions.slice(0, 2).map((mention, mIdx) => (
                              <div
                                key={mIdx}
                                className="text-sm text-gray-600 bg-gray-50 rounded-lg p-3"
                              >
                                <span className="text-rose-500 font-medium mr-1">
                                  &quot;{mention.ageExpression}&quot;
                                </span>
                                {mention.context.substring(0, 50)}...
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="text-right ml-4">
                        <p className="text-2xl font-bold text-gray-900">
                          {product.mentionCount}
                        </p>
                        <p className="text-xs text-gray-500">언급</p>

                        {product.recommendationRate > 0 && (
                          <div className="mt-2">
                            <p className="text-lg font-semibold text-green-600">
                              {product.recommendationRate}%
                            </p>
                            <p className="text-xs text-gray-500">추천율</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          <Card>
            <CardContent className="p-12 text-center">
              <p className="text-4xl mb-4">📊</p>
              <p className="text-gray-500">
                아직 {info.label} 연령대의 데이터가 수집되지 않았습니다.
              </p>
              <p className="text-sm text-gray-400 mt-2">
                곧 블로그/카페 분석을 통해 데이터가 추가될 예정입니다.
              </p>
            </CardContent>
          </Card>
        )}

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
