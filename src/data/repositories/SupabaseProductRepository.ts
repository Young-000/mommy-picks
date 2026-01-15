import { SupabaseClient } from '@supabase/supabase-js';
import { Product, CreateProductInput, ProductCategory } from '@/domain/entities/Product';
import { ProductRepository } from '@/domain/repositories/ProductRepository';

export class SupabaseProductRepository implements ProductRepository {
  constructor(private supabase: SupabaseClient) {}

  async findAll(): Promise<Product[]> {
    const { data, error } = await this.supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data.map(this.mapToEntity);
  }

  async findById(id: string): Promise<Product | null> {
    const { data, error } = await this.supabase
      .from('products')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      // PGRST116 is "Row not found" - expected case
      if (error.code === 'PGRST116') {
        return null;
      }
      // Log unexpected errors and throw
      console.error('[ProductRepository] findById error:', {
        id,
        code: error.code,
        message: error.message,
      });
      throw error;
    }
    return this.mapToEntity(data);
  }

  async findByCategory(category: string): Promise<Product[]> {
    const { data, error } = await this.supabase
      .from('products')
      .select('*')
      .eq('category', category)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data.map(this.mapToEntity);
  }

  async create(input: CreateProductInput): Promise<Product> {
    const { data, error } = await this.supabase
      .from('products')
      .insert({
        name: input.name,
        brand: input.brand,
        category: input.category,
        image_url: input.imageUrl,
        recommended_age_start: input.recommendedAgeStart,
        recommended_age_end: input.recommendedAgeEnd,
      })
      .select()
      .single();

    if (error) throw error;
    return this.mapToEntity(data);
  }

  async update(id: string, input: Partial<CreateProductInput>): Promise<Product> {
    const updateData: Record<string, unknown> = {};
    if (input.name) updateData.name = input.name;
    if (input.brand) updateData.brand = input.brand;
    if (input.category) updateData.category = input.category;
    if (input.imageUrl !== undefined) updateData.image_url = input.imageUrl;
    if (input.recommendedAgeStart !== undefined) updateData.recommended_age_start = input.recommendedAgeStart;
    if (input.recommendedAgeEnd !== undefined) updateData.recommended_age_end = input.recommendedAgeEnd;

    const { data, error } = await this.supabase
      .from('products')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return this.mapToEntity(data);
  }

  async delete(id: string): Promise<void> {
    const { error } = await this.supabase
      .from('products')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }

  private mapToEntity(row: Record<string, unknown>): Product {
    return {
      id: row.id as string,
      name: row.name as string,
      brand: row.brand as string,
      category: row.category as ProductCategory,
      imageUrl: row.image_url as string | undefined,
      recommendedAgeStart: row.recommended_age_start as number | undefined,
      recommendedAgeEnd: row.recommended_age_end as number | undefined,
      createdAt: new Date(row.created_at as string),
      updatedAt: new Date(row.updated_at as string),
    };
  }
}
