import type { Role } from '../../../common/constants/user.constants';
import type { Sex } from '../../../common/constants/sex.constants';
import type { Status } from '../../../common/constants/status.constants';

export interface UserResponse {
  id: number;
  full_name: string;
  email: string;
  phone: string | null;
  birthday: Date | null;
  sex: Sex | null;
  role: Role;
  status: Status;
  avatar: string | null;
}

export interface GetUserResponse {
  users: UserResponse[];
  total: number;
  page: number;
  limit: number;
}

export interface GetUserStatisticResponse {
  total_user_manager: number;
  increase_all_in_month: number;
  increase_user_in_month: number;
  total_manager: number;
  total_user: number;
  average_age: number | null;
}
