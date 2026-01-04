'use client';

import Link from 'next/link';
import { Header } from '@/presentation/components/Header';
import { Card, CardContent } from '@/presentation/components/Card';
import { Button } from '@/presentation/components/Button';

export default function MyPage() {
  // TODO: 실제 로그인 상태 확인
  const isLoggedIn = false;

  if (!isLoggedIn) {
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
              <h2 className="text-xl font-bold text-gray-900">사용자님</h2>
              <p className="text-gray-500">user@example.com</p>
            </div>
          </CardContent>
        </Card>

        {/* 내 아이 섹션 */}
        <section className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-900">내 아이</h2>
            <Button variant="outline" size="sm">
              + 아이 추가
            </Button>
          </div>
          <Card>
            <CardContent className="text-center py-8">
              <span className="text-4xl mb-3 block">👶</span>
              <p className="text-gray-600 mb-4">
                아이 정보를 등록하면<br />
                월령에 맞는 제품을 추천받을 수 있어요.
              </p>
              <Button variant="secondary">아이 등록하기</Button>
            </CardContent>
          </Card>
        </section>

        {/* 내 리뷰 섹션 */}
        <section className="mb-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">내가 쓴 리뷰</h2>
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
              <button className="w-full px-5 py-4 hover:bg-gray-50 transition text-left">
                <span className="text-red-600">로그아웃</span>
              </button>
            </div>
          </Card>
        </section>
      </main>
    </div>
  );
}
