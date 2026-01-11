'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { POPULAR_CHARACTERS, AGE_GROUPS } from '@/lib/supabase';

// 아이콘 컴포넌트들
const SearchIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
  </svg>
);

const MenuIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
  </svg>
);

const CloseIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
  </svg>
);

const ChevronDownIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
  </svg>
);

// 카테고리 데이터
const CATEGORIES = [
  { id: 'toy', name: '장난감', emoji: '🧸' },
  { id: 'book', name: '책/교구', emoji: '📚' },
  { id: 'feeding', name: '수유용품', emoji: '🍼' },
  { id: 'diaper', name: '기저귀', emoji: '👶' },
  { id: 'stroller', name: '유모차', emoji: '🚼' },
  { id: 'furniture', name: '가구', emoji: '🪑' },
];

export default function Navigation() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // 검색 자동완성 (인기 검색어)
  const popularSearches = [
    '뽀로로 피아노', '핑크퐁 사운드북', '레고 듀플로',
    '타요 자동차', '콩순이 인형', '아기상어 장난감'
  ];

  // 검색 실행
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setIsSearchFocused(false);
    }
  };

  // 자동완성 클릭
  const handleSuggestionClick = (suggestion: string) => {
    setSearchQuery(suggestion);
    router.push(`/search?q=${encodeURIComponent(suggestion)}`);
    setIsSearchFocused(false);
  };

  // 외부 클릭 시 드롭다운 닫기
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setIsSearchFocused(false);
      }
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setActiveDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-gray-100 shadow-sm">
      {/* 상단 바 */}
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* 로고 */}
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <span className="text-2xl">🍼</span>
            <span className="font-bold text-xl text-gray-900 hidden sm:block">
              베이비픽
            </span>
          </Link>

          {/* 검색바 - 데스크톱 */}
          <div ref={searchRef} className="hidden md:block flex-1 max-w-xl mx-8 relative">
            <form onSubmit={handleSearch}>
              <div className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => setIsSearchFocused(true)}
                  placeholder="캐릭터, 제품명으로 검색 (예: 뽀로로 피아노)"
                  className="w-full pl-4 pr-12 py-3 bg-gray-50 border border-gray-200 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all"
                />
                <button
                  type="submit"
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-pink-500 text-white rounded-full hover:bg-pink-600 transition-colors"
                >
                  <SearchIcon />
                </button>
              </div>
            </form>

            {/* 검색 자동완성 드롭다운 */}
            {isSearchFocused && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
                <div className="p-4">
                  <p className="text-xs text-gray-500 mb-2">인기 검색어</p>
                  <div className="flex flex-wrap gap-2">
                    {popularSearches.map((term) => (
                      <button
                        key={term}
                        onClick={() => handleSuggestionClick(term)}
                        className="px-3 py-1.5 bg-gray-100 hover:bg-pink-100 text-gray-700 hover:text-pink-600 rounded-full text-sm transition-colors"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* 우측 메뉴 */}
          <div className="flex items-center gap-4">
            {/* 모바일 검색 버튼 */}
            <button
              className="md:hidden p-2 text-gray-600 hover:text-pink-500"
              onClick={() => setIsSearchFocused(!isSearchFocused)}
            >
              <SearchIcon />
            </button>

            {/* 모바일 메뉴 버튼 */}
            <button
              className="md:hidden p-2 text-gray-600"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <CloseIcon /> : <MenuIcon />}
            </button>
          </div>
        </div>
      </div>

      {/* 카테고리 네비게이션 - 데스크톱 */}
      <div className="hidden md:block border-t border-gray-50 bg-gray-50/50" ref={dropdownRef}>
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center gap-1 h-12">
            {/* 캐릭터별 드롭다운 */}
            <div className="relative">
              <button
                onClick={() => setActiveDropdown(activeDropdown === 'character' ? null : 'character')}
                className={`flex items-center gap-1 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  activeDropdown === 'character' ? 'bg-pink-100 text-pink-600' : 'hover:bg-gray-100 text-gray-700'
                }`}
              >
                <span>🎭</span>
                캐릭터별
                <ChevronDownIcon />
              </button>

              {activeDropdown === 'character' && (
                <div className="absolute top-full left-0 mt-1 w-80 bg-white rounded-xl shadow-lg border border-gray-100 p-4 z-50">
                  <p className="text-xs text-gray-500 mb-3">인기 캐릭터</p>
                  <div className="grid grid-cols-3 gap-2">
                    {POPULAR_CHARACTERS.slice(0, 12).map((char) => (
                      <Link
                        key={char.name_en}
                        href={`/character/${char.name_en}`}
                        onClick={() => setActiveDropdown(null)}
                        className="px-3 py-2 text-sm text-gray-700 hover:bg-pink-50 hover:text-pink-600 rounded-lg transition-colors text-center"
                      >
                        {char.name}
                      </Link>
                    ))}
                  </div>
                  <Link
                    href="/characters"
                    className="block mt-3 pt-3 border-t text-center text-sm text-pink-500 hover:text-pink-600"
                  >
                    전체 캐릭터 보기 →
                  </Link>
                </div>
              )}
            </div>

            {/* 연령별 드롭다운 */}
            <div className="relative">
              <button
                onClick={() => setActiveDropdown(activeDropdown === 'age' ? null : 'age')}
                className={`flex items-center gap-1 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  activeDropdown === 'age' ? 'bg-pink-100 text-pink-600' : 'hover:bg-gray-100 text-gray-700'
                }`}
              >
                <span>👶</span>
                연령별
                <ChevronDownIcon />
              </button>

              {activeDropdown === 'age' && (
                <div className="absolute top-full left-0 mt-1 w-64 bg-white rounded-xl shadow-lg border border-gray-100 p-4 z-50">
                  {AGE_GROUPS.map((age) => (
                    <Link
                      key={age.id}
                      href={`/age/${age.id}`}
                      onClick={() => setActiveDropdown(null)}
                      className="flex justify-between items-center px-3 py-2 text-sm text-gray-700 hover:bg-pink-50 hover:text-pink-600 rounded-lg transition-colors"
                    >
                      <span>{age.name}</span>
                      <span className="text-gray-400 text-xs">{age.range}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* 카테고리 링크들 */}
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.id}
                href={`/category/${cat.id}`}
                className="flex items-center gap-1 px-4 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-100 transition-colors"
              >
                <span>{cat.emoji}</span>
                {cat.name}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* 모바일 검색바 */}
      {isSearchFocused && (
        <div className="md:hidden absolute top-full left-0 right-0 bg-white border-b shadow-lg p-4">
          <form onSubmit={handleSearch}>
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="검색어를 입력하세요"
                className="w-full pl-4 pr-12 py-3 bg-gray-50 border border-gray-200 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-pink-500"
                autoFocus
              />
              <button
                type="submit"
                className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-pink-500 text-white rounded-full"
              >
                <SearchIcon />
              </button>
            </div>
          </form>
          <div className="mt-3 flex flex-wrap gap-2">
            {popularSearches.slice(0, 4).map((term) => (
              <button
                key={term}
                onClick={() => handleSuggestionClick(term)}
                className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-xs"
              >
                {term}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 모바일 메뉴 */}
      {isMobileMenuOpen && (
        <div className="md:hidden absolute top-full left-0 right-0 bg-white border-b shadow-lg">
          <div className="p-4 space-y-4">
            {/* 캐릭터별 */}
            <div>
              <p className="text-xs text-gray-500 mb-2 px-2">🎭 캐릭터별</p>
              <div className="grid grid-cols-3 gap-1">
                {POPULAR_CHARACTERS.slice(0, 6).map((char) => (
                  <Link
                    key={char.name_en}
                    href={`/character/${char.name_en}`}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="px-3 py-2 text-sm text-gray-700 hover:bg-pink-50 rounded-lg text-center"
                  >
                    {char.name}
                  </Link>
                ))}
              </div>
            </div>

            {/* 연령별 */}
            <div>
              <p className="text-xs text-gray-500 mb-2 px-2">👶 연령별</p>
              <div className="flex flex-wrap gap-2">
                {AGE_GROUPS.map((age) => (
                  <Link
                    key={age.id}
                    href={`/age/${age.id}`}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="px-3 py-1.5 bg-gray-100 text-sm text-gray-700 rounded-full"
                  >
                    {age.name}
                  </Link>
                ))}
              </div>
            </div>

            {/* 카테고리 */}
            <div>
              <p className="text-xs text-gray-500 mb-2 px-2">📦 카테고리</p>
              <div className="grid grid-cols-3 gap-1">
                {CATEGORIES.map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/category/${cat.id}`}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center justify-center gap-1 px-3 py-2 text-sm text-gray-700 hover:bg-pink-50 rounded-lg"
                  >
                    <span>{cat.emoji}</span>
                    {cat.name}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
