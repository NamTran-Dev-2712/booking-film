import type { Sex } from '../../../common/constants/sex.constants';

export interface RegisterRequest {
  full_name: string;
  phone: string;
  email: string;
  password: string;
  birthday: string;
  sex: Sex;
  avatar?: File;
}
