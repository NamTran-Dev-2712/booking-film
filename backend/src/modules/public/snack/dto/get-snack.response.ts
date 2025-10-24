import { PopcornDrinkType, SnackStatus } from '@prisma/client';

export interface SnackResponse {
  id: number;
  name: string;
  thumbnail: string;
  public_id: string | null;
  description: string | null;
  price: number;
  type: PopcornDrinkType;
  status?: SnackStatus;
}

export interface GetSnackResponse {
  snacks: SnackResponse[];
  total: number;
  page: number;
  limit: number;
}

export interface GetSnackStatisticResponse {
  total_snack: number;
  increase_in_month: number;
  total_popcorn: number;
  total_drink: number;
  total_combo: number;
}
