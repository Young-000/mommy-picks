import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // 외부 이미지 URL 허용 (네이버, 쿠팡 등 쇼핑몰 이미지)
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'shopping-phinf.pstatic.net',
      },
      {
        protocol: 'https',
        hostname: '*.coupangcdn.com',
      },
      {
        protocol: 'https',
        hostname: 'thumbnail*.coupangcdn.com',
      },
      {
        protocol: 'https',
        hostname: 'image.ohou.se',
      },
      {
        protocol: 'https',
        hostname: '*.danawa.com',
      },
      {
        protocol: 'https',
        hostname: 'img.danawa.com',
      },
      {
        protocol: 'http',
        hostname: 'img.danawa.com',
      },
    ],
  },
};

export default nextConfig;
