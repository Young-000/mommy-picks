export interface Review {
  id: string;
  userId: string;
  productId: string;
  childId: string;
  startAgeMonth: number; // 사용 시작 월령
  endAgeMonth: number; // 사용 종료 월령
  rating: number; // 1-5
  comment?: string; // 한줄평 (선택)
  pros?: string; // 장점 (선택)
  cons?: string; // 단점 (선택)
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateReviewInput {
  productId: string;
  childId: string;
  startAgeMonth: number;
  endAgeMonth: number;
  rating: number;
  comment?: string;
  pros?: string;
  cons?: string;
}

export function getUsageDuration(review: Review): number {
  return review.endAgeMonth - review.startAgeMonth;
}
