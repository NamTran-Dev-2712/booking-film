import type {
  SnackOrderBy,
  SnackStatus,
  SnackType,
} from '../../../common/constants/snack.constants';

export interface GetSnackRequest {
  page: number;
  limit: number;
  min_price?: number;
  max_price?: number;
  search?: string;
  type?: SnackType;
  cinemaId?: number;
  orderBy?: SnackOrderBy;
}

export interface UpdateSnackCinemaRequest {
  status: SnackStatus;
}
