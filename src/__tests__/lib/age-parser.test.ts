import {
  extractAges,
  extractAgeRange,
  parseAge,
  formatAge,
  getAgeGroup,
} from '@/lib/age-parser';

describe('age-parser', () => {
  describe('extractAges', () => {
    it('개월 단위를 추출한다', () => {
      const text = '우리 아이가 36개월인데 이 장난감 너무 좋아해요';
      const matches = extractAges(text);

      expect(matches).toHaveLength(1);
      expect(matches[0].ageMonths).toBe(36);
      expect(matches[0].expression).toBe('36개월');
      expect(matches[0].confidence).toBeGreaterThan(0.9);
    });

    it('세/살 단위를 추출한다', () => {
      const text = '3세 아이가 가지고 놀기 좋아요. 5살 조카도 좋아합니다.';
      const matches = extractAges(text);

      expect(matches).toHaveLength(2);
      expect(matches[0].ageMonths).toBe(36); // 3세 = 36개월
      expect(matches[1].ageMonths).toBe(60); // 5살 = 60개월
    });

    it('만 X세 표현을 추출한다', () => {
      const text = '만 3세부터 사용 가능합니다';
      const matches = extractAges(text);

      expect(matches).toHaveLength(1);
      expect(matches[0].ageMonths).toBe(36);
      expect(matches[0].expression).toContain('만');
      expect(matches[0].confidence).toBeGreaterThan(0.85);
    });

    it('한글 숫자 + 살 표현을 추출한다', () => {
      const text = '다섯 살 아들이 좋아해요';
      const matches = extractAges(text);

      expect(matches).toHaveLength(1);
      expect(matches[0].ageMonths).toBe(60); // 다섯 살 = 60개월
    });

    it('관용 표현을 추출한다', () => {
      const cases: Array<{ text: string; expected: number }> = [
        { text: '돌 아기한테 선물했어요', expected: 12 },
        { text: '두돌 선물로 좋아요', expected: 24 },
        { text: '첫돌 선물 추천', expected: 12 },
        { text: '백일 선물', expected: 3 },
        { text: '신생아 용품', expected: 0 },
      ];

      for (const { text, expected } of cases) {
        const matches = extractAges(text);
        expect(matches.length).toBeGreaterThanOrEqual(1);
        expect(matches[0].ageMonths).toBe(expected);
      }
    });

    it('"돌아가다" 같은 단어는 제외한다', () => {
      const text = '할머니가 돌아가셨어요';
      const matches = extractAges(text);

      // "돌"만 추출되면 안 됨
      const dolMatches = matches.filter((m) => m.expression === '돌');
      expect(dolMatches).toHaveLength(0);
    });

    it('복합 표현에서 여러 연령을 추출한다', () => {
      const text = '24개월부터 36개월까지 아이들이 좋아해요';
      const matches = extractAges(text);

      expect(matches).toHaveLength(2);
      expect(matches[0].ageMonths).toBe(24);
      expect(matches[1].ageMonths).toBe(36);
    });

    it('문맥을 함께 추출한다', () => {
      const text = '우리 36개월 아들이 정말 좋아합니다';
      const matches = extractAges(text);

      expect(matches[0].context).toContain('36개월');
      expect(matches[0].context.length).toBeGreaterThan(10);
    });

    it('유효하지 않은 연령은 제외한다', () => {
      const text = '200개월 이상 사용 가능'; // 16세 이상, 유효 범위 초과
      const matches = extractAges(text);

      expect(matches).toHaveLength(0);
    });
  });

  describe('extractAgeRange', () => {
    it('개월 범위를 추출한다', () => {
      const text = '24~36개월 아이에게 적합';
      const range = extractAgeRange(text);

      expect(range).not.toBeNull();
      expect(range?.minMonths).toBe(24);
      expect(range?.maxMonths).toBe(36);
    });

    it('세/살 범위를 추출한다', () => {
      const text = '3-5세 권장';
      const range = extractAgeRange(text);

      expect(range).not.toBeNull();
      expect(range?.minMonths).toBe(36);
      expect(range?.maxMonths).toBe(60);
    });

    it('범위가 없으면 null을 반환한다', () => {
      const text = '36개월 아이에게 좋아요';
      const range = extractAgeRange(text);

      expect(range).toBeNull();
    });
  });

  describe('parseAge', () => {
    it('단일 표현을 개월로 변환한다', () => {
      expect(parseAge('36개월')).toBe(36);
      expect(parseAge('3세')).toBe(36);
      expect(parseAge('만 5세')).toBe(60);
      expect(parseAge('돌')).toBe(12);
      expect(parseAge('두돌')).toBe(24);
    });

    it('연령이 없으면 null을 반환한다', () => {
      expect(parseAge('좋은 장난감')).toBeNull();
    });
  });

  describe('formatAge', () => {
    it('개월을 읽기 쉬운 형태로 포맷한다', () => {
      expect(formatAge(6)).toBe('6개월');
      expect(formatAge(12)).toBe('1세');
      expect(formatAge(36)).toBe('3세');
      expect(formatAge(38)).toBe('3세 2개월');
    });
  });

  describe('getAgeGroup', () => {
    it('연령을 그룹으로 분류한다', () => {
      expect(getAgeGroup(3)).toBe('0-6개월');
      expect(getAgeGroup(10)).toBe('6-12개월');
      expect(getAgeGroup(18)).toBe('12-24개월');
      expect(getAgeGroup(30)).toBe('24-36개월');
      expect(getAgeGroup(40)).toBe('36-48개월');
      expect(getAgeGroup(66)).toBe('5-6세');
      expect(getAgeGroup(100)).toBe('7세 이상');
    });
  });
});
