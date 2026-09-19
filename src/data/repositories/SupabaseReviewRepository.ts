import { SupabaseClient } from '@supabase/supabase-js';
import { Review, CreateReviewInput } from '@/domain/entities/Review';
import { ReviewRepository } from '@/domain/repositories/ReviewRepository';

export class SupabaseReviewRepository implements ReviewRepository {
  constructor(private supabase: SupabaseClient) {}

  async findAll(): Promise<Review[]> {
    const { data, error } = await this.supabase
      .from('reviews')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data.map(this.mapToEntity);
  }

  async findById(id: string): Promise<Review | null> {
    const { data, error } = await this.supabase
      .from('reviews')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      // PGRST116 is "Row not found" - expected case
      if (error.code === 'PGRST116') {
        return null;
      }
      // Log unexpected errors and throw
      console.error('[ReviewRepository] findById error:', {
        id,
        code: error.code,
        message: error.message,
      });
      throw error;
    }
    return this.mapToEntity(data);
  }

  async findByProductId(productId: string): Promise<Review[]> {
    const { data, error } = await this.supabase
      .from('reviews')
      .select('*')
      .eq('product_id', productId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data.map(this.mapToEntity);
  }

  async findByUserId(userId: string): Promise<Review[]> {
    const { data, error } = await this.supabase
      .from('reviews')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data.map(this.mapToEntity);
  }

  async create(userId: string, input: CreateReviewInput): Promise<Review> {
    const { data, error } = await this.supabase
      .from('reviews')
      .insert({
        user_id: userId,
        product_id: input.productId,
        child_id: input.childId,
        start_age_month: input.startAgeMonth,
        end_age_month: input.endAgeMonth,
        rating: input.rating,
        comment: input.comment,
        pros: input.pros,
        cons: input.cons,
      })
      .select()
      .single();

    if (error) throw error;
    return this.mapToEntity(data);
  }

  async update(id: string, input: Partial<CreateReviewInput>): Promise<Review> {
    const updateData: Record<string, unknown> = {};
    if (input.startAgeMonth !== undefined) updateData.start_age_month = input.startAgeMonth;
    if (input.endAgeMonth !== undefined) updateData.end_age_month = input.endAgeMonth;
    if (input.rating !== undefined) updateData.rating = input.rating;
    if (input.comment !== undefined) updateData.comment = input.comment;
    if (input.pros !== undefined) updateData.pros = input.pros;
    if (input.cons !== undefined) updateData.cons = input.cons;

    const { data, error } = await this.supabase
      .from('reviews')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return this.mapToEntity(data);
  }

  async delete(id: string): Promise<void> {
    const { error } = await this.supabase
      .from('reviews')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }

  private mapToEntity(row: Record<string, unknown>): Review {
    return {
      id: row.id as string,
      userId: row.user_id as string,
      productId: row.product_id as string,
      childId: row.child_id as string,
      startAgeMonth: row.start_age_month as number,
      endAgeMonth: row.end_age_month as number,
      rating: row.rating as number,
      comment: row.comment as string | undefined,
      pros: row.pros as string | undefined,
      cons: row.cons as string | undefined,
      createdAt: new Date(row.created_at as string),
      updatedAt: new Date(row.updated_at as string),
    };
  }
}
