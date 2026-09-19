'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState, useEffect, useCallback } from 'react';
import { Header } from '@/presentation/components/Header';
import { Card, CardContent } from '@/presentation/components/Card';
import { Button } from '@/presentation/components/Button';
import { useAuth } from '@/presentation/hooks/useAuth';

type MyReview = {
  id: string;
  rating: number;
  comment: string | null;
  pros: string | null;
  cons: string | null;
  start_age_month: number;
  end_age_month: number;
  created_at: string;
  products: {
    id: string;
    name: string;
    brand: string;
    category: string;
    image_url: string | null;
  };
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

function DeleteConfirmModal({
  title,
  message,
  onClose,
  onConfirm,
  loading,
}: {
  title: string;
  message: string;
  onClose: () => void;
  onConfirm: () => void;
  loading: boolean;
}) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl p-6 w-full max-w-sm">
        <h3 className="text-lg font-bold text-gray-900 mb-2">{title}</h3>
        <p className="text-gray-600 mb-6">{message}</p>
        <div className="flex gap-3">
          <Button
            variant="outline"
            className="flex-1"
            onClick={onClose}
            disabled={loading}
          >
            취소
          </Button>
          <Button
            className="flex-1 bg-red-600 hover:bg-red-700"
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? '삭제 중...' : '삭제'}
          </Button>
        </div>
      </div>
    </div>
  );
}

