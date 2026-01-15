import { NextRequest, NextResponse } from 'next/server';
import { searchPrices } from '@/lib/naver-shopping';

/**
 * 실시간 가격 비교 API
 * GET /api/prices?q=제품명
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get('q');

  if (!query) {
    return NextResponse.json(
      { error: '검색어(q)가 필요합니다.' },
      { status: 400 }
    );
  }

  try {
    const priceData = await searchPrices(query);

    if (!priceData) {
      return NextResponse.json({
        query,
        found: false,
        message: '가격 정보를 찾을 수 없습니다.',
      });
    }

    return NextResponse.json({
      query,
      found: true,
      lowestPrice: priceData.lowestPrice,
      highestPrice: priceData.highestPrice,
      priceRange: `${priceData.lowestPrice.toLocaleString()}원 ~ ${priceData.highestPrice.toLocaleString()}원`,
      sellers: priceData.priceList,
      totalResults: priceData.totalResults,
    });
  } catch (error) {
    console.error('[Price API] Error:', error);
    return NextResponse.json(
      { error: '가격 조회에 실패했습니다.' },
      { status: 500 }
    );
  }
}
