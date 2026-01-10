'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { Card, CardContent } from './Card';
import { Button } from './Button';
import { useAuth } from '@/presentation/hooks/useAuth';

type PriceInfo = {
  price: number;
  mallName: string;
  link: string;
  image?: string;
  source: 'naver' | 'coupang' | 'danawa';
  isRocket?: boolean;
  isFreeShipping?: boolean;
};

type PriceData = {
  available: boolean;
  message?: string;
  lowestPrice: number | null;
  highestPrice: number | null;
  priceList: PriceInfo[];
  sources: {
    naver: boolean;
    coupang: boolean;
    danawa: boolean;
  };
  sourcesStatus?: {
    naver: boolean;
    coupang: boolean;
    danawa: boolean;
  };
  fetchedAt: string;
};

interface PriceComparisonProps {
  productId: string;
  autoLoad?: boolean; // 자동 로드 옵션
}

const SOURCE_LABELS: Record<string, string> = {
  naver: '네이버',
  coupang: '쿠팡',
  danawa: '다나와',
};

const SOURCE_COLORS: Record<string, string> = {
  naver: 'bg-green-100 text-green-700',
  coupang: 'bg-red-100 text-red-700',
  danawa: 'bg-blue-100 text-blue-700',
};

export function PriceComparison({ productId, autoLoad = true }: PriceComparisonProps) {
  const { user } = useAuth();
  const [priceData, setPriceData] = useState<PriceData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [showPriceAlert, setShowPriceAlert] = useState(false);
  const [targetPrice, setTargetPrice] = useState<string>('');
  const [alertSet, setAlertSet] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  const fetchPrices = useCallback(async () => {
    // 이전 요청 취소
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    // 새 AbortController 생성
    abortControllerRef.current = new AbortController();

    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`/api/products/${productId}/prices`, {
        signal: abortControllerRef.current.signal,
      });
      if (!res.ok) {
        throw new Error('가격 정보를 가져올 수 없습니다');
      }
      const data = await res.json();
      setPriceData(data);
    } catch (err) {
      // 요청 취소는 에러로 처리하지 않음
      if (err instanceof Error && err.name === 'AbortError') {
        return;
      }
      setError(err instanceof Error ? err.message : '오류가 발생했습니다');
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    // 자동 로드 옵션이 켜져 있으면 자동으로 가격 조회
    if (autoLoad) {
      fetchPrices();
    }

    // 컴포넌트 언마운트 시 요청 취소
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [productId, autoLoad, fetchPrices]);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('ko-KR').format(price);
  };

  // 활성화된 소스 목록
  const getActiveSourcesLabel = () => {
    if (!priceData?.sources) return '';
    const active = Object.entries(priceData.sources)
      .filter(([, isActive]) => isActive)
      .map(([source]) => SOURCE_LABELS[source] || source);
    return active.join(' · ');
  };

  if (!priceData && !loading && !error) {
    return (
      <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-100">
        <CardContent className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-gray-900 flex items-center gap-2">
                <span className="text-lg">💰</span>
                실시간 최저가 비교
              </h3>
              <p className="text-sm text-gray-600 mt-1">
                여러 쇼핑몰의 가격을 비교해보세요
              </p>
            </div>
            <Button
              onClick={fetchPrices}
              variant="outline"
              className="bg-white"
            >
              가격 확인하기
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="p-5">
          <div className="flex items-center gap-3">
            <div className="animate-spin w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full" />
            <span className="text-gray-600">여러 쇼핑몰에서 가격을 검색 중...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="border-red-100">
        <CardContent className="p-5">
          <div className="flex items-center justify-between">
            <p className="text-red-600 text-sm">{error}</p>
            <Button size="sm" variant="outline" onClick={fetchPrices}>
              다시 시도
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (priceData && !priceData.available) {
    return (
      <Card className="border-gray-200">
        <CardContent className="p-5 text-center">
          <span className="text-2xl mb-2 block">🔍</span>
          <p className="text-gray-600 text-sm">{priceData.message}</p>
          {priceData.sourcesStatus && (
            <div className="mt-3 flex justify-center gap-2">
              {Object.entries(priceData.sourcesStatus).map(([source, configured]) => (
                <span
                  key={source}
                  className={`text-xs px-2 py-1 rounded ${
                    configured ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                  }`}
                >
                  {SOURCE_LABELS[source]} {configured ? '✓' : '미설정'}
                </span>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    );
  }

  if (!priceData?.priceList?.length) {
    return null;
  }

  return (
    <Card className="border-blue-100">
      <CardContent className="p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-gray-900 flex items-center gap-2">
            <span className="text-lg">💰</span>
            실시간 가격 비교
          </h3>
          <span className="text-xs text-gray-500">
            {getActiveSourcesLabel()}
          </span>
        </div>

        {/* 최저가 하이라이트 */}
        <div className="bg-gradient-to-r from-blue-500 to-indigo-500 rounded-xl p-4 mb-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-80">최저가</p>
              <p className="text-2xl font-bold">
                {formatPrice(priceData.lowestPrice!)}원
              </p>
              <p className="text-xs opacity-70 mt-1 flex items-center gap-2">
                {priceData.priceList[0].mallName}
                {priceData.priceList[0].isRocket && (
                  <span className="bg-white/20 px-1.5 py-0.5 rounded text-[10px]">
                    로켓배송
                  </span>
                )}
              </p>
            </div>
            <span className={`text-xs px-2 py-1 rounded bg-white/20`}>
              {SOURCE_LABELS[priceData.priceList[0].source]}
            </span>
          </div>
        </div>

        {/* 가격 목록 */}
        <div className="space-y-2">
          {priceData.priceList.slice(0, expanded ? 10 : 3).map((item, index) => (
            <a
              key={index}
              href={item.link}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition"
            >
              <div className="flex items-center gap-3">
                <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                  index === 0 ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-600'
                }`}>
                  {index + 1}
                </span>
                <div className="flex flex-col">
                  <span className="text-sm text-gray-700 truncate max-w-[120px]">
                    {item.mallName}
                  </span>
                  <div className="flex items-center gap-1">
                    <span className={`text-[10px] px-1.5 py-0.5 rounded ${SOURCE_COLORS[item.source]}`}>
                      {SOURCE_LABELS[item.source]}
                    </span>
                    {item.isRocket && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-red-100 text-red-600">
                        로켓배송
                      </span>
                    )}
                    {item.isFreeShipping && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-gray-100 text-gray-600">
                        무료배송
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className={`font-bold ${index === 0 ? 'text-blue-600' : 'text-gray-900'}`}>
                  {formatPrice(item.price)}원
                </span>
                <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
              </div>
            </a>
          ))}
        </div>

        {priceData.priceList.length > 3 && (
          <button
            onClick={() => setExpanded(!expanded)}
            className="w-full mt-3 py-2 text-sm text-blue-600 hover:text-blue-700 font-medium"
          >
            {expanded ? '접기' : `더보기 (${priceData.priceList.length - 3}개)`}
          </button>
        )}

        {/* 가격 알림 설정 */}
        <div className="mt-4 pt-4 border-t border-gray-100">
          {!showPriceAlert && !alertSet ? (
            <button
              onClick={() => setShowPriceAlert(true)}
              className="w-full flex items-center justify-center gap-2 py-2 text-sm text-gray-600 hover:text-rose-600 transition"
            >
              <span>🔔</span>
              <span>가격 알림 설정</span>
            </button>
          ) : alertSet ? (
            <div className="bg-green-50 rounded-lg p-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-green-600">✓</span>
                <span className="text-sm text-green-700">
                  {parseInt(targetPrice).toLocaleString()}원 이하가 되면 알려드려요
                </span>
              </div>
              <button
                onClick={() => {
                  setAlertSet(false);
                  setTargetPrice('');
                }}
                className="text-xs text-gray-500 hover:text-gray-700"
              >
                취소
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-sm text-gray-600">
                희망 가격을 입력하세요
                <span className="text-xs text-gray-400 ml-1">
                  (현재 최저가: {formatPrice(priceData.lowestPrice!)}원)
                </span>
              </p>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <input
                    type="number"
                    value={targetPrice}
                    onChange={(e) => setTargetPrice(e.target.value)}
                    placeholder={Math.floor(priceData.lowestPrice! * 0.9).toString()}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-rose-300"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-gray-400">
                    원
                  </span>
                </div>
                <Button
                  size="sm"
                  onClick={async () => {
                    if (targetPrice && parseInt(targetPrice) > 0) {
                      try {
                        const res = await fetch('/api/price-alerts', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({
                            productId,
                            targetPrice: parseInt(targetPrice),
                          }),
                        });
                        if (res.ok) {
                          setAlertSet(true);
                          setShowPriceAlert(false);
                        } else {
                          const data = await res.json();
                          alert(data.error || '알림 설정에 실패했습니다');
                        }
                      } catch {
                        alert('알림 설정에 실패했습니다');
                      }
                    }
                  }}
                  disabled={!targetPrice || parseInt(targetPrice) <= 0}
                >
                  설정
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setShowPriceAlert(false);
                    setTargetPrice('');
                  }}
                >
                  취소
                </Button>
              </div>
              {/* 빠른 선택 버튼 */}
              <div className="flex gap-2 flex-wrap">
                {[5, 10, 15, 20].map((percent) => (
                  <button
                    key={percent}
                    onClick={() => setTargetPrice(
                      Math.floor(priceData.lowestPrice! * (1 - percent / 100)).toString()
                    )}
                    className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded hover:bg-gray-200 transition"
                  >
                    -{percent}% ({formatPrice(Math.floor(priceData.lowestPrice! * (1 - percent / 100)))}원)
                  </button>
                ))}
              </div>
              {!user && (
                <p className="text-xs text-orange-600 flex items-center gap-1">
                  <span>⚠️</span>
                  로그인하면 이메일로 알림을 받을 수 있어요
                </p>
              )}
            </div>
          )}
        </div>

        <p className="text-xs text-gray-400 text-center mt-3">
          {new Date(priceData.fetchedAt).toLocaleTimeString('ko-KR')} 기준
        </p>
      </CardContent>
    </Card>
  );
}
