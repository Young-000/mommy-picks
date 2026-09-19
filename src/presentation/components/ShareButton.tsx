'use client';

import { useState } from 'react';

interface ShareButtonProps {
  url?: string;
  title: string;
  description?: string;
  imageUrl?: string;
  productId?: string;
}

interface ShareOption {
  name: string;
  icon: string;
  color: string;
  action: () => void;
}

export default function ShareButton({
  url,
  title,
  description,
  imageUrl,
  productId: _productId,
}: ShareButtonProps) {
  void _productId; // For future use (analytics tracking)
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const shareUrl = url || (typeof window !== 'undefined' ? window.location.href : '');
  const shareText = `${title}${description ? ` - ${description}` : ''}`;

  // 네이티브 공유 API 지원 여부
  const canNativeShare = typeof navigator !== 'undefined' && navigator.share;

  // 카카오톡 공유
  const shareKakao = () => {
    if (typeof window === 'undefined') return;

    // 카카오 SDK 초기화 확인
    const Kakao = (window as unknown as { Kakao?: KakaoSDK }).Kakao;
    if (!Kakao?.isInitialized()) {
      // 카카오 앱키가 없으면 URL 공유로 대체
      const kakaoUrl = `https://story.kakao.com/share?url=${encodeURIComponent(shareUrl)}`;
      window.open(kakaoUrl, '_blank', 'width=600,height=400');
      return;
    }

    Kakao.Share.sendDefault({
      objectType: 'feed',
      content: {
        title,
        description: description || '엄마들의 육아용품 바이블, Mommy Picks에서 확인하세요!',
        imageUrl: imageUrl || 'https://mommypicks.kr/og-image.png',
        link: {
          mobileWebUrl: shareUrl,
          webUrl: shareUrl,
        },
      },
      buttons: [
        {
          title: '자세히 보기',
          link: {
            mobileWebUrl: shareUrl,
            webUrl: shareUrl,
          },
        },
      ],
    });

    setIsOpen(false);
  };

  // 트위터/X 공유
  const shareTwitter = () => {
    const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`;
    window.open(twitterUrl, '_blank', 'width=600,height=400');
    setIsOpen(false);
  };

  // 페이스북 공유
  const shareFacebook = () => {
    const fbUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}&quote=${encodeURIComponent(shareText)}`;
    window.open(fbUrl, '_blank', 'width=600,height=400');
    setIsOpen(false);
  };

  // 네이버 블로그 공유
  const shareNaver = () => {
    const naverUrl = `https://share.naver.com/web/shareView?url=${encodeURIComponent(shareUrl)}&title=${encodeURIComponent(title)}`;
    window.open(naverUrl, '_blank', 'width=600,height=400');
    setIsOpen(false);
  };

  // URL 복사
  const copyUrl = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // 폴백: 구형 브라우저
      const textarea = document.createElement('textarea');
      textarea.value = shareUrl;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
    setIsOpen(false);
  };

  // 네이티브 공유
  const nativeShare = async () => {
    if (!canNativeShare) return;

    try {
      await navigator.share({
        title,
        text: description || title,
        url: shareUrl,
      });
    } catch (error) {
      // 사용자가 취소한 경우 무시
      if ((error as Error).name !== 'AbortError') {
        console.error('Share error:', error);
      }
    }
  };

  const shareOptions: ShareOption[] = [
    {
      name: '카카오톡',
      icon: '💬',
      color: 'bg-yellow-400 hover:bg-yellow-500',
      action: shareKakao,
    },
    {
      name: '네이버',
      icon: '📗',
      color: 'bg-green-500 hover:bg-green-600',
      action: shareNaver,
    },
    {
      name: '페이스북',
      icon: '👤',
      color: 'bg-blue-600 hover:bg-blue-700',
      action: shareFacebook,
    },
    {
      name: 'X (트위터)',
      icon: '𝕏',
      color: 'bg-black hover:bg-gray-800',
      action: shareTwitter,
    },
    {
      name: copied ? '복사됨!' : 'URL 복사',
      icon: copied ? '✓' : '🔗',
      color: copied ? 'bg-green-500' : 'bg-gray-500 hover:bg-gray-600',
      action: copyUrl,
    },
  ];

  return (
    <div className="relative">
      {/* 공유 버튼 */}
      <button
        onClick={() => (canNativeShare ? nativeShare() : setIsOpen(!isOpen))}
        className="flex items-center gap-2 px-4 py-2 text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
        aria-label="공유하기"
      >
        <svg
          className="w-5 h-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
          />
        </svg>
        <span className="text-sm font-medium">공유</span>
      </button>

      {/* 공유 옵션 드롭다운 (네이티브 공유 미지원 시) */}
      {isOpen && !canNativeShare && (
        <>
          {/* 배경 오버레이 */}
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />

          {/* 드롭다운 메뉴 */}
          <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-200 z-50 overflow-hidden">
            <div className="p-2">
              <p className="text-xs text-gray-500 px-2 py-1 mb-1">공유하기</p>
              {shareOptions.map((option) => (
                <button
                  key={option.name}
                  onClick={option.action}
                  className="w-full flex items-center gap-3 px-3 py-2 text-left text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <span
                    className={`w-8 h-8 flex items-center justify-center rounded-full text-white ${option.color}`}
                  >
                    {option.icon}
                  </span>
                  <span className="text-sm">{option.name}</span>
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// 카카오 SDK 타입 정의
interface KakaoSDK {
  isInitialized: () => boolean;
  Share: {
    sendDefault: (options: {
      objectType: string;
      content: {
        title: string;
        description: string;
        imageUrl: string;
        link: { mobileWebUrl: string; webUrl: string };
      };
      buttons: Array<{
        title: string;
        link: { mobileWebUrl: string; webUrl: string };
      }>;
    }) => void;
  };
}
