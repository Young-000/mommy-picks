'use client';

import { useState, useEffect, use } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Header } from '@/presentation/components/Header';
import { Card, CardContent } from '@/presentation/components/Card';
import { Button } from '@/presentation/components/Button';
import { useAuth } from '@/presentation/hooks/useAuth';
import { createBrowserSupabaseClient } from '@/data/datasources/supabase/client';

type Product = {
  id: string;
  name: string;
  brand: string;
  category: string;
  image_url: string | null;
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

function StarRating({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const [hover, setHover] = useState(0);

  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => onChange(star)}
          onMouseEnter={() => setHover(star)}
          onMouseLeave={() => setHover(0)}
          className="text-4xl transition-transform hover:scale-110"
        >
          <span className={star <= (hover || value) ? 'text-yellow-400' : 'text-gray-200'}>
            ★
          </span>
        </button>
      ))}
    </div>
  );
}

type PageProps = {
  params: Promise<{ id: string }>;
};

export default function WriteReviewPage({ params }: PageProps) {
  const { id: productId } = use(params);
  const router = useRouter();
  const { user, children, loading: authLoading } = useAuth();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Form state
  const [selectedChild, setSelectedChild] = useState('');
  const [rating, setRating] = useState(0);
  const [startAgeMonth, setStartAgeMonth] = useState('');
  const [endAgeMonth, setEndAgeMonth] = useState('');
  const [comment, setComment] = useState('');
  const [pros, setPros] = useState('');
  const [cons, setCons] = useState('');

  useEffect(() => {
    async function fetchProduct() {
      const supabase = createBrowserSupabaseClient();
      const { data, error: fetchError } = await supabase
        .from('products')
        .select('id, name, brand, category, image_url')
        .eq('id', productId)
        .single();

      if (fetchError || !data) {
        router.push('/products');
        return;
      }

      setProduct(data);
      setLoading(false);
    }

    fetchProduct();
  }, [productId, router]);

  useEffect(() => {
    if (children.length > 0 && !selectedChild) {
      setSelectedChild(children[0].id);
    }
  }, [children, selectedChild]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // 필수 필드 검증
    if (!selectedChild) {
      setError('아이를 선택해주세요');
      return;
    }

    if (rating === 0) {
      setError('별점을 선택해주세요');
      return;
    }

    if (!startAgeMonth || !endAgeMonth) {
      setError('사용 시작/종료 월령을 입력해주세요');
      return;
    }

    // 월령 숫자 변환 및 검증
    const startMonth = parseInt(startAgeMonth, 10);
    const endMonth = parseInt(endAgeMonth, 10);

    if (isNaN(startMonth) || isNaN(endMonth)) {
      setError('월령은 숫자로 입력해주세요');
      return;
    }

    if (startMonth < 0 || endMonth < 0) {
      setError('월령은 0 이상이어야 합니다');
      return;
    }

    if (startMonth > 144 || endMonth > 144) {
      setError('월령은 144(12세) 이하여야 합니다');
      return;
    }

    if (endMonth < startMonth) {
      setError('종료 월령은 시작 월령보다 커야 합니다');
      return;
    }

    // 텍스트 필드 길이 검증
    if (comment.length > 1000) {
      setError('상세 리뷰는 1000자 이내로 작성해주세요');
      return;
    }

    if (pros.length > 200) {
      setError('장점은 200자 이내로 작성해주세요');
      return;
    }

    if (cons.length > 200) {
      setError('단점은 200자 이내로 작성해주세요');
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId,
          childId: selectedChild,
          startAgeMonth: startMonth,
          endAgeMonth: endMonth,
          rating,
          comment: comment.trim() || null,
          pros: pros.trim() || null,
          cons: cons.trim() || null,
        }),
      });

      if (!res.ok) {
        let errorMessage = '리뷰 작성에 실패했습니다';
        try {
          const data = await res.json();
          errorMessage = data.error || errorMessage;
        } catch {
          // JSON 파싱 실패 시 기본 메시지 사용
        }
        throw new Error(errorMessage);
      }

      router.push(`/products/${productId}?review=success`);
    } catch (err) {
      setError(err instanceof Error ? err.message : '리뷰 작성에 실패했습니다');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || authLoading) {
    return (
      <div className="min-h-screen bg-gray-50 pb-24 md:pb-8">
        <Header />
        <main className="max-w-2xl mx-auto px-4 py-6">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-48 mb-6" />
            <Card>
              <CardContent className="p-6">
                <div className="h-20 bg-gray-200 rounded mb-4" />
                <div className="h-10 bg-gray-200 rounded mb-4" />
                <div className="h-32 bg-gray-200 rounded" />
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 pb-24 md:pb-8">
        <Header />
        <main className="max-w-2xl mx-auto px-4 py-6">
          <Card>
            <CardContent className="text-center py-12">
              <span className="text-5xl mb-4 block">🔒</span>
              <h2 className="text-xl font-bold text-gray-900 mb-2">
                로그인이 필요해요
              </h2>
              <p className="text-gray-600 mb-6">
                리뷰를 작성하려면 로그인해주세요.
              </p>
              <Link href={`/login?redirect=/products/${productId}/review`}>
                <Button size="lg">로그인하기</Button>
              </Link>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  if (children.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 pb-24 md:pb-8">
        <Header />
        <main className="max-w-2xl mx-auto px-4 py-6">
          <Card>
            <CardContent className="text-center py-12">
              <span className="text-5xl mb-4 block">👶</span>
              <h2 className="text-xl font-bold text-gray-900 mb-2">
                아이 등록이 필요해요
              </h2>
              <p className="text-gray-600 mb-6">
                리뷰를 작성하려면 먼저 아이 정보를 등록해주세요.<br />
                아이의 월령에 맞는 리뷰가 다른 부모님들에게 도움이 돼요!
              </p>
              <Link href="/my">
                <Button size="lg">아이 등록하기</Button>
              </Link>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  if (!product) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-24 md:pb-8">
      <Header />
      <main className="max-w-2xl mx-auto px-4 py-6">
        {/* 뒤로가기 */}
        <Link
          href={`/products/${productId}`}
          className="inline-flex items-center gap-1 text-gray-500 hover:text-gray-700 mb-4"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          제품으로 돌아가기
        </Link>

        <h1 className="text-2xl font-bold text-gray-900 mb-6">리뷰 작성</h1>

        {/* 제품 정보 */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex gap-4">
              <div className="relative w-20 h-20 bg-gray-100 rounded-xl flex-shrink-0 flex items-center justify-center overflow-hidden">
                {product.image_url ? (
                  <Image
                    src={product.image_url}
                    alt={product.name}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                ) : (
                  <span className="text-3xl">{CATEGORY_EMOJI[product.category] || '📦'}</span>
                )}
              </div>
              <div>
                <p className="text-sm text-rose-600 font-medium">{product.brand}</p>
                <p className="font-semibold text-gray-900">{product.name}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <form onSubmit={handleSubmit}>
          {/* 아이 선택 */}
          <Card className="mb-4">
            <CardContent className="p-5">
              <label className="block text-sm font-semibold text-gray-900 mb-3">
                어떤 아이에게 사용했나요? *
              </label>
              <div className="grid gap-2">
                {children.map((child) => (
                  <label
                    key={child.id}
                    className={`flex items-center gap-3 p-3 border-2 rounded-xl cursor-pointer transition ${
                      selectedChild === child.id
                        ? 'border-rose-500 bg-rose-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="child"
                      value={child.id}
                      checked={selectedChild === child.id}
                      onChange={(e) => setSelectedChild(e.target.value)}
                      className="sr-only"
                    />
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                      <span className="text-lg">👶</span>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{child.nickname}</p>
                      <p className="text-sm text-gray-500">현재 {child.ageInMonths}개월</p>
                    </div>
                  </label>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* 별점 */}
          <Card className="mb-4">
            <CardContent className="p-5">
              <label className="block text-sm font-semibold text-gray-900 mb-3">
                별점 *
              </label>
              <div className="flex justify-center">
                <StarRating value={rating} onChange={setRating} />
              </div>
              <p className="text-center text-sm text-gray-500 mt-2">
                {rating === 0 && '별점을 선택해주세요'}
                {rating === 1 && '별로예요'}
                {rating === 2 && '아쉬워요'}
                {rating === 3 && '보통이에요'}
                {rating === 4 && '만족해요'}
                {rating === 5 && '최고예요!'}
              </p>
            </CardContent>
          </Card>

          {/* 사용 기간 */}
          <Card className="mb-4">
            <CardContent className="p-5">
              <label className="block text-sm font-semibold text-gray-900 mb-3">
                사용 기간 (월령) *
              </label>
              <div className="flex items-center gap-3">
                <div className="flex-1">
                  <input
                    type="number"
                    min="0"
                    max="144"
                    value={startAgeMonth}
                    onChange={(e) => setStartAgeMonth(e.target.value)}
                    placeholder="시작"
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl text-center focus:ring-2 focus:ring-rose-500 focus:border-transparent"
                  />
                  <p className="text-xs text-gray-500 text-center mt-1">시작 월령</p>
                </div>
                <span className="text-gray-400 font-medium">~</span>
                <div className="flex-1">
                  <input
                    type="number"
                    min="0"
                    max="144"
                    value={endAgeMonth}
                    onChange={(e) => setEndAgeMonth(e.target.value)}
                    placeholder="종료"
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl text-center focus:ring-2 focus:ring-rose-500 focus:border-transparent"
                  />
                  <p className="text-xs text-gray-500 text-center mt-1">종료 월령</p>
                </div>
              </div>
              <p className="text-xs text-gray-500 mt-2">
                예: 3개월부터 12개월까지 사용했다면 3 ~ 12
              </p>
            </CardContent>
          </Card>

          {/* 상세 리뷰 */}
          <Card className="mb-4">
            <CardContent className="p-5">
              <label className="block text-sm font-semibold text-gray-900 mb-3">
                상세 리뷰
              </label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="제품을 사용해보신 경험을 자유롭게 적어주세요"
                rows={4}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-rose-500 focus:border-transparent resize-none"
              />
            </CardContent>
          </Card>

          {/* 장단점 */}
          <Card className="mb-6">
            <CardContent className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  👍 장점
                </label>
                <input
                  type="text"
                  value={pros}
                  onChange={(e) => setPros(e.target.value)}
                  placeholder="좋았던 점을 한 줄로 적어주세요"
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-rose-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  👎 단점
                </label>
                <input
                  type="text"
                  value={cons}
                  onChange={(e) => setCons(e.target.value)}
                  placeholder="아쉬웠던 점을 한 줄로 적어주세요"
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-rose-500 focus:border-transparent"
                />
              </div>
            </CardContent>
          </Card>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl mb-4">
              {error}
            </div>
          )}

          <Button
            type="submit"
            className="w-full py-4 text-lg"
            disabled={submitting}
          >
            {submitting ? '등록 중...' : '리뷰 등록하기'}
          </Button>
        </form>
      </main>
    </div>
  );
}
