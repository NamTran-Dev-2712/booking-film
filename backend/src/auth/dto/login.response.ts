import { Role, Sex, UserStatus } from '@prisma/client';

export interface LoginResponse {
  id: number;
  full_name: string;
  email: string;
  phone: string | null;
  password: boolean;
  avatar: string | null;
  public_id: string | null;
  role: Role;
  birthday: Date | null;
  sex: Sex | null;
  status: UserStatus;
}
