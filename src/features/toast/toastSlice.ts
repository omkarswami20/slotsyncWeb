import { createSlice, nanoid, type PayloadAction } from '@reduxjs/toolkit';

export interface Toast {
  id: string;
  type: 'info' | 'success' | 'error';
  message: string;
}

const slice = createSlice({
  name: 'toast',
  initialState: [] as Toast[],
  reducers: {
    pushToast: {
      reducer: (state, action: PayloadAction<Toast>) => {
        state.push(action.payload);
      },
      prepare: (type: Toast['type'], message: string) => ({
        payload: { id: nanoid(), type, message },
      }),
    },
    dismissToast: (state, action: PayloadAction<string>) =>
      state.filter((t) => t.id !== action.payload),
  },
});

export const { pushToast, dismissToast } = slice.actions;
export default slice.reducer;
