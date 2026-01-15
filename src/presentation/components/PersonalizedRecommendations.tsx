'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent } from './Card';
import { useAuth } from '@/presentation/hooks/useAuth';

type RecommendedProduct = {
  id: string;
  name: string;
  brand: string;
  category: string;
  imageUrl: string | null;
  avgRating: number;
  reviewCount: number;
  lowestPrice?: number | null;
};

type ChildRecommendation = {
  child: {
    id: string;
    nickname: string;
    ageInMonths: number;
  };
  products: RecommendedProduct[];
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

function formatAge(months: number): string {
  if (months < 12) return `${months}개월`;
  const years = Math.floor(months / 12);
  const remainingMonths = months % 12;
  if (remainingMonths === 0) return `${years}세`;
  return `${years}세 ${remainingMonths}개월`;
}

export function PersonalizedRecommendations() {
  const { user, loading: authLoading } = useAuth();
  const [recommendations, setRecommendations] = useState<ChildRecommendation[]>([]);
  const [loading, setLoading] = useState(false);
  const [imageErrors, setImageErrors] = useState<Set<string>>(new Set());

  const fetchRecommendations = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/recommendations');
      if (res.ok) {
        const data = await res.json();
        setRecommendations(data.recommendations || []);
      }
    } catch (error) {
      console.error('Failed to fetch recommendations:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user) {
      fetchRecommendations();
    }
  }, [user, fetchRecommendations]);

  const handleImageError = useCallback((productId: string) => {
    setImageErrors((prev) => new Set(prev).add(productId));
  }, []);

  // 로그인하지 않았거나 로딩 중이면 렌더링하지 않음
  if (authLoading || !user) {
    return null;
  }

  if (loading) {
    return (
      <section className="mb-8">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-48 mb-4" />
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-48 bg-gray-200 rounded-2xl" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (recommendations.length === 0) {
    // 로그인한 사용자에게 빈 상태 안내
    return (
      <section className="mb-8">
        <div className="bg-gradient-to-r from-rose-50 to-orange-50 rounded-2xl p-6 border border-rose-100">
          <div className="flex items-start gap-4">
            <span className="text-3xl">👶</span>
            <div>
              <h3 className="font-bold text-gray-900 mb-1">아이 맞춤 추천</h3>
              <p className="text-sm text-gray-600 mb-3">
                아이 정보를 등록하면 연령에 맞는 제품을 추천받을 수 있어요!
              </p>
              <Link
                href="/my"
                className="inline-flex items-center gap-1 text-sm font-medium text-rose-600 hover:text-rose-700"
              >
                아이 등록하기
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <>
      {recommendations.map((rec) => {
        if (rec.products.length === 0) return null;

        return (
          <section key={rec.child.id} className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900">
                <span className="text-rose-600">{rec.child.nickname}</span>
                <span className="text-gray-500 font-normal text-base ml-2">
                  ({formatAge(rec.child.ageInMonths)})
                </span>
                <span className="ml-1">맞춤 추천</span>
              </h2>
              <Link
                href={`/products?age_min=${Math.max(0, rec.child.ageInMonths - 3)}&age_max=${rec.child.ageInMonths + 3}`}
                className="text-sm text-rose-600 font-medium hover:underline"
              >
                더보기
              </Link>
            </div>

            <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
              {rec.products.map((product) => (
                <Link
                  key={product.id}
                  href={`/products/${product.id}`}
                  className="flex-shrink-0 w-40"
                >
                  <Card hoverable className="h-full">
                    <CardContent className="p-0">
                      <div className="relative w-full aspect-square bg-gray-100 rounded-t-2xl flex items-center justify-center overflow-hidden">
                        {product.imageUrl && !imageErrors.has(product.id) ? (
                          <Image
                            src={product.imageUrl}
                            alt={product.name}
                            fill
                            sizes="(max-width: 768px) 50vw, 25vw"
                            className="object-cover"
                            onError={() => handleImageError(product.id)}
                          />
                        ) : (
                          <span className="text-4xl">
                            {CATEGORY_EMOJI[product.category] || '📦'}
                          </span>
                        )}
                      </div>
                      <div className="p-3">
                        <p className="text-xs font-medium text-rose-600 mb-0.5">{product.brand}</p>
                        <h3 className="font-medium text-sm text-gray-900 line-clamp-2 min-h-[40px]">
                          {product.name}
                        </h3>
                        <div className="flex items-center gap-1 mt-1">
                          <span className="text-yellow-400 text-xs">★</span>
                          <span className="text-sm font-bold text-gray-900">
                            {product.avgRating.toFixed(1)}
                          </span>
                          <span className="text-xs text-gray-400">({product.reviewCount})</span>
                        </div>
                        {product.lowestPrice && (
                          <p className="text-xs font-bold text-rose-600 mt-1">
                            최저가 {product.lowestPrice.toLocaleString()}원
                          </p>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </section>
        );
      })}
    </>
  );
}
