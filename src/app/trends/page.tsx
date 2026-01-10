import { Metadata } from 'next';
import Link from 'next/link';
import { Header } from '@/presentation/components/Header';
import { Card, CardContent } from '@/presentation/components/Card';
import { getTrends, getTrendsByCategory, getSentimentLabel } from '@/data/external/trends-api';

// 동적 렌더링 강제 (Supabase 쿠키 사용으로 인해 필요)
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: '육아 트렌드 | Mommy Picks',
  description: '맘카페에서 가장 많이 언급되는 육아용품 트렌드를 확인하세요. 실시간 인기 키워드와 엄마들의 솔직한 평가를 한눈에.',
  openGraph: {
    title: '육아 트렌드 | Mommy Picks',
    description: '맘카페에서 가장 많이 언급되는 육아용품 트렌드',
  },
};

const CATEGORY_EMOJI: Record<string, string> = {
  toy: '🧸',
  book: '📚',
  feeding: '🍼',
  diaper: '👶',
  clothing: '👕',
  stroller: '🚼',
  furniture: '🪑',
  etc: '📦',
};

type TrendResultType = Awaited<ReturnType<typeof getTrends>>;
type CategoryTrendType = Awaited<ReturnType<typeof getTrendsByCategory>>;

export default async function TrendsPage() {
  let trendsResult: TrendResultType | null = null;
  let categoryTrends: CategoryTrendType = [];
  let error = false;

  try {
    [trendsResult, categoryTrends] = await Promise.all([
      getTrends(7, undefined, 30),
      getTrendsByCategory(),
    ]);
  } catch (e) {
    console.error('[Trends] Failed to fetch trends:', e);
    error = true;
  }

  const trends = trendsResult?.keywords || [];

  return (
    <div className="min-h-screen bg-gray-50 pb-24 md:pb-8">
      <Header />

      <main className="max-w-5xl mx-auto px-4 py-6">
        {/* 헤더 */}
        <div className="mb-8">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
            🔥 육아 트렌드
          </h1>
          <p className="text-gray-500">
            맘카페에서 가장 많이 언급되는 육아용품 키워드입니다.
            <span className="text-xs ml-2 text-gray-400">
              최근 {trendsResult?.period?.days || 7}일 기준
            </span>
          </p>
        </div>

        {/* 에러 상태 */}
        {error && (
          <Card className="mb-6 border-orange-200 bg-orange-50">
            <CardContent className="p-6 text-center">
              <span className="text-3xl mb-2 block">⚠️</span>
              <h3 className="font-bold text-orange-800 mb-2">트렌드 데이터를 불러오지 못했습니다</h3>
              <p className="text-sm text-orange-700">잠시 후 다시 시도해주세요.</p>
            </CardContent>
          </Card>
        )}

        {/* 빈 데이터 상태 */}
        {!error && trends.length === 0 && (
          <Card className="mb-6">
            <CardContent className="p-6 text-center">
              <span className="text-3xl mb-2 block">📊</span>
              <h3 className="font-bold text-gray-900 mb-2">아직 트렌드 데이터가 없습니다</h3>
              <p className="text-sm text-gray-500">곧 맘카페 인기 키워드가 업데이트됩니다.</p>
            </CardContent>
          </Card>
        )}

        <div className="md:flex gap-6">
          {/* 왼쪽: 카테고리별 트렌드 */}
          <div className="md:w-72 flex-shrink-0 space-y-4 mb-6 md:mb-0">
            <h2 className="font-bold text-gray-900 mb-3">카테고리별 인기</h2>

            {categoryTrends && categoryTrends.length === 0 && !error && (
              <p className="text-sm text-gray-500">카테고리 데이터가 없습니다.</p>
            )}

            {(categoryTrends || []).map((cat) => {
              const sentiment = getSentimentLabel(cat.avgSentiment);
              return (
                <Link
                  key={cat.category}
                  href={`/products?category=${cat.category}`}
                  className="block"
                >
                  <Card hoverable>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="text-2xl">{CATEGORY_EMOJI[cat.category] || '📦'}</span>
                        <div>
                          <h3 className="font-bold text-gray-900">{cat.categoryName}</h3>
                          <p className="text-xs text-gray-500">
                            언급 {cat.totalMentions.toLocaleString()}회
                          </p>
                        </div>
                      </div>

                      {/* 감성 지표 */}
                      <div className="flex items-center gap-2 mb-3">
                        <span className="text-sm">{sentiment.emoji}</span>
                        <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-green-400 to-green-500 rounded-full"
                            style={{ width: `${Math.max(0, cat.avgSentiment) * 100}%` }}
                          />
                        </div>
                        <span className={`text-xs font-medium ${sentiment.color}`}>
                          {(cat.avgSentiment * 100).toFixed(0)}%
                        </span>
                      </div>

                      {/* 상위 키워드 */}
                      <div className="flex flex-wrap gap-1">
                        {cat.topKeywords.slice(0, 3).map((kw, i) => (
                          <span
                            key={i}
                            className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full"
                          >
                            {kw.keyword}
                          </span>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>

          {/* 오른쪽: 전체 트렌드 순위 */}
          <div className="flex-1">
            <h2 className="font-bold text-gray-900 mb-3">실시간 인기 키워드 TOP 30</h2>

            <Card>
              <CardContent className="p-0">
                <div className="divide-y divide-gray-100">
                  {trends.map((trend, index) => {
                    const sentiment = getSentimentLabel(trend.sentimentScore);
                    return (
                      <Link
                        key={`${trend.keyword}-${index}`}
                        href={`/products?search=${encodeURIComponent(trend.keyword)}`}
                        className="flex items-center gap-4 p-4 hover:bg-gray-50 transition"
                      >
                        {/* 순위 */}
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                          index < 3
                            ? 'bg-gradient-to-br from-rose-500 to-orange-500 text-white'
                            : index < 10
                            ? 'bg-rose-100 text-rose-600'
                            : 'bg-gray-100 text-gray-600'
                        }`}>
                          {index + 1}
                        </div>

                        {/* 카테고리 아이콘 */}
                        <span className="text-xl">
                          {CATEGORY_EMOJI[trend.category || 'etc'] || '📦'}
                        </span>

                        {/* 키워드 정보 */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-gray-900">
                              {trend.keyword}
                            </span>
                            {trend.changePercent && trend.changePercent > 20 && (
                              <span className="text-xs bg-red-100 text-red-600 px-1.5 py-0.5 rounded-full">
                                🔥 HOT
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2 text-xs text-gray-500">
                            <span>언급 {trend.mentionCount.toLocaleString()}회</span>
                            <span>·</span>
                            <span className={sentiment.color}>
                              {sentiment.emoji} {sentiment.label}
                            </span>
                          </div>
                        </div>

                        {/* 변화율 */}
                        {trend.changePercent !== undefined && (
                          <div className={`text-right ${
                            trend.changePercent > 0 ? 'text-green-600' : trend.changePercent < 0 ? 'text-red-500' : 'text-gray-500'
                          }`}>
                            <p className="font-bold">
                              {trend.changePercent > 0 ? '+' : ''}{trend.changePercent.toFixed(1)}%
                            </p>
                            <p className="text-xs text-gray-400">vs 지난주</p>
                          </div>
                        )}
                      </Link>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* 안내 문구 */}
            <div className="mt-6 p-4 bg-blue-50 rounded-xl">
              <div className="flex items-start gap-3">
                <span className="text-2xl">💡</span>
                <div>
                  <h3 className="font-bold text-blue-900 mb-1">트렌드 활용 팁</h3>
                  <p className="text-sm text-blue-700">
                    인기 키워드를 클릭하면 관련 제품을 바로 검색할 수 있어요.
                    감성 지표가 높은 제품은 엄마들의 만족도가 높은 제품이에요!
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
