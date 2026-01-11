import type { Metadata } from "next";
import { Suspense } from "react";
import "./globals.css";
import Navigation from "@/components/Navigation";

export const metadata: Metadata = {
  title: "베이비픽 - 육아용품 검색",
  description: "캐릭터별, 연령별로 깔끔하게 정리된 육아용품 검색. 뽀로로, 핑크퐁, 타요 등 인기 캐릭터 장난감을 쉽게 찾아보세요.",
  keywords: "육아용품, 장난감, 뽀로로, 핑크퐁, 타요, 아기용품, 유아용품",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body className="antialiased bg-white">
        <Suspense fallback={<div className="h-28 bg-white" />}>
          <Navigation />
        </Suspense>
        <main className="min-h-screen">
          {children}
        </main>
        <footer className="bg-gray-50 border-t mt-12">
          <div className="max-w-7xl mx-auto px-4 py-8">
            <div className="text-center text-sm text-gray-500">
              <p className="mb-2">🍼 베이비픽 - 육아용품 검색 서비스</p>
              <p>캐릭터별, 연령별로 깔끔하게 정리된 육아용품을 찾아보세요.</p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
