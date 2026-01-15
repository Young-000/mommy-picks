/**
 * 한국어 연령 표현 파서
 * 블로그/카페에서 수집한 텍스트에서 연령 정보를 추출합니다.
 *
 * 지원 패턴:
 * - 개월 단위: "36개월", "12개월 아기"
 * - 세/살 단위: "3세", "5살", "만 3세"
 * - 관용 표현: "돌", "두돌", "백일", "신생아"
 * - 범위 표현: "24~36개월", "3-5세"
 */

export interface AgeMatch {
  /** 추출된 연령 (개월 단위) */
  ageMonths: number;
  /** 원본 텍스트에서의 표현 */
  expression: string;
  /** 매치된 위치 (시작 인덱스) */
  index: number;
  /** 주변 문맥 (앞뒤 25자) */
  context: string;
  /** 신뢰도 (0-1) */
  confidence: number;
}

export interface AgeRange {
  /** 최소 연령 (개월) */
  minMonths: number;
  /** 최대 연령 (개월) */
  maxMonths: number;
  /** 원본 표현 */
  expression: string;
}

// 한국어 숫자 변환
const KOREAN_NUMBERS: Record<string, number> = {
  '한': 1, '두': 2, '세': 3, '네': 4, '다섯': 5,
  '여섯': 6, '일곱': 7, '여덟': 8, '아홉': 9, '열': 10,
  '열한': 11, '열두': 12,
};

// 관용적 연령 표현 (개월 단위)
const IDIOMATIC_AGES: Record<string, number> = {
  '신생아': 0,
  '백일': 3,
  '돌': 12,
  '첫돌': 12,
  '두돌': 24,
  '세돌': 36,
  '네돌': 48,
  '다섯돌': 60,
};

/**
 * 텍스트에서 모든 연령 언급을 추출합니다.
 */
export function extractAges(text: string): AgeMatch[] {
  const matches: AgeMatch[] = [];

  // 1. 개월 단위 패턴: "36개월", "12개월 아기"
  const monthPattern = /(\d{1,3})\s*개월/g;
  let match;
  while ((match = monthPattern.exec(text)) !== null) {
    const ageMonths = parseInt(match[1], 10);
    if (isValidAge(ageMonths)) {
      matches.push({
        ageMonths,
        expression: match[0],
        index: match.index,
        context: extractContext(text, match.index, match[0].length),
        confidence: 0.95,
      });
    }
  }

  // 2. 세/살 단위 패턴: "3세", "5살", "만 3세"
  const ageYearPattern = /(만\s*)?(\d{1,2})\s*(세|살)/g;
  while ((match = ageYearPattern.exec(text)) !== null) {
    const years = parseInt(match[2], 10);
    const ageMonths = years * 12;
    if (isValidAge(ageMonths)) {
      matches.push({
        ageMonths,
        expression: match[0],
        index: match.index,
        context: extractContext(text, match.index, match[0].length),
        confidence: match[1] ? 0.9 : 0.85, // "만"이 붙으면 더 정확
      });
    }
  }

  // 3. 한글 숫자 + 살 패턴: "세 살", "다섯 살"
  const koreanAgePattern = /(한|두|세|네|다섯|여섯|일곱|여덟|아홉|열|열한|열두)\s*살/g;
  while ((match = koreanAgePattern.exec(text)) !== null) {
    const years = KOREAN_NUMBERS[match[1]];
    if (years) {
      const ageMonths = years * 12;
      matches.push({
        ageMonths,
        expression: match[0],
        index: match.index,
        context: extractContext(text, match.index, match[0].length),
        confidence: 0.85,
      });
    }
  }

  // 4. 관용 표현: "돌", "두돌", "백일", "신생아"
  for (const [expr, months] of Object.entries(IDIOMATIC_AGES)) {
    const pattern = new RegExp(expr, 'g');
    while ((match = pattern.exec(text)) !== null) {
      // "돌"이 단독으로 사용될 때만 (예: "돌 지난", "돌 아기")
      // "돌아가다" 같은 단어와 구분
      const prevChar = text[match.index - 1] || ' ';
      const nextChar = text[match.index + expr.length] || ' ';

      if (expr === '돌' && /[가-힣]/.test(prevChar)) {
        continue; // "첫돌", "두돌" 등은 별도 처리됨
      }
      if (expr === '돌' && nextChar === '아') {
        // "돌아가다" 등 제외
        if (text.substring(match.index, match.index + 3) === '돌아가') {
          continue;
        }
      }

      matches.push({
        ageMonths: months,
        expression: match[0],
        index: match.index,
        context: extractContext(text, match.index, match[0].length),
        confidence: 0.8,
      });
    }
  }

  // 5. 아기/아이 + 개월 패턴: "18개월 아기", "24개월 아이"
  // 이미 위에서 처리됨, 중복 제거

  // 중복 제거 및 정렬
  return deduplicateMatches(matches);
}

