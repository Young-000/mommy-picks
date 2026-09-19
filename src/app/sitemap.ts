import { MetadataRoute } from 'next';

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || 'https://mommy-picks.vercel.app';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // 정적 페이지
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: BASE_URL,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1,
    },
    {
      url: `${BASE_URL}/products`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/trends`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/products/compare`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/login`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.3,
    },
    {
      url: `${BASE_URL}/age-guide`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    },
  ];

  // 연령별 가이드 상세 페이지
  const ageGroups = ['0-6', '6-12', '12-24', '24-36', '36-48', '48-60', '60+'];
  const ageGuidePages: MetadataRoute.Sitemap = ageGroups.map((ageGroup) => ({
    url: `${BASE_URL}/age-guide/${ageGroup}`,
    lastModified: new Date(),
    changeFrequency: 'daily' as const,
    priority: 0.85,
  }));

  // 카테고리 페이지
  const categories = ['toy', 'feeding', 'diaper', 'stroller', 'furniture', 'book', 'clothing', 'etc'];
  const categoryPages: MetadataRoute.Sitemap = categories.map((category) => ({
    url: `${BASE_URL}/products?category=${category}`,
    lastModified: new Date(),
    changeFrequency: 'daily' as const,
    priority: 0.8,
  }));

  // 동적 제품 페이지 (실제 서비스에서는 DB에서 가져오기)
  // const products = await fetchAllProducts();
  // const productPages = products.map(product => ({...}));

  return [...staticPages, ...ageGuidePages, ...categoryPages];
}
