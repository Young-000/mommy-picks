import { SupabaseClient } from '@supabase/supabase-js';
import { SupabaseReviewRepository } from '@/data/repositories/SupabaseReviewRepository';
import { CreateReviewInput } from '@/domain/entities/Review';

// Supabase 클라이언트 Mock 생성 헬퍼
function createMockSupabaseClient(options: {
  selectData?: Record<string, unknown>[];
  singleData?: Record<string, unknown> | null;
  error?: { message: string; code: string } | null;
} = {}) {
  const { selectData = [], singleData = null, error = null } = options;

  const mockChain = {
    select: jest.fn().mockReturnThis(),
    insert: jest.fn().mockReturnThis(),
    update: jest.fn().mockReturnThis(),
    delete: jest.fn().mockReturnThis(),
    eq: jest.fn().mockReturnThis(),
    order: jest.fn().mockImplementation(() => ({
      data: selectData,
      error,
    })),
    single: jest.fn().mockImplementation(() => ({
      data: singleData,
      error,
    })),
  };

  return {
    from: jest.fn().mockReturnValue(mockChain),
    _mockChain: mockChain,
  } as unknown as SupabaseClient & { _mockChain: typeof mockChain };
}

// 샘플 DB 행 데이터
const sampleReviewRow = {
  id: 'review-1',
  user_id: 'user-1',
  product_id: 'product-1',
  child_id: 'child-1',
  start_age_month: 6,
  end_age_month: 12,
  rating: 5,
  comment: '아이가 정말 좋아해요!',
  pros: '품질이 좋음, 내구성 있음',
  cons: '가격이 비쌈',
  created_at: '2024-01-15T00:00:00Z',
  updated_at: '2024-01-15T00:00:00Z',
};

