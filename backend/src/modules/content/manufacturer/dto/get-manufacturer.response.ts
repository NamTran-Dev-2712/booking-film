export interface ManufacturerResponse {
  id: number;
  name: string;
  created_at: Date;
  updated_at: Date;
}

export interface GetManufacturerResponse {
  manufacturers: ManufacturerResponse[];
  total: number;
  page: number;
  limit: number;
}

export interface GetAllManufacturersResponse {
  manufacturers: ManufacturerResponse[];
  total: number;
}

export interface GetManufacturerStatisticResponse {
  total: number;
  increase_in_month: number;
}
