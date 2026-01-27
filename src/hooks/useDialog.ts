import { useState, useCallback } from 'react';

interface AlertOptions {
  title?: string;
  message: string;
  type?: 'success' | 'error' | 'warning' | 'info';
  confirmText?: string;
}

interface ConfirmOptions {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  type?: 'danger' | 'warning' | 'info';
}

export const useDialog = () => {
  const [alertState, setAlertState] = useState<AlertOptions & { isOpen: boolean }>({
    isOpen: false,
    message: ''
  });

  const [confirmState, setConfirmState] = useState<ConfirmOptions & { isOpen: boolean; onConfirm?: () => void }>({
    isOpen: false,
    title: '',
    message: ''
  });

  // Alert
  const showAlert = useCallback((options: AlertOptions | string) => {
    if (typeof options === 'string') {
      setAlertState({
        isOpen: true,
        message: options,
        type: 'info'
      });
    } else {
      setAlertState({
        isOpen: true,
        ...options
      });
    }
  }, []);

  const hideAlert = useCallback(() => {
    setAlertState(prev => ({ ...prev, isOpen: false }));
  }, []);

  // Confirm
  const showConfirm = useCallback((options: ConfirmOptions, onConfirm: () => void) => {
    setConfirmState({
      isOpen: true,
      ...options,
      onConfirm
    });
  }, []);

  const hideConfirm = useCallback(() => {
    setConfirmState(prev => ({ ...prev, isOpen: false, onConfirm: undefined }));
  }, []);

  const handleConfirm = useCallback(() => {
    if (confirmState.onConfirm) {
      confirmState.onConfirm();
    }
    hideConfirm();
  }, [confirmState.onConfirm, hideConfirm]);

  return {
    // Alert
    alertState,
    showAlert,
    hideAlert,
    // Confirm
    confirmState,
    showConfirm,
    hideConfirm,
    handleConfirm
  };
};
