import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { pushToast } from '../features/toast/toastSlice';
import type { AppDispatch, RootState } from './store';

export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();

export function useToast() {
  const dispatch = useAppDispatch();
  return useCallback(
    (type: 'info' | 'success' | 'error', message: string) => dispatch(pushToast(type, message)),
    [dispatch],
  );
}
