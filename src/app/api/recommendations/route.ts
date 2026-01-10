import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/data/datasources/supabase/server';

interface Child {
  id: string;
  nickname: string;
  birth_month: string;
}

interface ChildWithAge extends Child {
  ageInMonths: number;
}

interface Product {
  id: string;
  name: string;
  brand: string;
  category: string;
  image_url: string | null;
  recommended_age_start: number | null;
  recommended_age_end: number | null;
  lowest_price: number | null;
  reviews: { rating: number }[];
}

// GET: 아이 연령 기반 맞춤 제품 추천
export async function GET() {
  const supabase = await createServerSupabaseClient();

  // 인증 확인
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ recommendations: [], message: '로그인이 필요합니다' });
  }

  // 사용자의 아이들 정보 조회
  const { data: children, error: childError } = await supabase
    .from('children')
    .select('id, nickname, birth_month')
    .eq('user_id', user.id);

  if (childError || !children?.length) {
    return NextResponse.json({ recommendations: [], message: '등록된 아이가 없습니다' });
  }

  // 각 아이의 현재 월령 계산 (일까지 고려)
  const childrenWithAge = (children as Child[]).map((child: Child): ChildWithAge => {
    const birthDate = new Date(child.birth_month);
    const now = new Date();

    let ageInMonths = (now.getFullYear() - birthDate.getFullYear()) * 12 +
      (now.getMonth() - birthDate.getMonth());

    // 아직 해당 월의 생일이 지나지 않았으면 1개월 감소
    if (now.getDate() < birthDate.getDate()) {
      ageInMonths -= 1;
    }

    return {
      ...child,
      ageInMonths: Math.max(0, ageInMonths),
    };
  });

  // 각 아이별 맞춤 제품 추천
  const recommendations = await Promise.all(
    childrenWithAge.map(async (child: ChildWithAge) => {
      // 아이 연령에 맞는 제품 조회 (DB에서 필터링)
      // recommended_age_start <= 아이월령 AND recommended_age_end >= 아이월령
      const { data: products } = await supabase
        .from('products')
        .select(`
          id,
          name,
          brand,
          category,
          image_url,
          recommended_age_start,
          recommended_age_end,
          lowest_price,
          reviews (rating)
        `)
        .or(`recommended_age_start.is.null,recommended_age_start.lte.${child.ageInMonths}`)
        .or(`recommended_age_end.is.null,recommended_age_end.gte.${child.ageInMonths}`)
        .limit(100); // DB에서 필터링하므로 더 적게 가져와도 됨

      if (!products?.length) {
        return {
          child: {
            id: child.id,
            nickname: child.nickname,
            ageInMonths: child.ageInMonths,
          },
          products: [],
        };
      }

      // 추천 점수 계산 및 정렬
      const scoredProducts = (products as Product[])
        .map((p: Product) => {
          const reviews = p.reviews || [];
          const reviewCount = reviews.length;
          const avgRating = reviewCount > 0
            ? reviews.reduce((sum: number, r: { rating: number }) => sum + r.rating, 0) / reviewCount
            : 0;

          // 개선된 추천 점수 계산
          // 1. 리뷰 신뢰도 점수: 리뷰 수가 적으면 평점 신뢰도 낮음
          const reviewTrust = Math.min(reviewCount / 5, 1); // 5개 이상이면 신뢰도 100%

          // 2. 가중 평점 (리뷰 수 고려)
          const weightedRating = avgRating * reviewTrust + 3.0 * (1 - reviewTrust);

          // 3. 최종 점수 계산
          const ratingScore = weightedRating * 5; // 최대 25점
          const reviewBonus = Math.min(Math.sqrt(reviewCount) * 3, 15); // 리뷰 많을수록, 로그 스케일 (최대 15점)
          const priceBonus = p.lowest_price ? 5 : 0; // 가격 정보 있으면 5점

          // 연령 적합도 보너스 (정확히 맞는 연령대일수록 높은 점수)
          const ageStart = p.recommended_age_start ?? 0;
          const ageEnd = p.recommended_age_end ?? 144;
          const ageRange = ageEnd - ageStart;
          const ageCenter = (ageStart + ageEnd) / 2;
          const ageDistance = Math.abs(child.ageInMonths - ageCenter);
          const ageFitBonus = Math.max(0, 5 - (ageDistance / ageRange) * 5); // 최대 5점

          const popularityScore = ratingScore + reviewBonus + priceBonus + ageFitBonus;

          return {
            id: p.id,
            name: p.name,
            brand: p.brand,
            category: p.category,
            imageUrl: p.image_url,
            recommendedAgeStart: p.recommended_age_start,
            recommendedAgeEnd: p.recommended_age_end,
            avgRating: Math.round(avgRating * 10) / 10,
            reviewCount,
            lowestPrice: p.lowest_price,
            popularityScore: Math.round(popularityScore * 10) / 10,
          };
        })
        .sort((a, b) => b.popularityScore - a.popularityScore)
        .slice(0, 8); // 아이당 8개 추천

      return {
        child: {
          id: child.id,
          nickname: child.nickname,
          ageInMonths: child.ageInMonths,
        },
        products: scoredProducts,
      };
    })
  );

  return NextResponse.json({ recommendations });
}
