'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Header } from '@/presentation/components/Header';
import { Card, CardContent } from '@/presentation/components/Card';
import { Button } from '@/presentation/components/Button';
import { useAuth } from '@/presentation/hooks/useAuth';

export default function SettingsPage() {
  const router = useRouter();
  const { user, loading, signOut } = useAuth();
  const [notifications, setNotifications] = useState({
    priceAlerts: true,
    reviewReplies: true,
    weeklyDigest: false,
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login?redirect=/my/settings');
    }
  }, [user, loading, router]);

  const handleSaveNotifications = async () => {
    setSaving(true);
    // TODO: API 연동 시 실제 저장 로직 추가
    await new Promise((resolve) => setTimeout(resolve, 500));
    setSaving(false);
    alert('설정이 저장되었습니다.');
  };

  const handleLogout = async () => {
    if (confirm('정말 로그아웃하시겠습니까?')) {
      await signOut();
      router.push('/');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin w-8 h-8 border-4 border-rose-500 border-t-transparent rounded-full" />
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-24 md:pb-8">
      <Header />

      <main className="max-w-2xl mx-auto px-4 py-6">
        {/* 뒤로가기 */}
        <div className="mb-6">
          <Link
            href="/my"
            className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            마이페이지
          </Link>
        </div>

        <h1 className="text-2xl font-bold text-gray-900 mb-6">설정</h1>

        {/* 알림 설정 */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <span>🔔</span> 알림 설정
            </h2>

            <div className="space-y-4">
              <label className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">가격 알림</p>
                  <p className="text-sm text-gray-500">설정한 목표가에 도달하면 알림</p>
                </div>
                <input
                  type="checkbox"
                  checked={notifications.priceAlerts}
                  onChange={(e) =>
                    setNotifications({ ...notifications, priceAlerts: e.target.checked })
                  }
                  className="w-5 h-5 text-rose-500 rounded focus:ring-rose-500"
                />
              </label>

              <label className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">리뷰 답글 알림</p>
                  <p className="text-sm text-gray-500">내 리뷰에 답글이 달리면 알림</p>
                </div>
                <input
                  type="checkbox"
                  checked={notifications.reviewReplies}
                  onChange={(e) =>
                    setNotifications({ ...notifications, reviewReplies: e.target.checked })
                  }
                  className="w-5 h-5 text-rose-500 rounded focus:ring-rose-500"
                />
              </label>

              <label className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">주간 다이제스트</p>
                  <p className="text-sm text-gray-500">매주 인기 제품과 트렌드 요약</p>
                </div>
                <input
                  type="checkbox"
                  checked={notifications.weeklyDigest}
                  onChange={(e) =>
                    setNotifications({ ...notifications, weeklyDigest: e.target.checked })
                  }
                  className="w-5 h-5 text-rose-500 rounded focus:ring-rose-500"
                />
              </label>
            </div>

            <Button
              onClick={handleSaveNotifications}
              disabled={saving}
              className="mt-6 w-full"
            >
              {saving ? '저장 중...' : '알림 설정 저장'}
            </Button>
          </CardContent>
        </Card>

        {/* 계정 정보 */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <span>👤</span> 계정 정보
            </h2>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between py-2 border-b border-gray-100">
                <span className="text-gray-500">이메일</span>
                <span className="text-gray-900">{user.email}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-100">
                <span className="text-gray-500">닉네임</span>
                <span className="text-gray-900">{user.nickname}</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-gray-500">계정 유형</span>
                <span className="text-gray-900">
                  {user.is_admin ? '관리자' : '일반 회원'}
                </span>
              </div>
            </div>

            <p className="mt-4 text-xs text-gray-400">
              계정 정보 수정은 고객센터로 문의해주세요.
            </p>
          </CardContent>
        </Card>

        {/* 앱 정보 */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <span>ℹ️</span> 앱 정보
            </h2>

            <div className="space-y-2 text-sm text-gray-600">
              <p>버전: 1.0.0</p>
              <p>
                <a href="#" className="text-rose-500 hover:underline">
                  이용약관
                </a>
                {' · '}
                <a href="#" className="text-rose-500 hover:underline">
                  개인정보처리방침
                </a>
              </p>
            </div>
          </CardContent>
        </Card>

        {/* 로그아웃 */}
        <Button
          variant="outline"
          onClick={handleLogout}
          className="w-full text-red-500 border-red-200 hover:bg-red-50"
        >
          로그아웃
        </Button>
      </main>
    </div>
  );
}
