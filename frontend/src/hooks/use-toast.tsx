import { useContext } from 'react';
import { ToastContext } from '../providers/toast.provider';

export const useToast = () => {
  const toastRef = useContext(ToastContext);
  if (!toastRef) {
    throw new Error('useToast = () => {must be used within a ToastProvider');
  }
  return toastRef;
};
