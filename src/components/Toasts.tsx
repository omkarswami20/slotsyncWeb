import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { dismissToast, type Toast } from '../features/toast/toastSlice';

function ToastItem({ toast }: { toast: Toast }) {
  const dispatch = useAppDispatch();
  useEffect(() => {
    const timer = setTimeout(
      () => dispatch(dismissToast(toast.id)),
      toast.type === 'error' ? 6000 : 3500,
    );
    return () => clearTimeout(timer);
  }, [dispatch, toast.id, toast.type]);
  return <div className={`toast ${toast.type}`}>{toast.message}</div>;
}

export function Toasts() {
  const toasts = useAppSelector((s) => s.toast);
  return (
    <div className="toasts" role="status" aria-live="polite">
      {toasts.map((t) => (
        <ToastItem key={t.id} toast={t} />
      ))}
    </div>
  );
}
