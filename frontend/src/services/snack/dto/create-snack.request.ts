import type { SnackType } from '../../../common/constants/snack.constants';

export interface CreateSnackRequest {
  name: string;
  price: number;
  thumbnail?: File;
  description?: string;
  type: SnackType;
}
