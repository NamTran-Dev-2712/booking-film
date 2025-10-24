import type { Sex } from '../../../common/constants/sex.constants';
import type { Status } from '../../../common/constants/status.constants';
import type { Role } from '../../../common/constants/user.constants';

export interface LoginResponse {
  id: number;
  full_name: string;
  email: string;
  phone: string;
  password: boolean;
  avatar: string | null;
  public_id: string | null;
  role: Role;
  birthday: Date;
  sex: Sex;
  status: Status;
}
