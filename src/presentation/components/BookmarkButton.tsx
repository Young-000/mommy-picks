'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/presentation/hooks/useAuth';

type BookmarkButtonProps = {
  productId: string;
  className?: string;
};

export function BookmarkButton({ productId, className = '' }: BookmarkButtonProps) {
  const { user } = useAuth();
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [loading, setLoading] = useState(false);

  const checkBookmarkStatus = useCallback(async () => {
    try {
      const res = await fetch(`/api/bookmarks/${productId}`);
      if (res.ok) {
        const data = await res.json();
        setIsBookmarked(data.isBookmarked);
      }
    } catch (error) {
      console.error('Failed to check bookmark status:', error);
    }
  }, [productId]);

  useEffect(() => {
    if (user) {
      checkBookmarkStatus();
    }
  }, [user, checkBookmarkStatus]);

  const toggleBookmark = async () => {
    if (!user) {
      window.location.href = '/login';
      return;
    }

    setLoading(true);
    try {
      if (isBookmarked) {
        const res = await fetch(`/api/bookmarks/${productId}`, {
          method: 'DELETE',
        });
        if (res.ok) {
          setIsBookmarked(false);
        }
      } else {
        const res = await fetch('/api/bookmarks', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ productId }),
        });
        if (res.ok) {
          setIsBookmarked(true);
        }
      }
    } catch (error) {
      console.error('Failed to toggle bookmark:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={toggleBookmark}
      disabled={loading}
      className={`flex items-center justify-center transition ${className}`}
      aria-label={isBookmarked ? '북마크 해제' : '북마크 추가'}
    >
      {loading ? (
        <span className="text-gray-400">...</span>
      ) : (
        <span className={`text-2xl ${isBookmarked ? 'text-rose-500' : 'text-gray-300 hover:text-rose-400'}`}>
          {isBookmarked ? '♥' : '♡'}
        </span>
      )}
    </button>
  );
}
