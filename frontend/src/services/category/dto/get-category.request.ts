import type { FilterOrderBy } from '../../../common/constants/filter.constants';

export interface GetCategoryRequest {
  page: number;
  limit: number;
  search?: string;
  sort?: FilterOrderBy;
}
