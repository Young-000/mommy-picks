import { SupabaseClient } from '@supabase/supabase-js';
import { SupabaseProductRepository } from '@/data/repositories/SupabaseProductRepository';
import { CreateProductInput, ProductCategory } from '@/domain/entities/Product';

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
    _mockChain: mockChain, // 테스트에서 접근용
  } as unknown as SupabaseClient & { _mockChain: typeof mockChain };
}

// 샘플 DB 행 데이터
const sampleProductRow = {
  id: 'product-1',
  name: '레고 듀플로 기차세트',
  brand: 'LEGO',
  category: 'toy',
  image_url: 'https://example.com/lego.jpg',
  recommended_age_start: 18,
  recommended_age_end: 60,
  created_at: '2024-01-01T00:00:00Z',
  updated_at: '2024-01-01T00:00:00Z',
};

describe('SupabaseProductRepository', () => {
  describe('findAll', () => {
    it('should return all products', async () => {
      const mockClient = createMockSupabaseClient({
        selectData: [sampleProductRow, { ...sampleProductRow, id: 'product-2', name: '다른 제품' }],
      });
      const repository = new SupabaseProductRepository(mockClient);

      const products = await repository.findAll();

      expect(products).toHaveLength(2);
      expect(products[0].id).toBe('product-1');
      expect(products[0].name).toBe('레고 듀플로 기차세트');
      expect(mockClient.from).toHaveBeenCalledWith('products');
    });

    it('should map snake_case to camelCase', async () => {
      const mockClient = createMockSupabaseClient({
        selectData: [sampleProductRow],
      });
      const repository = new SupabaseProductRepository(mockClient);

      const products = await repository.findAll();

      expect(products[0].imageUrl).toBe('https://example.com/lego.jpg');
      expect(products[0].recommendedAgeStart).toBe(18);
      expect(products[0].recommendedAgeEnd).toBe(60);
    });

    it('should convert date strings to Date objects', async () => {
      const mockClient = createMockSupabaseClient({
        selectData: [sampleProductRow],
      });
      const repository = new SupabaseProductRepository(mockClient);

      const products = await repository.findAll();

      expect(products[0].createdAt).toBeInstanceOf(Date);
      expect(products[0].updatedAt).toBeInstanceOf(Date);
    });

    it('should throw error on database failure', async () => {
      const mockClient = createMockSupabaseClient({
        error: { message: 'Database error', code: 'PGRST000' },
      });
      const repository = new SupabaseProductRepository(mockClient);

      await expect(repository.findAll()).rejects.toEqual({
        message: 'Database error',
        code: 'PGRST000',
      });
    });
  });

  describe('findById', () => {
    it('should return product by id', async () => {
      const mockClient = createMockSupabaseClient({
        singleData: sampleProductRow,
      });
      const repository = new SupabaseProductRepository(mockClient);

      const product = await repository.findById('product-1');

      expect(product).not.toBeNull();
      expect(product?.id).toBe('product-1');
      expect(mockClient._mockChain.eq).toHaveBeenCalledWith('id', 'product-1');
    });

    it('should return null when product not found', async () => {
      const mockClient = createMockSupabaseClient({
        singleData: null,
        error: { message: 'Not found', code: 'PGRST116' },
      });
      const repository = new SupabaseProductRepository(mockClient);

      const product = await repository.findById('non-existent');

      expect(product).toBeNull();
    });
  });

  describe('findByCategory', () => {
    it('should return products by category', async () => {
      const toyProducts = [
        sampleProductRow,
        { ...sampleProductRow, id: 'product-2', name: '다른 장난감' },
      ];
      const mockClient = createMockSupabaseClient({
        selectData: toyProducts,
      });
      const repository = new SupabaseProductRepository(mockClient);

      const products = await repository.findByCategory('toy');

      expect(products).toHaveLength(2);
      expect(mockClient._mockChain.eq).toHaveBeenCalledWith('category', 'toy');
    });

    it('should return empty array for category with no products', async () => {
      const mockClient = createMockSupabaseClient({
        selectData: [],
      });
      const repository = new SupabaseProductRepository(mockClient);

      const products = await repository.findByCategory('stroller');

      expect(products).toHaveLength(0);
    });
  });

  describe('create', () => {
    it('should create a new product', async () => {
      const newProductInput: CreateProductInput = {
        name: '새 제품',
        brand: 'Brand',
        category: 'toy' as ProductCategory,
        imageUrl: 'https://example.com/new.jpg',
        recommendedAgeStart: 12,
        recommendedAgeEnd: 36,
      };

      const createdRow = {
        ...sampleProductRow,
        id: 'new-product-id',
        name: newProductInput.name,
        brand: newProductInput.brand,
        image_url: newProductInput.imageUrl,
        recommended_age_start: newProductInput.recommendedAgeStart,
        recommended_age_end: newProductInput.recommendedAgeEnd,
      };

      const mockClient = createMockSupabaseClient({
        singleData: createdRow,
      });
      const repository = new SupabaseProductRepository(mockClient);

      const product = await repository.create(newProductInput);

      expect(product.name).toBe('새 제품');
      expect(product.id).toBe('new-product-id');
      expect(mockClient._mockChain.insert).toHaveBeenCalled();
    });

    it('should handle product creation with minimal fields', async () => {
      const minimalInput: CreateProductInput = {
        name: '최소 제품',
        brand: 'Unknown',
        category: 'etc' as ProductCategory,
      };

      const createdRow = {
        id: 'minimal-product',
        name: minimalInput.name,
        brand: minimalInput.brand,
        category: minimalInput.category,
        image_url: null,
        recommended_age_start: null,
        recommended_age_end: null,
        created_at: '2024-01-01T00:00:00Z',
        updated_at: '2024-01-01T00:00:00Z',
      };

      const mockClient = createMockSupabaseClient({
        singleData: createdRow,
      });
      const repository = new SupabaseProductRepository(mockClient);

      const product = await repository.create(minimalInput);

      expect(product.name).toBe('최소 제품');
      // DB에서 null로 반환됨
      expect(product.imageUrl).toBeNull();
    });
  });

  describe('update', () => {
    it('should update product fields', async () => {
      const updatedRow = {
        ...sampleProductRow,
        name: '수정된 이름',
        updated_at: '2024-06-01T00:00:00Z',
      };

      const mockClient = createMockSupabaseClient({
        singleData: updatedRow,
      });
      const repository = new SupabaseProductRepository(mockClient);

      const product = await repository.update('product-1', { name: '수정된 이름' });

      expect(product.name).toBe('수정된 이름');
      expect(mockClient._mockChain.update).toHaveBeenCalled();
      expect(mockClient._mockChain.eq).toHaveBeenCalledWith('id', 'product-1');
    });

    it('should only update provided fields', async () => {
      const mockClient = createMockSupabaseClient({
        singleData: { ...sampleProductRow, brand: '새 브랜드' },
      });
      const repository = new SupabaseProductRepository(mockClient);

      await repository.update('product-1', { brand: '새 브랜드' });

      // update가 호출되었는지 확인
      expect(mockClient._mockChain.update).toHaveBeenCalled();
    });
  });

  describe('delete', () => {
    it('should delete product by id', async () => {
      const mockClient = createMockSupabaseClient();
      // delete 체인 결과 재설정
      mockClient._mockChain.eq.mockImplementation(() => ({ error: null }));

      const repository = new SupabaseProductRepository(mockClient);

      await expect(repository.delete('product-1')).resolves.not.toThrow();
      expect(mockClient._mockChain.delete).toHaveBeenCalled();
      expect(mockClient._mockChain.eq).toHaveBeenCalledWith('id', 'product-1');
    });

    it('should throw error on delete failure', async () => {
      const mockClient = createMockSupabaseClient();
      mockClient._mockChain.eq.mockImplementation(() => ({
        error: { message: 'Delete failed', code: 'PGRST000' },
      }));

      const repository = new SupabaseProductRepository(mockClient);

      await expect(repository.delete('product-1')).rejects.toEqual({
        message: 'Delete failed',
        code: 'PGRST000',
      });
    });
  });
});
