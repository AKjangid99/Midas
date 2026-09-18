import {
  createContext,
  use,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
} from 'react';

import { errorFeedback, successFeedback } from '@/lib/haptics';

export type ToastVariant = 'success' | 'error' | 'info';

export type ToastOptions = {
  variant: ToastVariant;
  title: string;
  detail?: string;
};

export type Toast = ToastOptions & { id: number };

const DURATION_MS: Record<ToastVariant, number> = {
  success: 3000,
  info: 3000,
  error: 4500,
};

type ToastContextValue = {
  toast: Toast | null;
  show: (options: ToastOptions) => void;
  dismiss: () => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

function useToastContext() {
  const value = use(ToastContext);
  if (!value) throw new Error('useToast must be used within a <ToastProvider />');
  return value;
}

export function useToast() {
  const { show } = useToastContext();
  return useMemo(() => ({ show }), [show]);
}

export function useCurrentToast() {
  const { toast, dismiss } = useToastContext();
  return { toast, dismiss };
}

export function ToastProvider({ children }: PropsWithChildren) {
  const [toast, setToast] = useState<Toast | null>(null);
  const nextId = useRef(1);

  const show = useCallback((options: ToastOptions) => {
    if (options.variant === 'success') successFeedback();
    if (options.variant === 'error') errorFeedback();

    setToast({ ...options, id: nextId.current++ });
  }, []);

  const dismiss = useCallback(() => setToast(null), []);

  useEffect(() => {
    if (!toast) return;

    const timer = setTimeout(dismiss, DURATION_MS[toast.variant]);
    return () => clearTimeout(timer);
  }, [toast, dismiss]);

  const value = useMemo(() => ({ toast, show, dismiss }), [toast, show, dismiss]);

  return <ToastContext value={value}>{children}</ToastContext>;
}
