import { configureStore } from '@reduxjs/toolkit';
import { useDispatch, useSelector } from 'react-redux';
import type { TypedUseSelectorHook } from 'react-redux';
import tellerReducer from './slices/tellerSlice';

export const store = configureStore({
  reducer: {
    teller: tellerReducer,
  },
});

// 1. Ekspor tipe data store
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

// 2. Satukan pembuatan kustom hooks langsung di sini
export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
