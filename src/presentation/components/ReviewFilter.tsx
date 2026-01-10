'use client';

import { useState } from 'react';
import { Button } from './Button';

interface ReviewFilterProps {
  onFilterChange: (filters: ReviewFilters) => void;
  totalCount?: number;
}

export interface ReviewFilters {
  minRating?: number;
  sortBy: 'date_desc' | 'date_asc' | 'rating_desc' | 'rating_asc';
  ageMin?: number;
  ageMax?: number;
}

const AGE_GROUPS = [
  { label: '전체', min: undefined, max: undefined },
  { label: '0-6개월', min: 0, max: 6 },
  { label: '6-12개월', min: 6, max: 12 },
  { label: '1-2세', min: 12, max: 24 },
  { label: '2-3세', min: 24, max: 36 },
  { label: '3세 이상', min: 36, max: undefined },
];

const SORT_OPTIONS = [
  { value: 'date_desc', label: '최신순' },
  { value: 'date_asc', label: '오래된순' },
  { value: 'rating_desc', label: '별점 높은순' },
  { value: 'rating_asc', label: '별점 낮은순' },
];

export function ReviewFilter({ onFilterChange, totalCount }: ReviewFilterProps) {
  const [filters, setFilters] = useState<ReviewFilters>({
    sortBy: 'date_desc',
  });
  const [isExpanded, setIsExpanded] = useState(false);

  const updateFilters = (newFilters: Partial<ReviewFilters>) => {
    const updated = { ...filters, ...newFilters };
    setFilters(updated);
    onFilterChange(updated);
  };

  const resetFilters = () => {
    const defaultFilters: ReviewFilters = { sortBy: 'date_desc' };
    setFilters(defaultFilters);
    onFilterChange(defaultFilters);
  };

  const hasActiveFilters = filters.minRating || filters.ageMin !== undefined || filters.ageMax !== undefined;

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 mb-4">
      {/* 헤더 */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-gray-700 font-medium">
            리뷰 {totalCount !== undefined && `(${totalCount}개)`}
          </span>
          {hasActiveFilters && (
            <span className="bg-blue-100 text-blue-700 text-xs px-2 py-0.5 rounded-full">
              필터 적용중
            </span>
          )}
        </div>
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1"
        >
          <svg
            className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
          필터
        </button>
      </div>

      {/* 정렬 (항상 표시) */}
      <div className="flex gap-2 flex-wrap">
        {SORT_OPTIONS.map((option) => (
          <button
            key={option.value}
            onClick={() => updateFilters({ sortBy: option.value as ReviewFilters['sortBy'] })}
            className={`px-3 py-1.5 text-sm rounded-full transition ${
              filters.sortBy === option.value
                ? 'bg-gray-900 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      {/* 확장된 필터 */}
      {isExpanded && (
        <div className="mt-4 pt-4 border-t border-gray-100 space-y-4">
          {/* 별점 필터 */}
          <div>
            <p className="text-sm text-gray-600 mb-2">별점</p>
            <div className="flex gap-2">
              <button
                onClick={() => updateFilters({ minRating: undefined })}
                className={`px-3 py-1.5 text-sm rounded-lg ${
                  !filters.minRating
                    ? 'bg-yellow-100 text-yellow-700 border border-yellow-300'
                    : 'bg-gray-100 text-gray-600'
                }`}
              >
                전체
              </button>
              {[5, 4, 3].map((rating) => (
                <button
                  key={rating}
                  onClick={() => updateFilters({ minRating: rating })}
                  className={`px-3 py-1.5 text-sm rounded-lg flex items-center gap-1 ${
                    filters.minRating === rating
                      ? 'bg-yellow-100 text-yellow-700 border border-yellow-300'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  <span className="text-yellow-500">★</span>
                  {rating}점 이상
                </button>
              ))}
            </div>
          </div>

          {/* 연령대 필터 */}
          <div>
            <p className="text-sm text-gray-600 mb-2">사용 연령대</p>
            <div className="flex gap-2 flex-wrap">
              {AGE_GROUPS.map((group) => (
                <button
                  key={group.label}
                  onClick={() => updateFilters({ ageMin: group.min, ageMax: group.max })}
                  className={`px-3 py-1.5 text-sm rounded-lg ${
                    filters.ageMin === group.min && filters.ageMax === group.max
                      ? 'bg-blue-100 text-blue-700 border border-blue-300'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {group.label}
                </button>
              ))}
            </div>
          </div>

          {/* 리셋 버튼 */}
          {hasActiveFilters && (
            <div className="pt-2">
              <Button variant="outline" size="sm" onClick={resetFilters}>
                필터 초기화
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
