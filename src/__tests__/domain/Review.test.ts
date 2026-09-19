import { getUsageDuration, Review, CreateReviewInput } from '@/domain/entities/Review';

describe('Review Entity', () => {
  const createMockReview = (overrides: Partial<Review> = {}): Review => ({
    id: 'review-1',
    userId: 'user-1',
    productId: 'product-1',
    childId: 'child-1',
    startAgeMonth: 5,
    endAgeMonth: 11,
    rating: 4,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  });

  describe('getUsageDuration', () => {
    it('should calculate usage duration correctly', () => {
      const review = createMockReview({ startAgeMonth: 5, endAgeMonth: 11 });
      expect(getUsageDuration(review)).toBe(6);
    });

    it('should return 0 for same start and end month', () => {
      const review = createMockReview({ startAgeMonth: 5, endAgeMonth: 5 });
      expect(getUsageDuration(review)).toBe(0);
    });

    it('should handle long usage periods (3 years)', () => {
      const review = createMockReview({ startAgeMonth: 0, endAgeMonth: 36 });
      expect(getUsageDuration(review)).toBe(36);
    });

    it('should handle single month usage', () => {
      const review = createMockReview({ startAgeMonth: 12, endAgeMonth: 13 });
      expect(getUsageDuration(review)).toBe(1);
    });
  });

  describe('Review interface validation', () => {
    it('should have required fields', () => {
      const review = createMockReview();

      expect(review.id).toBeDefined();
      expect(review.userId).toBeDefined();
      expect(review.productId).toBeDefined();
      expect(review.childId).toBeDefined();
      expect(review.startAgeMonth).toBeDefined();
      expect(review.endAgeMonth).toBeDefined();
      expect(review.rating).toBeDefined();
    });

    it('should allow optional fields', () => {
      const review = createMockReview({
        comment: '좋은 제품이에요',
        pros: '품질이 좋음',
        cons: '가격이 비쌈',
      });

      expect(review.comment).toBe('좋은 제품이에요');
      expect(review.pros).toBe('품질이 좋음');
      expect(review.cons).toBe('가격이 비쌈');
    });

    it('should have rating between 1-5', () => {
      const review = createMockReview({ rating: 5 });
      expect(review.rating).toBeGreaterThanOrEqual(1);
      expect(review.rating).toBeLessThanOrEqual(5);
    });
  });

  describe('CreateReviewInput interface', () => {
    it('should create valid input without optional fields', () => {
      const input: CreateReviewInput = {
        productId: 'product-1',
        childId: 'child-1',
        startAgeMonth: 6,
        endAgeMonth: 12,
        rating: 4,
      };

      expect(input.productId).toBe('product-1');
      expect(input.rating).toBe(4);
      expect(input.comment).toBeUndefined();
    });

    it('should create valid input with all optional fields', () => {
      const input: CreateReviewInput = {
        productId: 'product-1',
        childId: 'child-1',
        startAgeMonth: 6,
        endAgeMonth: 12,
        rating: 5,
        comment: '아이가 좋아해요',
        pros: '내구성이 좋음',
        cons: '약간 무거움',
      };

      expect(input.comment).toBe('아이가 좋아해요');
      expect(input.pros).toBe('내구성이 좋음');
      expect(input.cons).toBe('약간 무거움');
    });
  });
});
