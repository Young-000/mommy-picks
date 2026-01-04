export interface Child {
  id: string;
  userId: string;
  nickname: string;
  birthMonth: Date; // 생년월
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateChildInput {
  nickname: string;
  birthMonth: Date;
}

export function calculateAgeInMonths(birthMonth: Date, referenceDate: Date = new Date()): number {
  const yearDiff = referenceDate.getFullYear() - birthMonth.getFullYear();
  const monthDiff = referenceDate.getMonth() - birthMonth.getMonth();
  return yearDiff * 12 + monthDiff;
}
