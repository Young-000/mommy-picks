import Link from 'next/link';
import { Header } from '@/presentation/components/Header';
import { Card, CardContent } from '@/presentation/components/Card';
import { Button } from '@/presentation/components/Button';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gray-50 pb-24 md:pb-8">
      <Header />
      <main className="max-w-2xl mx-auto px-4 py-12">
        <Card>
          <CardContent className="text-center py-12">
            <span className="text-6xl mb-4 block">🔍</span>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              페이지를 찾을 수 없어요
            </h1>
            <p className="text-gray-600 mb-6">
              요청하신 페이지가 존재하지 않거나<br />
              주소가 변경되었을 수 있어요.
            </p>
            <div className="flex gap-3 justify-center">
              <Link href="/">
                <Button>홈으로 가기</Button>
              </Link>
              <Link href="/products">
                <Button variant="outline">제품 둘러보기</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
