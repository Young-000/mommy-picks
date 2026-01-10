import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { AuthProvider } from "@/presentation/hooks/useAuth";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Mommy Picks - 엄마들의 육아용품 바이블",
    template: "%s | Mommy Picks",
  },
  description: "엄마들이 직접 선택한 육아용품 리뷰 플랫폼. 아이 연령대별 맞춤 추천, 실사용 후기, 가격 비교까지 한 번에. 첫 육아도 걱정 없이!",
  keywords: ["육아용품", "아기용품", "육아", "리뷰", "추천", "장난감", "유모차", "기저귀", "수유용품", "아기옷"],
  authors: [{ name: "Mommy Picks" }],
  openGraph: {
    title: "Mommy Picks - 엄마들의 육아용품 바이블",
    description: "엄마들이 직접 선택한 육아용품 리뷰. 아이 연령대별 맞춤 추천과 실사용 후기를 확인하세요.",
    type: "website",
    locale: "ko_KR",
    siteName: "Mommy Picks",
  },
  twitter: {
    card: "summary_large_image",
    title: "Mommy Picks - 엄마들의 육아용품 바이블",
    description: "엄마들이 직접 선택한 육아용품 리뷰. 아이 연령대별 맞춤 추천과 실사용 후기를 확인하세요.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
