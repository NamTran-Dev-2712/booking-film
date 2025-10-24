import type { Sex } from '../../../common/constants/sex.constants';
import type { Status } from '../../../common/constants/status.constants';
import type { Role } from '../../../common/constants/user.constants';

export interface GetUserRequest {
  page: number;
  limit: number;
  sex?: Sex;
  min_age?: number;
  max_age?: number;
  status?: Status;
  role?: Role;
  search?: string;
}
