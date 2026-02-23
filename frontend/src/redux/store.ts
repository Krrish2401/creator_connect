import { configureStore } from '@reduxjs/toolkit';
import uploadReducer from './slices/uploadSlice';

export const store = configureStore({
    reducer: {
        upload: uploadReducer,
    },
    devTools: process.env.NODE_ENV !== 'production',
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
