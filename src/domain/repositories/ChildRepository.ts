import { Child, CreateChildInput } from '../entities/Child';

export interface ChildRepository {
  findByUserId(userId: string): Promise<Child[]>;
  findById(id: string): Promise<Child | null>;
  create(userId: string, input: CreateChildInput): Promise<Child>;
  update(id: string, input: Partial<CreateChildInput>): Promise<Child>;
  delete(id: string): Promise<void>;
}
