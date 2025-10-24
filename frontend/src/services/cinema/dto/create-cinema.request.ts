export interface CreateCinemaRequest {
  name: string;
  province: string;
  userId: number;
  image?: File;
  ward: string;
  addressDetail: string;
}