function EditReviewModal({
  review,
  onClose,
  onSuccess,
}: {
  review: MyReview;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [rating, setRating] = useState(review.rating);
  const [comment, setComment] = useState(review.comment || '');
  const [pros, setPros] = useState(review.pros || '');
  const [cons, setCons] = useState(review.cons || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // 별점 검증
    if (rating < 1 || rating > 5) {
      setError('별점을 선택해주세요');
      return;
    }

    // 텍스트 길이 검증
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

    setLoading(true);

    try {
      const res = await fetch(`/api/reviews/${review.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rating,
          comment: comment.trim() || null,
          pros: pros.trim() || null,
          cons: cons.trim() || null,
        }),
      });

      if (!res.ok) {
        let errorMessage = '수정에 실패했습니다';
        try {
          const data = await res.json();
          errorMessage = data.error || errorMessage;
        } catch {
          // JSON 파싱 실패 시 기본 메시지 사용
        }
        throw new Error(errorMessage);
      }

      onSuccess();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : '수정에 실패했습니다');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md my-8">
        <h3 className="text-lg font-bold text-gray-900 mb-4">리뷰 수정</h3>
        <p className="text-sm text-gray-600 mb-4">{review.products.name}</p>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">별점</label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className={`text-3xl transition ${star <= rating ? 'text-yellow-400' : 'text-gray-200'}`}
                  >
                    ★
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">장점</label>
              <textarea
                value={pros}
                onChange={(e) => setPros(e.target.value)}
                placeholder="좋았던 점을 알려주세요"
                rows={2}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-rose-500 focus:border-transparent resize-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">단점</label>
              <textarea
                value={cons}
                onChange={(e) => setCons(e.target.value)}
                placeholder="아쉬웠던 점을 알려주세요"
                rows={2}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-rose-500 focus:border-transparent resize-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">상세 리뷰</label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="자세한 사용 후기를 남겨주세요"
                rows={3}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-rose-500 focus:border-transparent resize-none"
              />
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
          </div>
          <div className="flex gap-3 mt-6">
            <Button type="button" variant="outline" className="flex-1" onClick={onClose}>
              취소
            </Button>
            <Button type="submit" className="flex-1" disabled={loading}>
              {loading ? '수정 중...' : '수정하기'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

function AddChildModal({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) {
  const [nickname, setNickname] = useState('');
  const [birthMonth, setBirthMonth] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // 닉네임 검증
    const trimmedNickname = nickname.trim();
    if (!trimmedNickname) {
      setError('아이 이름을 입력해주세요');
      return;
    }

    if (trimmedNickname.length < 1 || trimmedNickname.length > 20) {
      setError('아이 이름은 1~20자 이내로 입력해주세요');
      return;
    }

    // 생년월 검증
    if (!birthMonth) {
      setError('생년월을 선택해주세요');
      return;
    }

    const birthDate = new Date(`${birthMonth}-01`);
    const today = new Date();

    if (isNaN(birthDate.getTime())) {
      setError('올바른 생년월을 입력해주세요');
      return;
    }

    if (birthDate > today) {
      setError('생년월은 미래 날짜일 수 없습니다');
      return;
    }

    // 144개월(12년) 이전 출생은 제한
    const minDate = new Date();
    minDate.setMonth(minDate.getMonth() - 144);
    if (birthDate < minDate) {
      setError('12세 이하의 아이만 등록할 수 있습니다');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/children', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nickname: trimmedNickname, birthMonth: `${birthMonth}-01` }),
      });

      if (!res.ok) {
        let errorMessage = '등록에 실패했습니다';
        try {
          const data = await res.json();
          errorMessage = data.error || errorMessage;
        } catch {
          // JSON 파싱 실패 시 기본 메시지 사용
        }
        throw new Error(errorMessage);
      }

      onSuccess();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : '등록에 실패했습니다');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md">
        <h3 className="text-lg font-bold text-gray-900 mb-4">아이 등록</h3>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                아이 이름 (별명)
              </label>
              <input
                type="text"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder="예: 우리 첫째"
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-rose-500 focus:border-transparent"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                생년월
              </label>
              <input
                type="month"
                value={birthMonth}
                onChange={(e) => setBirthMonth(e.target.value)}
                max={new Date().toISOString().slice(0, 7)}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-rose-500 focus:border-transparent"
                required
              />
            </div>
            {error && (
              <p className="text-sm text-red-600">{error}</p>
            )}
          </div>
          <div className="flex gap-3 mt-6">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={onClose}
            >
              취소
            </Button>
            <Button type="submit" className="flex-1" disabled={loading}>
              {loading ? '등록 중...' : '등록하기'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

function formatAge(months: number): string {
  if (months < 12) return `${months}개월`;
  const years = Math.floor(months / 12);
  const remainingMonths = months % 12;
  if (remainingMonths === 0) return `${years}세`;
  return `${years}세 ${remainingMonths}개월`;
}

export default function MyPage() {
  const { user, children, loading, signOut, refreshChildren } = useAuth();
  const [showAddChild, setShowAddChild] = useState(false);
  const [myReviews, setMyReviews] = useState<MyReview[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [editingReview, setEditingReview] = useState<MyReview | null>(null);
  const [deletingReview, setDeletingReview] = useState<MyReview | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchMyReviews = useCallback(async () => {
    setReviewsLoading(true);
    try {
      const res = await fetch('/api/reviews/my');
      if (res.ok) {
        const data = await res.json();
        setMyReviews(data.reviews || []);
      }
    } catch (error) {
      console.error('Failed to fetch reviews:', error);
    } finally {
      setReviewsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user) {
      fetchMyReviews();
    }
  }, [user, fetchMyReviews]);

  const handleDeleteReview = async () => {
    if (!deletingReview) return;
    setDeleteLoading(true);
    try {
      const res = await fetch(`/api/reviews/${deletingReview.id}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setMyReviews((prev) => prev.filter((r) => r.id !== deletingReview.id));
        setDeletingReview(null);
      } else {
        const data = await res.json();
        alert(data.error || '삭제에 실패했습니다');
      }
    } catch {
      alert('삭제에 실패했습니다');
    } finally {
      setDeleteLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 pb-20 md:pb-0">
        <Header />
        <main className="max-w-4xl mx-auto px-4 py-8">
          <Card>
            <CardContent className="text-center py-12">
              <div className="animate-pulse">
                <div className="w-16 h-16 bg-gray-200 rounded-full mx-auto mb-4" />
                <div className="h-4 bg-gray-200 rounded w-32 mx-auto" />
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 pb-20 md:pb-0">
        <Header />
        <main className="max-w-4xl mx-auto px-4 py-8">
          <Card>
            <CardContent className="text-center py-12">
              <span className="text-5xl mb-4 block">👤</span>
              <h2 className="text-xl font-bold text-gray-900 mb-2">
                로그인이 필요해요
              </h2>
              <p className="text-gray-600 mb-6">
                리뷰를 남기고, 내 아이 정보를 등록해보세요.
              </p>
              <Link href="/login">
                <Button size="lg">로그인하기</Button>
              </Link>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20 md:pb-0">
      <Header />
      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* 프로필 섹션 */}
        <Card className="mb-6">
          <CardContent className="flex items-center gap-4">
            <div className="w-16 h-16 bg-rose-100 rounded-full flex items-center justify-center">
              <span className="text-2xl">👤</span>
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">{user.nickname}님</h2>
              <p className="text-gray-500">{user.email}</p>
            </div>
          </CardContent>
        </Card>

        {/* 내 아이 섹션 */}
        <section className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-900">내 아이</h2>
            <Button variant="outline" size="sm" onClick={() => setShowAddChild(true)}>
              + 아이 추가
            </Button>
          </div>

          {children.length === 0 ? (
            <Card>
              <CardContent className="text-center py-8">
                <span className="text-4xl mb-3 block">👶</span>
                <p className="text-gray-600 mb-4">
                  아이 정보를 등록하면<br />
                  월령에 맞는 제품을 추천받을 수 있어요.
                </p>
                <Button variant="secondary" onClick={() => setShowAddChild(true)}>
                  아이 등록하기
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-3">
              {children.map((child) => (
                <Card key={child.id}>
                  <CardContent className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                      <span className="text-xl">👶</span>
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900">{child.nickname}</p>
                      <p className="text-sm text-gray-500">
                        {formatAge(child.ageInMonths)} ({new Date(child.birth_month).toLocaleDateString('ko-KR', { year: 'numeric', month: 'long' })} 출생)
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>

        {/* 내 리뷰 섹션 */}
        <section className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-900">
              내가 쓴 리뷰 {myReviews.length > 0 && <span className="text-rose-600">({myReviews.length})</span>}
            </h2>
          </div>

          {reviewsLoading ? (
            <Card>
              <CardContent className="py-8">
                <div className="animate-pulse space-y-4">
                  <div className="h-16 bg-gray-200 rounded" />
                  <div className="h-16 bg-gray-200 rounded" />
                </div>
              </CardContent>
            </Card>
          ) : myReviews.length === 0 ? (
            <Card>
              <CardContent className="text-center py-8">
                <span className="text-4xl mb-3 block">📝</span>
                <p className="text-gray-600 mb-4">
                  아직 작성한 리뷰가 없어요.
                </p>
                <Link href="/products">
                  <Button variant="secondary">리뷰 쓰러 가기</Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {myReviews.map((review) => (
                <Card key={review.id}>
                  <CardContent className="p-4">
                    <Link href={`/products/${review.products.id}`}>
                      <div className="flex gap-4">
                        <div className="relative w-16 h-16 bg-gray-100 rounded-xl flex-shrink-0 flex items-center justify-center overflow-hidden">
                          {review.products.image_url ? (
                            <Image
                              src={review.products.image_url}
                              alt={review.products.name}
                              fill
                              sizes="64px"
                              className="object-cover"
                            />
                          ) : (
                            <span className="text-2xl">
                              {CATEGORY_EMOJI[review.products.category] || '📦'}
                            </span>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs text-rose-600 font-medium">{review.products.brand}</p>
                          <p className="font-medium text-gray-900 truncate">{review.products.name}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <div className="flex">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <span
                                  key={star}
                                  className={`text-xs ${star <= review.rating ? 'text-yellow-400' : 'text-gray-200'}`}
                                >
                                  ★
                                </span>
                              ))}
                            </div>
                            <span className="text-xs text-gray-500">
                              {review.start_age_month}~{review.end_age_month}개월 사용
                            </span>
                          </div>
                          <p className="text-xs text-gray-400 mt-1">{formatDate(review.created_at)}</p>
                        </div>
                      </div>
                    </Link>
                    {review.comment && (
                      <p className="text-sm text-gray-600 mt-3 line-clamp-2">{review.comment}</p>
                    )}
                    <div className="flex gap-2 mt-3 pt-3 border-t border-gray-100">
                      <button
                        onClick={() => setEditingReview(review)}
                        className="text-sm text-gray-600 hover:text-rose-600 transition"
                      >
                        수정
                      </button>
                      <span className="text-gray-300">|</span>
                      <button
                        onClick={() => setDeletingReview(review)}
                        className="text-sm text-gray-600 hover:text-red-600 transition"
                      >
                        삭제
                      </button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>

        {/* 메뉴 */}
        <section>
          <Card>
            <div className="divide-y divide-gray-100">
              <Link href="/my/bookmarks" className="block px-5 py-4 hover:bg-gray-50 transition">
                <div className="flex items-center justify-between">
                  <span className="text-gray-900">북마크한 제품</span>
                  <span className="text-gray-400">→</span>
                </div>
              </Link>
              <Link href="/my/settings" className="block px-5 py-4 hover:bg-gray-50 transition">
                <div className="flex items-center justify-between">
                  <span className="text-gray-900">설정</span>
                  <span className="text-gray-400">→</span>
                </div>
              </Link>
              <button
                onClick={signOut}
                className="w-full px-5 py-4 hover:bg-gray-50 transition text-left"
              >
                <span className="text-red-600">로그아웃</span>
              </button>
            </div>
          </Card>
        </section>
      </main>

      {showAddChild && (
        <AddChildModal
          onClose={() => setShowAddChild(false)}
          onSuccess={() => refreshChildren()}
        />
      )}

      {editingReview && (
        <EditReviewModal
          review={editingReview}
          onClose={() => setEditingReview(null)}
          onSuccess={fetchMyReviews}
        />
      )}

      {deletingReview && (
        <DeleteConfirmModal
          title="리뷰 삭제"
          message="이 리뷰를 삭제하시겠습니까? 삭제된 리뷰는 복구할 수 없습니다."
          onClose={() => setDeletingReview(null)}
          onConfirm={handleDeleteReview}
          loading={deleteLoading}
        />
      )}
    </div>
  );
}
