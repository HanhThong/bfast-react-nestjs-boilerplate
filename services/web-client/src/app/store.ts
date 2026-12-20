import { combineSlices, configureStore } from '@reduxjs/toolkit';
import { sessionSlice } from '../features/auth/session-slice';
import { api } from './api/api';

const rootReducer = combineSlices(sessionSlice, api);

export function makeStore() {
  return configureStore({
    reducer: rootReducer,
    middleware: (getDefault) => getDefault().concat(api.middleware),
  });
}

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<typeof rootReducer>;
export type AppDispatch = AppStore['dispatch'];
