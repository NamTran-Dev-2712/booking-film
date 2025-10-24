export type ServerToClientEvents = {
  payment_update: (ok: boolean) => void;
};
export type ClientToServerEvents = {
  watch_order: (data: { orderCode: string }, ack: (res: { ok: boolean }) => void) => void;
};
