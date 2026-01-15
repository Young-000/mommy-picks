'use client';

import { useState, useEffect, useCallback } from 'react';

interface AgeDistribution {
  ageGroup: string;
  count: number;
  percentage: number;
}

interface AgeMentionData {
  productId: string;
  productName: string;
  totalMentions: number;
  minAgeMonths: number | null;
  maxAgeMonths: number | null;
  avgAgeMonths: number | null;
  mostMentionedAgeGroup: string | null;
  avgSentiment: number | null;
  recommendationRate: number;
  ageDistribution: AgeDistribution[];
}

interface AgeDistributionChartProps {
  productId: string;
  productName?: string;
}

export function AgeDistributionChart({ productId, productName }: AgeDistributionChartProps) {
  const [data, setData] = useState<AgeMentionData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/products/${productId}/age-mentions`);

      if (!response.ok) {
        throw new Error('데이터를 불러오는데 실패했습니다');
      }

      const result = await response.json();
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : '알 수 없는 오류');
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <div className="animate-pulse">
          <div className="h-5 bg-gray-200 rounded w-1/3 mb-4" />
          <div className="space-y-3">
            <div className="h-8 bg-gray-200 rounded" />
            <div className="h-8 bg-gray-200 rounded w-4/5" />
            <div className="h-8 bg-gray-200 rounded w-3/5" />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <p className="text-gray-500 text-center">{error}</p>
      </div>
    );
  }

  if (!data || data.totalMentions === 0) {
    return (
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-2">
          커뮤니티 연령 분석
        </h3>
        <p className="text-gray-500 text-sm">
          아직 수집된 연령 데이터가 없습니다.
          {productName && ` "${productName}"에 대한 블로그 분석이 필요합니다.`}
        </p>
      </div>
    );
  }

  const maxCount = Math.max(...data.ageDistribution.map((d) => d.count));

  // 감성 점수를 이모지로 변환
  const getSentimentEmoji = (sentiment: number | null): string => {
    if (sentiment === null) return '😐';
    if (sentiment >= 0.5) return '😄';
    if (sentiment >= 0) return '🙂';
    if (sentiment >= -0.5) return '😕';
    return '😞';
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-800">
          커뮤니티 연령 분석
        </h3>
        <span className="text-sm text-gray-500">
          {data.totalMentions}개 언급 분석
        </span>
      </div>

      {/* 핵심 인사이트 */}
      {data.mostMentionedAgeGroup && (
        <div className="bg-rose-50 rounded-xl p-4 mb-6">
          <p className="text-rose-800 font-medium">
            <span className="text-2xl mr-2">🎯</span>
            <strong>{data.mostMentionedAgeGroup}</strong>에서 가장 많이 언급됩니다
          </p>
          <p className="text-rose-600 text-sm mt-1">
            실제 사용 연령: {data.minAgeMonths}~{data.maxAgeMonths}개월
          </p>
        </div>
      )}

      {/* 연령 분포 차트 */}
      <div className="space-y-3 mb-6">
        {data.ageDistribution.slice(0, 5).map((item) => (
          <div key={item.ageGroup}>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-gray-700 font-medium">{item.ageGroup}</span>
              <span className="text-gray-500">{item.count}회 ({item.percentage}%)</span>
            </div>
            <div className="h-4 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-rose-400 to-rose-500 rounded-full transition-all duration-500"
                style={{ width: `${(item.count / maxCount) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* 추가 통계 */}
      <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-100">
        <div className="text-center">
          <p className="text-2xl font-bold text-gray-800">
            {data.recommendationRate}%
          </p>
          <p className="text-sm text-gray-500">추천 비율</p>
        </div>
        <div className="text-center">
          <p className="text-2xl">
            {getSentimentEmoji(data.avgSentiment)}
          </p>
          <p className="text-sm text-gray-500">전반적 만족도</p>
        </div>
      </div>

      {/* 데이터 출처 안내 */}
      <p className="text-xs text-gray-400 mt-4 text-center">
        * 블로그/카페 언급 분석 기반
      </p>
    </div>
  );
}
