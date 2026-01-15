'use client';

import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent } from './Card';

type PriceHistoryData = {
  product: {
    id: string;
    name: string;
    brand: string;
  };
  stats: {
    minPrice: number;
    maxPrice: number;
    avgPrice: number;
    currentPrice: number | null;
    priceChange: number | null;
  } | null;
  history: {
    date: string;
    lowestPrice: number;
    highestPrice: number;
  }[];
  period: {
    days: number;
    from: string;
    to: string;
  };
};

interface PriceHistoryChartProps {
  productId: string;
  days?: number;
}

export function PriceHistoryChart({ productId, days = 30 }: PriceHistoryChartProps) {
  const [data, setData] = useState<PriceHistoryData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedDays, setSelectedDays] = useState(days);

  const fetchHistory = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/products/${productId}/price-history?days=${selectedDays}`);
      if (!res.ok) throw new Error('가격 히스토리를 불러올 수 없습니다');
      const json = await res.json();
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : '오류 발생');
    } finally {
      setLoading(false);
    }
  }, [productId, selectedDays]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('ko-KR').format(price);
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return `${date.getMonth() + 1}/${date.getDate()}`;
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-5">
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-gray-200 rounded w-1/3" />
            <div className="h-32 bg-gray-200 rounded" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="border-red-100">
        <CardContent className="p-5">
          <p className="text-red-600 text-sm">{error}</p>
        </CardContent>
      </Card>
    );
  }

  if (!data || !data.history.length) {
    return (
      <Card className="border-gray-200">
        <CardContent className="p-5 text-center">
          <span className="text-2xl mb-2 block">📊</span>
          <p className="text-gray-600 text-sm">아직 가격 기록이 없습니다</p>
          <p className="text-gray-400 text-xs mt-1">가격 비교를 사용하면 자동으로 기록됩니다</p>
        </CardContent>
      </Card>
    );
  }

  const { stats, history } = data;

  // 차트 계산
  const prices = history.map((h) => h.lowestPrice);
  const minY = Math.min(...prices) * 0.95;
  const maxY = Math.max(...prices) * 1.05;
  const range = maxY - minY;

  const getY = (price: number) => {
    return 100 - ((price - minY) / range) * 100;
  };

  // SVG path 생성
  const pathD = history
    .map((h, i) => {
      const x = (i / (history.length - 1)) * 100;
      const y = getY(h.lowestPrice);
      return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
    })
    .join(' ');

  // 영역 path
  const areaD = `${pathD} L 100 100 L 0 100 Z`;

  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-gray-900 flex items-center gap-2">
            <span className="text-lg">📈</span>
            가격 변동 추이
          </h3>
          <div className="flex gap-1">
            {[7, 30, 90].map((d) => (
              <button
                key={d}
                onClick={() => setSelectedDays(d)}
                className={`px-2 py-1 text-xs rounded ${
                  selectedDays === d
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {d}일
              </button>
            ))}
          </div>
        </div>

        {/* 통계 요약 */}
        {stats && (
          <div className="grid grid-cols-3 gap-2 mb-4">
            <div className="bg-blue-50 rounded-lg p-3 text-center">
              <p className="text-xs text-blue-600 mb-1">최저가</p>
              <p className="font-bold text-blue-700">{formatPrice(stats.minPrice)}원</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-3 text-center">
              <p className="text-xs text-gray-600 mb-1">평균가</p>
              <p className="font-bold text-gray-700">{formatPrice(stats.avgPrice)}원</p>
            </div>
            <div className="bg-red-50 rounded-lg p-3 text-center">
              <p className="text-xs text-red-600 mb-1">최고가</p>
              <p className="font-bold text-red-700">{formatPrice(stats.maxPrice)}원</p>
            </div>
          </div>
        )}

        {/* 가격 변동 알림 */}
        {stats?.priceChange !== null && stats?.priceChange !== undefined && (
          <div className={`mb-4 p-3 rounded-lg ${
            stats.priceChange < 0 ? 'bg-green-50' : stats.priceChange > 0 ? 'bg-red-50' : 'bg-gray-50'
          }`}>
            <p className="text-sm">
              {stats.priceChange < 0 ? (
                <span className="text-green-700">
                  📉 {selectedDays}일 전 대비 <strong>{Math.abs(stats.priceChange)}%</strong> 하락했어요!
                </span>
              ) : stats.priceChange > 0 ? (
                <span className="text-red-700">
                  📈 {selectedDays}일 전 대비 <strong>{stats.priceChange}%</strong> 상승했어요
                </span>
              ) : (
                <span className="text-gray-700">
                  ➡️ {selectedDays}일간 가격 변동이 없어요
                </span>
              )}
            </p>
          </div>
        )}

        {/* 차트 */}
        <div className="relative h-32 mt-4">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-full">
            {/* 배경 그리드 */}
            <line x1="0" y1="25" x2="100" y2="25" stroke="#e5e7eb" strokeWidth="0.5" />
            <line x1="0" y1="50" x2="100" y2="50" stroke="#e5e7eb" strokeWidth="0.5" />
            <line x1="0" y1="75" x2="100" y2="75" stroke="#e5e7eb" strokeWidth="0.5" />

            {/* 영역 */}
            <path d={areaD} fill="url(#gradient)" opacity="0.3" />

            {/* 선 */}
            <path d={pathD} fill="none" stroke="#3b82f6" strokeWidth="2" vectorEffect="non-scaling-stroke" />

            {/* 그라데이션 정의 */}
            <defs>
              <linearGradient id="gradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3b82f6" />
                <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
              </linearGradient>
            </defs>
          </svg>

          {/* Y축 라벨 */}
          <div className="absolute left-0 top-0 h-full flex flex-col justify-between text-xs text-gray-400 -ml-1">
            <span>{formatPrice(Math.round(maxY))}원</span>
            <span>{formatPrice(Math.round(minY))}원</span>
          </div>
        </div>

        {/* X축 라벨 */}
        <div className="flex justify-between mt-2 text-xs text-gray-400">
          <span>{formatDate(history[0].date)}</span>
          <span>{formatDate(history[history.length - 1].date)}</span>
        </div>
      </CardContent>
    </Card>
  );
}
