import { NextRequest, NextResponse } from 'next/server';
import {
  verifySafetyCert,
  validateKCCertNumber,
  getCertStatus,
  isKCCertRequired,
} from '@/data/external/safety-cert-api';

/**
 * KC 안전 인증 정보 조회 API
 * GET /api/safety-cert?certNumber=KC-2024-0001
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const certNumber = searchParams.get('certNumber');
    const category = searchParams.get('category');

    if (!certNumber) {
      return NextResponse.json(
        {
          error: 'certNumber is required',
          details: '인증번호를 입력해주세요',
        },
        { status: 400 }
      );
    }

    // 인증번호 형식 검증
    if (!validateKCCertNumber(certNumber)) {
      return NextResponse.json(
        {
          error: 'Invalid certification number format',
          details: '유효하지 않은 인증번호 형식입니다',
          validFormats: ['KC-XXXX-XXXX', 'CB-XXXX-XXXX', 'XXXXXXXXXX'],
        },
        { status: 400 }
      );
    }

    // 인증 정보 조회
    const result = await verifySafetyCert(certNumber);

    if (!result.success || !result.data) {
      return NextResponse.json(
        {
          success: false,
          message: '인증 정보를 찾을 수 없습니다',
          certNumber,
          verificationUrl: `https://www.safetykorea.kr/search/searchProduct.do?searchWord=${encodeURIComponent(certNumber)}`,
        },
        { status: 404 }
      );
    }

    // 카테고리가 있으면 인증 상태도 반환
    const certStatus = category ? getCertStatus(certNumber, result.data.certType, category) : null;
    const certRequired = category ? isKCCertRequired(category) : null;

    return NextResponse.json({
      success: true,
      data: result.data,
      source: result.source,
      ...(certStatus && { status: certStatus }),
      ...(certRequired !== null && { certRequired }),
      cachedAt: result.cachedAt,
    });
  } catch (error) {
    console.error('[SafetyCert API] Error:', error);
    return NextResponse.json(
      {
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

/**
 * 인증 정보 검증 API
 * POST /api/safety-cert/verify
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { certNumber, certType, category } = body;

    if (!certNumber) {
      return NextResponse.json(
        { error: 'certNumber is required' },
        { status: 400 }
      );
    }

    // 형식 검증
    const isValidFormat = validateKCCertNumber(certNumber);

    // 인증 정보 조회
    const result = await verifySafetyCert(certNumber);

    // 카테고리별 인증 필수 여부
    const certRequired = category ? isKCCertRequired(category) : false;
    const certStatus = category
      ? getCertStatus(result.data?.certNumber || null, result.data?.certType || certType, category)
      : null;

    return NextResponse.json({
      isValidFormat,
      isVerified: result.success && result.data?.isValid === true,
      certRequired,
      status: certStatus,
      data: result.data,
      source: result.source,
    });
  } catch (error) {
    console.error('[SafetyCert API] POST Error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
