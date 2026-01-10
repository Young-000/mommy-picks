'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Header } from '@/presentation/components/Header';
import { Card, CardContent } from '@/presentation/components/Card';
import { Button } from '@/presentation/components/Button';
import { Input } from '@/presentation/components/Input';
import { createClient } from '@/data/datasources/supabase/client';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage('');

    // 이메일 형식 검증
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setMessage('이메일을 입력해주세요.');
      setIsLoading(false);
      return;
    }

    if (!validateEmail(trimmedEmail)) {
      setMessage('올바른 이메일 형식이 아닙니다.');
      setIsLoading(false);
      return;
    }

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOtp({
        email: trimmedEmail,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (error) throw error;
      setIsSuccess(true);
      setMessage('이메일을 확인해주세요! 로그인 링크를 보내드렸습니다.');
    } catch (error) {
      setMessage('오류가 발생했습니다. 다시 시도해주세요.');
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20 md:pb-0">
      <Header />

      <main className="max-w-md mx-auto px-4 py-12">
        <div className="text-center mb-8">
          <span className="text-5xl mb-4 block">👋</span>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            환영합니다!
          </h1>
          <p className="text-gray-600">
            이메일로 간편하게 로그인하세요.<br />
            비밀번호 없이 안전하게 이용할 수 있어요.
          </p>
        </div>

        <Card>
          <CardContent>
            {isSuccess ? (
              <div className="text-center py-4">
                <span className="text-5xl mb-4 block">📧</span>
                <h2 className="text-xl font-bold text-gray-900 mb-2">
                  이메일을 확인해주세요
                </h2>
                <p className="text-gray-600 mb-4">
                  <strong>{email}</strong>로<br />
                  로그인 링크를 보내드렸어요.
                </p>
                <p className="text-sm text-gray-500">
                  이메일이 안 오면 스팸함을 확인해주세요.
                </p>
              </div>
            ) : (
              <form onSubmit={handleLogin} className="space-y-5">
                <Input
                  label="이메일"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  required
                  helperText="입력하신 이메일로 로그인 링크가 발송됩니다."
                />

                <Button
                  type="submit"
                  disabled={isLoading}
                  fullWidth
                  size="lg"
                >
                  {isLoading ? '처리 중...' : '로그인 링크 받기'}
                </Button>

                {message && !isSuccess && (
                  <p className="text-sm text-center text-red-600">{message}</p>
                )}
              </form>
            )}
          </CardContent>
        </Card>

        <p className="mt-6 text-sm text-center text-gray-500">
          로그인하면{' '}
          <Link href="/terms" className="underline hover:text-gray-700">
            이용약관
          </Link>
          과{' '}
          <Link href="/privacy" className="underline hover:text-gray-700">
            개인정보처리방침
          </Link>
          에 동의하는 것으로 간주됩니다.
        </p>
      </main>
    </div>
  );
}
