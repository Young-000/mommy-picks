export interface Product {
  id: string;
  name: string;
  brand: string;
  category: ProductCategory;
  imageUrl?: string;
  recommendedAgeStart?: number; // 월령
  recommendedAgeEnd?: number;
  createdAt: Date;
  updatedAt: Date;
}

export type ProductCategory =
  | 'toy'
  | 'book'
  | 'feeding'
  | 'diaper'
  | 'clothing'
  | 'stroller'
  | 'furniture'
  | 'etc';

export interface CreateProductInput {
  name: string;
  brand: string;
  category: ProductCategory;
  imageUrl?: string;
  recommendedAgeStart?: number;
  recommendedAgeEnd?: number;
}
