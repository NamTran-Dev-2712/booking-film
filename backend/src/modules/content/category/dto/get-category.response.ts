export interface CategoryResponse {
  id: number;
  name_vi: string;
  name_en: string;
  created_at: Date;
  updated_at: Date;
}

export interface GetCategoryResponse {
  categories: CategoryResponse[];
  total: number;
  page: number;
  limit: number;
}

export interface GetCategoryStatisticResponse {
  total_category: number;
  total_movie: number;
  increase_in_month: number;
}
