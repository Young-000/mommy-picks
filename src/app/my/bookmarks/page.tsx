'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Header } from '@/presentation/components/Header';
import { Card, CardContent } from '@/presentation/components/Card';
import { Button } from '@/presentation/components/Button';
import { useAuth } from '@/presentation/hooks/useAuth';

type BookmarkedProduct = {
  id: string;
  created_at: string;
  products: {
    id: string;
    name: string;
    brand: string;
    category: string;
    image_url: string | null;
    recommended_age_start: number | null;
    recommended_age_end: number | null;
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

function formatAgeRange(start: number | null, end: number | null): string {
  if (start === null && end === null) return '전 연령';
  if (start === null) return `~${end}개월`;
  if (end === null) return `${start}개월~`;
  return `${start}~${end}개월`;
}

export default function BookmarksPage() {
  const { user, loading: authLoading } = useAuth();
  const [bookmarks, setBookmarks] = useState<BookmarkedProduct[]>([]);
  const [loading, setLoading] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      fetchBookmarks();
    }
  }, [user]);

  const fetchBookmarks = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/bookmarks');
      if (res.ok) {
        const data = await res.json();
        setBookmarks(data.bookmarks || []);
      }
    } catch (error) {
      console.error('Failed to fetch bookmarks:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveBookmark = async (productId: string) => {
    setRemovingId(productId);
    try {
      const res = await fetch(`/api/bookmarks/${productId}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setBookmarks((prev) => prev.filter((b) => b.products.id !== productId));
      }
    } catch (error) {
      console.error('Failed to remove bookmark:', error);
    } finally {
      setRemovingId(null);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-50 pb-20 md:pb-0">
        <Header />
        <main className="max-w-4xl mx-auto px-4 py-8">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded w-32" />
            <div className="h-32 bg-gray-200 rounded-2xl" />
            <div className="h-32 bg-gray-200 rounded-2xl" />
          </div>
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
              <span className="text-5xl mb-4 block">🔒</span>
              <h2 className="text-xl font-bold text-gray-900 mb-2">
                로그인이 필요해요
              </h2>
              <p className="text-gray-600 mb-6">
                북마크한 제품을 확인하려면 로그인해주세요.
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
        <div className="flex items-center gap-2 mb-6">
          <Link href="/my" className="text-gray-400 hover:text-gray-600">
            ← 마이페이지
          </Link>
        </div>

        <h1 className="text-2xl font-bold text-gray-900 mb-6">
          북마크한 제품 {bookmarks.length > 0 && <span className="text-rose-600">({bookmarks.length})</span>}
        </h1>

        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Card key={i}>
                <CardContent className="py-6">
                  <div className="animate-pulse flex gap-4">
                    <div className="w-20 h-20 bg-gray-200 rounded-xl" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-gray-200 rounded w-20" />
                      <div className="h-5 bg-gray-200 rounded w-48" />
                      <div className="h-4 bg-gray-200 rounded w-24" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : bookmarks.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <span className="text-5xl mb-4 block">📚</span>
              <h2 className="text-lg font-bold text-gray-900 mb-2">
                북마크한 제품이 없어요
              </h2>
              <p className="text-gray-600 mb-6">
                마음에 드는 제품을 북마크해두면<br />
                나중에 쉽게 찾을 수 있어요.
              </p>
              <Link href="/products">
                <Button variant="secondary">제품 둘러보기</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {bookmarks.map((bookmark) => (
              <Card key={bookmark.id}>
                <CardContent className="p-4">
                  <div className="flex gap-4">
                    <Link href={`/products/${bookmark.products.id}`}>
                      <div className="relative w-20 h-20 bg-gray-100 rounded-xl flex-shrink-0 flex items-center justify-center overflow-hidden">
                        {bookmark.products.image_url ? (
                          <Image
                            src={bookmark.products.image_url}
                            alt={bookmark.products.name}
                            fill
                            sizes="80px"
                            className="object-cover"
                          />
                        ) : (
                          <span className="text-3xl">
                            {CATEGORY_EMOJI[bookmark.products.category] || '📦'}
                          </span>
                        )}
                      </div>
                    </Link>
                    <div className="flex-1 min-w-0">
                      <Link href={`/products/${bookmark.products.id}`}>
                        <p className="text-xs text-rose-600 font-medium">{bookmark.products.brand}</p>
                        <p className="font-semibold text-gray-900 line-clamp-2">{bookmark.products.name}</p>
                        <p className="text-sm text-gray-500 mt-1">
                          {formatAgeRange(bookmark.products.recommended_age_start, bookmark.products.recommended_age_end)}
                        </p>
                      </Link>
                      <button
                        onClick={() => handleRemoveBookmark(bookmark.products.id)}
                        disabled={removingId === bookmark.products.id}
                        className="mt-2 text-sm text-gray-500 hover:text-red-600 transition"
                      >
                        {removingId === bookmark.products.id ? '삭제 중...' : '북마크 해제'}
                      </button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
