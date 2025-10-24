// src/hooks/use-order-realtime.ts
import { useEffect, useRef } from 'react';
import type { Socket } from 'socket.io-client';
import { getManager } from '../config/socket.config';

type Options = { enabled?: boolean };

export function useOrderRealtime(orderCode: string, onOk?: (ok: boolean) => void, opts?: Options) {
  const onOkRef = useRef<typeof onOk>(undefined);
  onOkRef.current = onOk;

  useEffect(() => {
    const enabled = !!orderCode && opts?.enabled !== false;
    if (!enabled) return;

    const base = import.meta.env.VITE_API_BASE_URL as string;
    const socket = getManager(base, '/socket.io').socket('/payments') as Socket;

    const onConnect = () => {
      socket.emit('leave_all_orders');
      socket.emit('watch_order', { orderCode }, (ack: { ok: boolean }) => {
        if (!ack?.ok) onOkRef.current?.(false);
      });
    };

    const onUpdate = (ok: boolean) => onOkRef.current?.(ok);

    const onErr = (e: unknown) => {
      if (e instanceof Error) console.error('connect_error', e.message);
      else console.error('connect_error', e);
    };

    socket.on('connect', onConnect);
    socket.on('payment_update', onUpdate);
    socket.on('connect_error', onErr);

    return () => {
      socket.off('connect', onConnect);
      socket.off('payment_update', onUpdate);
      socket.off('connect_error', onErr);
      socket.disconnect();
    };
  }, [orderCode, opts?.enabled]);
}
