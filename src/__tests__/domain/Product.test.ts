import { Product, ProductCategory, CreateProductInput } from '@/domain/entities/Product';

describe('Product Entity', () => {
  const createMockProduct = (overrides: Partial<Product> = {}): Product => ({
    id: 'product-1',
    name: '레고 듀플로 기차세트',
    brand: 'LEGO',
    category: 'toy',
    imageUrl: 'https://example.com/image.jpg',
    recommendedAgeStart: 18,
    recommendedAgeEnd: 60,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
    ...overrides,
  });

  describe('Product interface', () => {
    it('should have all required fields', () => {
      const product = createMockProduct();

      expect(product.id).toBeDefined();
      expect(product.name).toBeDefined();
      expect(product.brand).toBeDefined();
      expect(product.category).toBeDefined();
      expect(product.createdAt).toBeInstanceOf(Date);
      expect(product.updatedAt).toBeInstanceOf(Date);
    });

    it('should allow optional fields to be undefined', () => {
      const product = createMockProduct({
        imageUrl: undefined,
        recommendedAgeStart: undefined,
        recommendedAgeEnd: undefined,
      });

      expect(product.imageUrl).toBeUndefined();
      expect(product.recommendedAgeStart).toBeUndefined();
      expect(product.recommendedAgeEnd).toBeUndefined();
    });
  });

  describe('ProductCategory', () => {
    const validCategories: ProductCategory[] = [
      'toy',
      'book',
      'feeding',
      'diaper',
      'clothing',
      'stroller',
      'furniture',
      'etc',
    ];

    it.each(validCategories)('should accept valid category: %s', (category) => {
      const product = createMockProduct({ category });
      expect(product.category).toBe(category);
    });

    it('should have 8 predefined categories', () => {
      expect(validCategories).toHaveLength(8);
    });
  });

  describe('Product age range', () => {
    it('should represent age in months', () => {
      const product = createMockProduct({
        recommendedAgeStart: 0, // 신생아
        recommendedAgeEnd: 36, // 3세
      });

      expect(product.recommendedAgeStart).toBe(0);
      expect(product.recommendedAgeEnd).toBe(36);
    });

    it('should handle products suitable for wide age range', () => {
      const product = createMockProduct({
        recommendedAgeStart: 0,
        recommendedAgeEnd: 120, // 10세까지
      });

      const ageRangeMonths = (product.recommendedAgeEnd ?? 0) - (product.recommendedAgeStart ?? 0);
      expect(ageRangeMonths).toBe(120);
    });

    it('should handle products with no age restriction', () => {
      const product = createMockProduct({
        recommendedAgeStart: undefined,
        recommendedAgeEnd: undefined,
      });

      expect(product.recommendedAgeStart).toBeUndefined();
      expect(product.recommendedAgeEnd).toBeUndefined();
    });
  });

  describe('CreateProductInput interface', () => {
    it('should create valid input with required fields only', () => {
      const input: CreateProductInput = {
        name: '소피 기린',
        brand: 'Sophie la girafe',
        category: 'toy',
      };

      expect(input.name).toBe('소피 기린');
      expect(input.brand).toBe('Sophie la girafe');
      expect(input.category).toBe('toy');
      expect(input.imageUrl).toBeUndefined();
    });

    it('should create valid input with all fields', () => {
      const input: CreateProductInput = {
        name: '아기 젖병 세트',
        brand: 'Philips Avent',
        category: 'feeding',
        imageUrl: 'https://example.com/bottle.jpg',
        recommendedAgeStart: 0,
        recommendedAgeEnd: 12,
      };

      expect(input.name).toBe('아기 젖병 세트');
      expect(input.imageUrl).toBe('https://example.com/bottle.jpg');
      expect(input.recommendedAgeStart).toBe(0);
      expect(input.recommendedAgeEnd).toBe(12);
    });
  });

  describe('Product data consistency', () => {
    it('should have updatedAt >= createdAt', () => {
      const createdAt = new Date('2024-01-01');
      const updatedAt = new Date('2024-06-01');
      const product = createMockProduct({ createdAt, updatedAt });

      expect(product.updatedAt.getTime()).toBeGreaterThanOrEqual(product.createdAt.getTime());
    });

    it('should have valid UUID-like id format', () => {
      const uuidProduct = createMockProduct({ id: '550e8400-e29b-41d4-a716-446655440000' });
      expect(uuidProduct.id).toMatch(/^[0-9a-f-]+$/i);
    });
  });
});
