'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, useRef, useEffect } from 'react';
import { useAuth } from '@/presentation/hooks/useAuth';

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const navItems = [
    { href: '/', label: '홈', icon: '🏠' },
    { href: '/products', label: '제품', icon: '📦' },
    { href: '/age-guide', label: '연령별', icon: '👶' },
    { href: '/trends', label: '트렌드', icon: '🔥' },
    { href: '/my', label: '마이', icon: '👤' },
  ];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
      setIsSearchOpen(false);
    }
  };

  useEffect(() => {
    if (isSearchOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isSearchOpen]);

  return (
    <>
      {/* 상단 헤더 */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 py-3">
          {/* 로고 & 검색 & 로그인 */}
          <div className="flex items-center justify-between gap-4">
            <Link href="/" className="text-2xl font-bold text-rose-600 flex-shrink-0">
              Mommy Picks
            </Link>

            {/* 데스크톱 검색바 - Wirecutter 스타일 */}
            <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-xl" role="search">
              <div className="relative w-full">
                <label htmlFor="desktop-search" className="sr-only">제품 검색</label>
                <input
                  id="desktop-search"
                  type="search"
                  placeholder="어떤 육아용품을 찾으세요?"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Escape' && setSearchQuery('')}
                  className="w-full px-5 py-3 pl-12 bg-gray-100 border-0 rounded-full text-base placeholder-gray-500 focus:bg-white focus:ring-2 focus:ring-rose-500 focus:outline-none transition-all"
                  aria-describedby="search-help"
                />
                <span id="search-help" className="sr-only">검색어 입력 후 Enter를 누르세요</span>
                <svg
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    aria-label="검색어 지우기"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                )}
              </div>
            </form>

            <div className="flex items-center gap-2">
              {/* 모바일 검색 버튼 */}
              <button
                onClick={() => setIsSearchOpen(!isSearchOpen)}
                className="md:hidden p-2 text-gray-600 hover:text-rose-600 hover:bg-rose-50 rounded-full transition"
                aria-label="검색"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </button>

              {loading ? (
                <div className="w-20 h-9 bg-gray-100 rounded-full animate-pulse" />
              ) : user ? (
                <Link
                  href="/my"
                  className="flex items-center gap-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 px-4 py-2 rounded-full transition"
                >
                  <span className="text-lg">👤</span>
                  <span className="hidden sm:inline">{user.nickname}</span>
                </Link>
              ) : (
                <Link
                  href="/login"
                  className="text-sm font-medium text-white bg-rose-600 hover:bg-rose-700 px-4 py-2 rounded-full transition"
                >
                  로그인
                </Link>
              )}
            </div>
          </div>

          {/* 모바일 검색바 - 펼쳐질 때 */}
          {isSearchOpen && (
            <form onSubmit={handleSearch} className="md:hidden mt-3" role="search">
              <div className="relative">
                <label htmlFor="mobile-search" className="sr-only">제품 검색</label>
                <input
                  id="mobile-search"
                  ref={searchInputRef}
                  type="search"
                  placeholder="어떤 육아용품을 찾으세요?"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Escape' && setIsSearchOpen(false)}
                  className="w-full px-4 py-3 pl-11 bg-gray-100 border-0 rounded-xl text-base placeholder-gray-500 focus:bg-white focus:ring-2 focus:ring-rose-500 focus:outline-none"
                />
                <svg
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
            </form>
          )}
        </div>
      </header>

      {/* 하단 네비게이션 (모바일 친화적) */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50 md:hidden safe-area-bottom" aria-label="모바일 메인 메뉴">
        <div className="flex justify-around items-center h-16" role="menubar">
          {navItems.map((item) => {
            const isActive = pathname === item.href ||
              (item.href === '/products' && pathname.startsWith('/products')) ||
              (item.href === '/trends' && pathname.startsWith('/trends')) ||
              (item.href === '/age-guide' && pathname.startsWith('/age-guide'));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center w-full h-full gap-0.5 transition ${
                  isActive ? 'text-rose-600' : 'text-gray-400 hover:text-gray-600'
                }`}
                aria-current={isActive ? 'page' : undefined}
                role="menuitem"
              >
                <span className="text-2xl" aria-hidden="true">{item.icon}</span>
                <span className="text-[10px] font-semibold">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* 데스크톱 서브 네비게이션 */}
      <nav className="hidden md:block bg-white border-b border-gray-100">
        <div className="max-w-5xl mx-auto px-4">
          <div className="flex gap-1">
            {navItems.map((item) => {
              const isActive = pathname === item.href ||
                (item.href === '/products' && pathname.startsWith('/products')) ||
                (item.href === '/trends' && pathname.startsWith('/trends')) ||
                (item.href === '/age-guide' && pathname.startsWith('/age-guide'));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-5 py-3 text-sm font-medium transition relative ${
                    isActive
                      ? 'text-rose-600'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-rose-600 rounded-full" />
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      </nav>
    </>
  );
}
