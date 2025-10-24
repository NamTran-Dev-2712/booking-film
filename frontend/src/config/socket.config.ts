import { Manager } from 'socket.io-client';

declare global {
  interface Window {
    __SOCKET_MGR__?: Manager;
  }
}

export function getManager(base: string, path = '/socket.io'): Manager {
  const baseOrigin = new URL(base).origin;

  const w = window as Window;
  if (!w.__SOCKET_MGR__) {
    w.__SOCKET_MGR__ = new Manager(baseOrigin, {
      path,
      transports: ['websocket'],
      withCredentials: true,
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
      timeout: 10000,
    });
  }
  return w.__SOCKET_MGR__;
}
