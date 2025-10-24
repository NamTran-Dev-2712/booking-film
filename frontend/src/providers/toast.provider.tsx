import { createContext, useRef } from 'react';
import { Toast } from 'primereact/toast';
import type { PropsWithChildren, RefObject } from 'react';
import { Outlet } from 'react-router-dom';

const ToastContext = createContext<RefObject<Toast> | null>(null);

const ToastProvider = ({ children }: PropsWithChildren) => {
  const toastRef = useRef<Toast>(null!);

  return (
    <ToastContext.Provider value={toastRef}>
      <Toast ref={toastRef} position="top-right" />
      {children ?? <Outlet />}
    </ToastContext.Provider>
  );
};

export { ToastContext };

export default ToastProvider;
