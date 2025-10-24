export interface IResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
  };
  errors?: {
    retryAfter?: number;
    limit?: number;
    [key: string]: any;
  };
  statusCode?: number;
  timestamp?: string;
}
