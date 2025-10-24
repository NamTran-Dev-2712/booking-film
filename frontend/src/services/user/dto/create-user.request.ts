import type { Sex } from '../../../common/constants/sex.constants';
import type { Role } from '../../../common/constants/user.constants';

export interface CreateUserRequest {
  full_name: string;
  phone: string;
  email: string;
  password: string;
  birthday: string;
  sex: Sex;
  role: Role;
  avatar: File;
}
