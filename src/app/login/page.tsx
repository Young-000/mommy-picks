'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Header } from '@/presentation/components/Header';
import { createClient } from '@/data/datasources/supabase/client';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage('');

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (error) throw error;
      setMessage('이메일을 확인해주세요! 로그인 링크를 보내드렸습니다.');
    } catch (error) {
      setMessage('오류가 발생했습니다. 다시 시도해주세요.');
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="max-w-md mx-auto px-4 py-16">
        <div className="bg-white rounded-xl shadow-sm p-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-2 text-center">
            로그인
          </h1>
          <p className="text-gray-600 text-sm text-center mb-8">
            이메일로 간편하게 로그인하세요
          </p>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                이메일
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-pink-600 text-white py-2 px-4 rounded-lg font-medium hover:bg-pink-700 transition disabled:opacity-50"
            >
              {isLoading ? '처리 중...' : '로그인 링크 받기'}
            </button>
          </form>

          {message && (
            <p className="mt-4 text-sm text-center text-gray-600">{message}</p>
          )}

          <p className="mt-6 text-xs text-center text-gray-500">
            로그인하면{' '}
            <Link href="/terms" className="underline">
              이용약관
            </Link>
            에 동의하는 것으로 간주됩니다.
          </p>
        </div>
      </main>
    </div>
  );
}
