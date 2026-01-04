import Link from 'next/link';

export function Header() {
  return (
    <header className="bg-white shadow-sm border-b">
      <nav className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
        <Link href="/" className="text-xl font-bold text-pink-600">
          Mommy Picks
        </Link>
        <div className="flex items-center gap-6">
          <Link href="/products" className="text-gray-600 hover:text-gray-900">
            제품 목록
          </Link>
          <Link href="/login" className="text-gray-600 hover:text-gray-900">
            로그인
          </Link>
        </div>
      </nav>
    </header>
  );
}