describe('SupabaseReviewRepository', () => {
  describe('findAll', () => {
    it('should return all reviews', async () => {
      const mockClient = createMockSupabaseClient({
        selectData: [sampleReviewRow, { ...sampleReviewRow, id: 'review-2' }],
      });
      const repository = new SupabaseReviewRepository(mockClient);

      const reviews = await repository.findAll();

      expect(reviews).toHaveLength(2);
      expect(reviews[0].id).toBe('review-1');
      expect(mockClient.from).toHaveBeenCalledWith('reviews');
    });

    it('should map snake_case to camelCase', async () => {
      const mockClient = createMockSupabaseClient({
        selectData: [sampleReviewRow],
      });
      const repository = new SupabaseReviewRepository(mockClient);

      const reviews = await repository.findAll();

      expect(reviews[0].userId).toBe('user-1');
      expect(reviews[0].productId).toBe('product-1');
      expect(reviews[0].childId).toBe('child-1');
      expect(reviews[0].startAgeMonth).toBe(6);
      expect(reviews[0].endAgeMonth).toBe(12);
    });

    it('should handle optional fields as null from DB', async () => {
      const reviewWithoutOptionals = {
        ...sampleReviewRow,
        comment: null,
        pros: null,
        cons: null,
      };
      const mockClient = createMockSupabaseClient({
        selectData: [reviewWithoutOptionals],
      });
      const repository = new SupabaseReviewRepository(mockClient);

      const reviews = await repository.findAll();

      // DB에서 null로 반환되는 경우 그대로 null 유지
      expect(reviews[0].comment).toBeNull();
      expect(reviews[0].pros).toBeNull();
      expect(reviews[0].cons).toBeNull();
    });

    it('should order by created_at descending', async () => {
      const mockClient = createMockSupabaseClient({
        selectData: [sampleReviewRow],
      });
      const repository = new SupabaseReviewRepository(mockClient);

      await repository.findAll();

      expect(mockClient._mockChain.order).toHaveBeenCalledWith('created_at', {
        ascending: false,
      });
    });
  });

  describe('findById', () => {
    it('should return review by id', async () => {
      const mockClient = createMockSupabaseClient({
        singleData: sampleReviewRow,
      });
      const repository = new SupabaseReviewRepository(mockClient);

      const review = await repository.findById('review-1');

      expect(review).not.toBeNull();
      expect(review?.id).toBe('review-1');
      expect(review?.rating).toBe(5);
    });

    it('should return null when not found', async () => {
      const mockClient = createMockSupabaseClient({
        singleData: null,
        error: { message: 'Not found', code: 'PGRST116' },
      });
      const repository = new SupabaseReviewRepository(mockClient);

      const review = await repository.findById('non-existent');

      expect(review).toBeNull();
    });
  });

  describe('findByProductId', () => {
    it('should return reviews for a product', async () => {
      const productReviews = [
        sampleReviewRow,
        { ...sampleReviewRow, id: 'review-2', user_id: 'user-2', rating: 4 },
      ];
      const mockClient = createMockSupabaseClient({
        selectData: productReviews,
      });
      const repository = new SupabaseReviewRepository(mockClient);

      const reviews = await repository.findByProductId('product-1');

      expect(reviews).toHaveLength(2);
      expect(mockClient._mockChain.eq).toHaveBeenCalledWith('product_id', 'product-1');
    });

    it('should return empty array for product with no reviews', async () => {
      const mockClient = createMockSupabaseClient({
        selectData: [],
      });
      const repository = new SupabaseReviewRepository(mockClient);

      const reviews = await repository.findByProductId('product-no-reviews');

      expect(reviews).toHaveLength(0);
    });
  });

  describe('findByUserId', () => {
    it('should return reviews by a user', async () => {
      const userReviews = [
        sampleReviewRow,
        { ...sampleReviewRow, id: 'review-2', product_id: 'product-2' },
      ];
      const mockClient = createMockSupabaseClient({
        selectData: userReviews,
      });
      const repository = new SupabaseReviewRepository(mockClient);

      const reviews = await repository.findByUserId('user-1');

      expect(reviews).toHaveLength(2);
      expect(mockClient._mockChain.eq).toHaveBeenCalledWith('user_id', 'user-1');
    });
  });

  describe('create', () => {
    it('should create a new review', async () => {
      const input: CreateReviewInput = {
        productId: 'product-1',
        childId: 'child-1',
        startAgeMonth: 3,
        endAgeMonth: 9,
        rating: 4,
        comment: '괜찮은 제품',
        pros: '가격 대비 좋음',
        cons: '배송이 느림',
      };

      const createdRow = {
        id: 'new-review',
        user_id: 'user-1',
        product_id: input.productId,
        child_id: input.childId,
        start_age_month: input.startAgeMonth,
        end_age_month: input.endAgeMonth,
        rating: input.rating,
        comment: input.comment,
        pros: input.pros,
        cons: input.cons,
        created_at: '2024-06-01T00:00:00Z',
        updated_at: '2024-06-01T00:00:00Z',
      };

      const mockClient = createMockSupabaseClient({
        singleData: createdRow,
      });
      const repository = new SupabaseReviewRepository(mockClient);

      const review = await repository.create('user-1', input);

      expect(review.id).toBe('new-review');
      expect(review.userId).toBe('user-1');
      expect(review.rating).toBe(4);
      expect(mockClient._mockChain.insert).toHaveBeenCalled();
    });

    it('should create review with minimal fields', async () => {
      const minimalInput: CreateReviewInput = {
        productId: 'product-1',
        childId: 'child-1',
        startAgeMonth: 6,
        endAgeMonth: 6,
        rating: 3,
      };

      const createdRow = {
        id: 'minimal-review',
        user_id: 'user-1',
        product_id: minimalInput.productId,
        child_id: minimalInput.childId,
        start_age_month: minimalInput.startAgeMonth,
        end_age_month: minimalInput.endAgeMonth,
        rating: minimalInput.rating,
        comment: null,
        pros: null,
        cons: null,
        created_at: '2024-06-01T00:00:00Z',
        updated_at: '2024-06-01T00:00:00Z',
      };

      const mockClient = createMockSupabaseClient({
        singleData: createdRow,
      });
      const repository = new SupabaseReviewRepository(mockClient);

      const review = await repository.create('user-1', minimalInput);

      // DB에서 null로 반환됨
      expect(review.comment).toBeNull();
      expect(review.pros).toBeNull();
      expect(review.cons).toBeNull();
    });
  });

  describe('update', () => {
    it('should update review fields', async () => {
      const updatedRow = {
        ...sampleReviewRow,
        rating: 4,
        comment: '수정된 리뷰',
        updated_at: '2024-06-01T00:00:00Z',
      };

      const mockClient = createMockSupabaseClient({
        singleData: updatedRow,
      });
      const repository = new SupabaseReviewRepository(mockClient);

      const review = await repository.update('review-1', {
        rating: 4,
        comment: '수정된 리뷰',
      });

      expect(review.rating).toBe(4);
      expect(review.comment).toBe('수정된 리뷰');
      expect(mockClient._mockChain.update).toHaveBeenCalled();
    });

    it('should only update provided fields', async () => {
      const mockClient = createMockSupabaseClient({
        singleData: { ...sampleReviewRow, rating: 3 },
      });
      const repository = new SupabaseReviewRepository(mockClient);

      await repository.update('review-1', { rating: 3 });

      expect(mockClient._mockChain.update).toHaveBeenCalled();
    });
  });

  describe('delete', () => {
    it('should delete review by id', async () => {
      const mockClient = createMockSupabaseClient();
      mockClient._mockChain.eq.mockImplementation(() => ({ error: null }));

      const repository = new SupabaseReviewRepository(mockClient);

      await expect(repository.delete('review-1')).resolves.not.toThrow();
      expect(mockClient._mockChain.delete).toHaveBeenCalled();
    });

    it('should throw error on delete failure', async () => {
      const mockClient = createMockSupabaseClient();
      mockClient._mockChain.eq.mockImplementation(() => ({
        error: { message: 'Foreign key violation', code: '23503' },
      }));

      const repository = new SupabaseReviewRepository(mockClient);

      await expect(repository.delete('review-1')).rejects.toEqual({
        message: 'Foreign key violation',
        code: '23503',
      });
    });
  });

  describe('rating validation', () => {
    it('should accept rating values 1-5', async () => {
      const ratings = [1, 2, 3, 4, 5];

      for (const rating of ratings) {
        const mockClient = createMockSupabaseClient({
          singleData: { ...sampleReviewRow, rating },
        });
        const repository = new SupabaseReviewRepository(mockClient);

        const review = await repository.findById('review-1');
        expect(review?.rating).toBe(rating);
      }
    });
  });

  describe('age range consistency', () => {
    it('should have endAgeMonth >= startAgeMonth', async () => {
      const mockClient = createMockSupabaseClient({
        selectData: [sampleReviewRow],
      });
      const repository = new SupabaseReviewRepository(mockClient);

      const reviews = await repository.findAll();

      expect(reviews[0].endAgeMonth).toBeGreaterThanOrEqual(reviews[0].startAgeMonth);
    });
  });
});
