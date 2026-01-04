import { calculateAgeInMonths } from '@/domain/entities/Child';

describe('Child Entity', () => {
  describe('calculateAgeInMonths', () => {
    it('should calculate age in months correctly', () => {
      const birthMonth = new Date(2024, 0, 1); // January 2024
      const referenceDate = new Date(2024, 6, 1); // July 2024

      const ageInMonths = calculateAgeInMonths(birthMonth, referenceDate);

      expect(ageInMonths).toBe(6);
    });

    it('should handle year boundaries', () => {
      const birthMonth = new Date(2023, 6, 1); // July 2023
      const referenceDate = new Date(2024, 6, 1); // July 2024

      const ageInMonths = calculateAgeInMonths(birthMonth, referenceDate);

      expect(ageInMonths).toBe(12);
    });

    it('should return 0 for same month', () => {
      const birthMonth = new Date(2024, 6, 1);
      const referenceDate = new Date(2024, 6, 15);

      const ageInMonths = calculateAgeInMonths(birthMonth, referenceDate);

      expect(ageInMonths).toBe(0);
    });
  });
});
