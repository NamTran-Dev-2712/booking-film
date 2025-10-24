export interface TransactionResponse {
  id: number;
  movieSnapshotId: number;
  userId: number;
  scheduleId: number;
  totalTicket: number;
  totalPrice: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface TransactionSnackResponse {
  id: number;
  transactionId: number;
  snackId: number;
  quantity: number;
  totalPrice: number;
  createdAt: Date;
  updatedAt: Date;
}
