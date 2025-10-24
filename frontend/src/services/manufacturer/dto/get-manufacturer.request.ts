import type { FilterOrderBy } from '../../../common/constants/filter.constants';

export interface GetManufacturerRequest {
  page: number;
  limit: number;
  search?: string;
  sort?: FilterOrderBy;
}
