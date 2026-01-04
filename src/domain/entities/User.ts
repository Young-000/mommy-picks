export interface User {
  id: string;
  email: string;
  nickname: string;
  isAdmin: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateUserInput {
  email: string;
  nickname: string;
}
