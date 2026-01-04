import { Review, CreateReviewInput } from '../entities/Review';

export interface ReviewRepository {
  findAll(): Promise<Review[]>;
  findById(id: string): Promise<Review | null>;
  findByProductId(productId: string): Promise<Review[]>;
  findByUserId(userId: string): Promise<Review[]>;
  create(userId: string, input: CreateReviewInput): Promise<Review>;
  update(id: string, input: Partial<CreateReviewInput>): Promise<Review>;
  delete(id: string): Promise<void>;
}
