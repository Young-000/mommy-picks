'use client';

import { useEffect } from 'react';
import { Header } from '@/presentation/components/Header';
import { Card, CardContent } from '@/presentation/components/Card';
import { Button } from '@/presentation/components/Button';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // 에러 로깅 서비스로 전송 (추후 구현)
    console.error('Application error:', error);
  }, [error]);

  return (
    <div className="min-h-screen bg-gray-50 pb-24 md:pb-8">
      <Header />
      <main className="max-w-2xl mx-auto px-4 py-12">
        <Card className="border-red-100">
          <CardContent className="text-center py-12">
            <span className="text-6xl mb-4 block">😵</span>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              앗, 문제가 발생했어요
            </h1>
            <p className="text-gray-600 mb-2">
              페이지를 불러오는 중 오류가 발생했습니다.
            </p>
            <p className="text-sm text-gray-500 mb-6">
              문제가 계속되면 잠시 후 다시 시도해주세요.
            </p>
            <div className="flex gap-3 justify-center">
              <Button variant="outline" onClick={() => window.location.href = '/'}>
                홈으로
              </Button>
              <Button onClick={() => reset()}>
                다시 시도
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
