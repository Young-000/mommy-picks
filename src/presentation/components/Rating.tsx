'use client';

import { useState } from 'react';

interface RatingProps {
  value: number;
  onChange?: (value: number) => void;
  readonly?: boolean;
  size?: 'sm' | 'md' | 'lg';
  showValue?: boolean;
}

export function Rating({ value, onChange, readonly = false, size = 'md', showValue = false }: RatingProps) {
  const [hoverValue, setHoverValue] = useState<number | null>(null);

  const sizes = {
    sm: 'text-xl',
    md: 'text-3xl',
    lg: 'text-4xl',
  };

  const displayValue = hoverValue ?? value;

  return (
    <div className="flex items-center gap-2">
      <div className="flex gap-1" role="radiogroup" aria-label="별점 선택">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            disabled={readonly}
            onClick={() => onChange?.(star)}
            onMouseEnter={() => !readonly && setHoverValue(star)}
            onMouseLeave={() => setHoverValue(null)}
            aria-label={`${star}점`}
            aria-checked={star === value}
            role="radio"
            className={`${sizes[size]} transition-transform ${
              !readonly ? 'hover:scale-110 cursor-pointer' : 'cursor-default'
            }`}
          >
            {star <= displayValue ? '★' : '☆'}
          </button>
        ))}
      </div>
      {showValue && (
        <span className="text-lg font-semibold text-gray-700" aria-live="polite">
          {value.toFixed(1)}
        </span>
      )}
    </div>
  );
}
