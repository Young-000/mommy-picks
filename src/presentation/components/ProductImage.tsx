'use client';

import Image from 'next/image';
import { useState } from 'react';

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

interface ProductImageProps {
  src: string | null | undefined;
  alt: string;
  category?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  priority?: boolean;
}

const sizeConfig = {
  sm: { container: 'w-12 h-12', emoji: 'text-lg', imgSize: 48 },
  md: { container: 'w-16 h-16', emoji: 'text-2xl', imgSize: 64 },
  lg: { container: 'w-20 h-20', emoji: 'text-3xl', imgSize: 80 },
  xl: { container: 'w-full aspect-square', emoji: 'text-6xl', imgSize: 400 },
};

export function ProductImage({
  src,
  alt,
  category = 'etc',
  size = 'md',
  className = '',
  priority = false,
}: ProductImageProps) {
  const [hasError, setHasError] = useState(false);
  const config = sizeConfig[size];
  const emoji = CATEGORY_EMOJI[category] || '📦';

  const containerClass = `${config.container} bg-gray-100 rounded-xl flex-shrink-0 flex items-center justify-center overflow-hidden ${className}`;

  if (!src || hasError) {
    return (
      <div className={containerClass}>
        <span className={config.emoji}>{emoji}</span>
      </div>
    );
  }

  // 외부 URL인지 확인
  const isExternal = src.startsWith('http://') || src.startsWith('https://');

  // xl 사이즈는 fill 속성 사용
  if (size === 'xl') {
    return (
      <div className={`relative ${config.container} bg-gray-100 rounded-xl overflow-hidden ${className}`}>
        <Image
          src={src}
          alt={alt}
          fill
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-cover"
          onError={() => setHasError(true)}
          priority={priority}
          unoptimized={isExternal}
        />
      </div>
    );
  }

  return (
    <div className={containerClass}>
      <Image
        src={src}
        alt={alt}
        width={config.imgSize}
        height={config.imgSize}
        className="w-full h-full object-cover"
        onError={() => setHasError(true)}
        priority={priority}
        unoptimized={isExternal}
      />
    </div>
  );
}
