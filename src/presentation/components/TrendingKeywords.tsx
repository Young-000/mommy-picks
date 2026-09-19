'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Card, CardContent } from './Card';

type TrendKeyword = {
  keyword: string;
  category: string | null;
  mentionCount: number;
  sentimentScore: number;
  changePercent?: number;
};

type CategoryTrend = {
  category: string;
  categoryName: string;
  topKeywords: TrendKeyword[];
  avgSentiment: number;
  totalMentions: number;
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

interface TrendingKeywordsProps {
  category?: string;
  limit?: number;
  showCategoryTabs?: boolean;
}

export function TrendingKeywords({
  category,
  limit = 10,
  showCategoryTabs = true,
}: TrendingKeywordsProps) {
  const [trends, setTrends] = useState<TrendKeyword[]>([]);
  const [categoryTrends, setCategoryTrends] = useState<CategoryTrend[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>(category);
  const [loading, setLoading] = useState(true);

  const fetchTrends = useCallback(async () => {
    setLoading(true);
    try {
      // 카테고리별 요약도 함께 가져오기
      const [trendsRes, categoryRes] = await Promise.all([
        fetch(`/api/trends?days=7&limit=${limit}${selectedCategory ? `&category=${selectedCategory}` : ''}`),
        !selectedCategory ? fetch('/api/trends?byCategory=true') : Promise.resolve(null),
      ]);

      if (trendsRes.ok) {
        const data = await trendsRes.json();
        setTrends(data.trends || []);
      }

      if (categoryRes && categoryRes.ok) {
        const data = await categoryRes.json();
        setCategoryTrends(data.categories || []);
      }
    } catch (error) {
      console.error('Failed to fetch trends:', error);
    } finally {
      setLoading(false);
    }
  }, [limit, selectedCategory]);

  useEffect(() => {
    fetchTrends();
  }, [fetchTrends]);

  const formatMentions = (count: number): string => {
    if (count >= 1000) {
      return `${(count / 1000).toFixed(1)}K`;
    }
    return count.toString();
  };

  const getSentimentColor = (score: number): string => {
    if (score >= 0.7) return 'text-green-600';
    if (score >= 0.4) return 'text-green-500';
    if (score >= 0) return 'text-gray-500';
    if (score >= -0.4) return 'text-orange-500';
    return 'text-red-500';
  };

  const getChangeIcon = (change?: number): string => {
    if (!change) return '';
    if (change > 10) return '🔥';
    if (change > 0) return '📈';
    if (change < -10) return '📉';
    return '➡️';
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-5">
          <div className="animate-pulse space-y-3">
            <div className="h-5 bg-gray-200 rounded w-1/3" />
            <div className="space-y-2">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="h-8 bg-gray-200 rounded" />
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-gray-900 flex items-center gap-2">
            <span className="text-lg">🔥</span>
            실시간 인기 키워드
          </h3>
          <span className="text-xs text-gray-400">최근 7일</span>
        </div>

        {/* 카테고리 탭 */}
        {showCategoryTabs && categoryTrends.length > 0 && (
          <div className="flex gap-1.5 mb-4 overflow-x-auto pb-2 scrollbar-hide">
            <button
              onClick={() => setSelectedCategory(undefined)}
              className={`px-3 py-1.5 text-xs rounded-full whitespace-nowrap transition ${
                !selectedCategory
                  ? 'bg-rose-500 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              전체
            </button>
            {categoryTrends.slice(0, 6).map((ct) => (
              <button
                key={ct.category}
                onClick={() => setSelectedCategory(ct.category)}
                className={`px-3 py-1.5 text-xs rounded-full whitespace-nowrap transition flex items-center gap-1 ${
                  selectedCategory === ct.category
                    ? 'bg-rose-500 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                <span>{CATEGORY_EMOJI[ct.category] || '📦'}</span>
                {ct.categoryName}
              </button>
            ))}
          </div>
        )}

        {/* 트렌드 키워드 목록 */}
        {trends.length === 0 ? (
          <div className="text-center py-8">
            <span className="text-3xl mb-2 block">📊</span>
            <p className="text-gray-500 text-sm">트렌드 데이터가 없습니다</p>
          </div>
        ) : (
          <div className="space-y-2">
            {trends.map((trend, index) => (
              <Link
                key={`${trend.keyword}-${index}`}
                href={`/products?search=${encodeURIComponent(trend.keyword)}`}
                className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 transition group"
              >
                {/* 순위 */}
                <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                  index < 3 ? 'bg-rose-500 text-white' : 'bg-gray-100 text-gray-600'
                }`}>
                  {index + 1}
                </span>

                {/* 키워드 */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-gray-900 truncate group-hover:text-rose-600 transition">
                      {trend.keyword}
                    </span>
                    {trend.changePercent && Math.abs(trend.changePercent) > 5 && (
                      <span className="text-sm">{getChangeIcon(trend.changePercent)}</span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <span>언급 {formatMentions(trend.mentionCount)}</span>
                    <span className={getSentimentColor(trend.sentimentScore)}>
                      {trend.sentimentScore >= 0.5 ? '긍정적' : trend.sentimentScore >= 0 ? '중립' : '부정적'}
                    </span>
                  </div>
                </div>

                {/* 변화율 */}
                {trend.changePercent !== undefined && (
                  <span className={`text-xs font-medium ${
                    trend.changePercent > 0 ? 'text-green-600' : trend.changePercent < 0 ? 'text-red-500' : 'text-gray-500'
                  }`}>
                    {trend.changePercent > 0 ? '+' : ''}{trend.changePercent.toFixed(1)}%
                  </span>
                )}
              </Link>
            ))}
          </div>
        )}

        {/* 더보기 링크 */}
        <div className="mt-4 pt-4 border-t border-gray-100 text-center">
          <Link
            href="/trends"
            className="text-sm text-rose-600 font-medium hover:underline"
          >
            전체 트렌드 보기 →
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

// 간단한 인라인 트렌드 표시
export function TrendingBadge({ keyword, mentionCount }: { keyword: string; mentionCount: number }) {
  return (
    <Link
      href={`/products?search=${encodeURIComponent(keyword)}`}
      className="inline-flex items-center gap-1 px-2 py-1 bg-rose-50 text-rose-600 rounded-full text-xs hover:bg-rose-100 transition"
    >
      <span>🔥</span>
      <span className="font-medium">{keyword}</span>
      <span className="text-rose-400">({mentionCount})</span>
    </Link>
  );
}
