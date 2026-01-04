import { getUsageDuration, Review } from '@/domain/entities/Review';

describe('Review Entity', () => {
  describe('getUsageDuration', () => {
    it('should calculate usage duration correctly', () => {
      const review: Review = {
        id: '1',
        userId: 'user1',
        productId: 'product1',
        childId: 'child1',
        startAgeMonth: 5,
        endAgeMonth: 11,
        rating: 4,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const duration = getUsageDuration(review);

      expect(duration).toBe(6);
    });

    it('should return 0 for same start and end month', () => {
      const review: Review = {
        id: '1',
        userId: 'user1',
        productId: 'product1',
        childId: 'child1',
        startAgeMonth: 5,
        endAgeMonth: 5,
        rating: 4,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const duration = getUsageDuration(review);

      expect(duration).toBe(0);
    });
  });
});
