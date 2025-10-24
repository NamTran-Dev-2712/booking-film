import type { FilterOrderBy } from '../../../common/constants/filter.constants';

export interface GetTheaterRequest {
  page: number;
  limit: number;
  name?: string;
  sort?: FilterOrderBy;
}