/**
 * 연령 범위를 추출합니다.
 * 예: "24~36개월", "3-5세"
 */
export function extractAgeRange(text: string): AgeRange | null {
  // 개월 범위: "24~36개월", "24-36개월", "24~36 개월"
  const monthRangePattern = /(\d{1,3})\s*[~\-]\s*(\d{1,3})\s*개월/;
  let match = text.match(monthRangePattern);
  if (match) {
    const min = parseInt(match[1], 10);
    const max = parseInt(match[2], 10);
    if (isValidAge(min) && isValidAge(max) && min <= max) {
      return {
        minMonths: min,
        maxMonths: max,
        expression: match[0],
      };
    }
  }

  // 세/살 범위: "3~5세", "3-5살"
  const yearRangePattern = /(\d{1,2})\s*[~\-]\s*(\d{1,2})\s*(세|살)/;
  match = text.match(yearRangePattern);
  if (match) {
    const minYears = parseInt(match[1], 10);
    const maxYears = parseInt(match[2], 10);
    if (minYears <= maxYears && maxYears <= 12) {
      return {
        minMonths: minYears * 12,
        maxMonths: maxYears * 12,
        expression: match[0],
      };
    }
  }

  return null;
}

/**
 * 단일 연령 표현을 개월 수로 변환합니다.
 */
export function parseAge(expression: string): number | null {
  const matches = extractAges(expression);
  if (matches.length > 0) {
    return matches[0].ageMonths;
  }
  return null;
}

/**
 * 연령이 유효한 범위인지 확인 (0~144개월 = 12세)
 */
function isValidAge(months: number): boolean {
  return months >= 0 && months <= 144;
}

/**
 * 매치 주변의 문맥을 추출합니다.
 */
function extractContext(text: string, index: number, matchLength: number): string {
  const contextRadius = 25;
  const start = Math.max(0, index - contextRadius);
  const end = Math.min(text.length, index + matchLength + contextRadius);

  let context = text.substring(start, end);
  if (start > 0) context = '...' + context;
  if (end < text.length) context = context + '...';

  return context.replace(/\s+/g, ' ').trim();
}

/**
 * 중복 매치를 제거하고 위치순으로 정렬합니다.
 */
function deduplicateMatches(matches: AgeMatch[]): AgeMatch[] {
  // 위치순 정렬
  matches.sort((a, b) => a.index - b.index);

  // 겹치는 매치 중 신뢰도 높은 것만 유지
  const result: AgeMatch[] = [];
  for (const match of matches) {
    const overlapping = result.find(
      (r) =>
        Math.abs(r.index - match.index) < Math.max(r.expression.length, match.expression.length)
    );

    if (!overlapping) {
      result.push(match);
    } else if (match.confidence > overlapping.confidence) {
      // 더 높은 신뢰도로 교체
      const idx = result.indexOf(overlapping);
      result[idx] = match;
    }
  }

  return result;
}

/**
 * 연령을 사람이 읽기 쉬운 형태로 포맷합니다.
 */
export function formatAge(months: number): string {
  if (months < 12) {
    return `${months}개월`;
  } else if (months % 12 === 0) {
    return `${months / 12}세`;
  } else {
    const years = Math.floor(months / 12);
    const remainingMonths = months % 12;
    return `${years}세 ${remainingMonths}개월`;
  }
}

/**
 * 연령을 그룹으로 분류합니다.
 */
export function getAgeGroup(months: number): string {
  if (months < 6) return '0-6개월';
  if (months < 12) return '6-12개월';
  if (months < 24) return '12-24개월';
  if (months < 36) return '24-36개월';
  if (months < 48) return '36-48개월';
  if (months < 60) return '48-60개월';
  if (months < 72) return '5-6세';
  if (months < 84) return '6-7세';
  return '7세 이상';
}
