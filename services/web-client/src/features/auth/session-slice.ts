import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

/** The access token lives in memory only, never in localStorage, where any script could read it. */
export interface SessionState {
  status: 'restoring' | 'signedIn' | 'signedOut';
  accessToken: string | null;
  notice: 'signedOut' | 'sessionEnded' | null;
}

const initialState: SessionState = { status: 'restoring', accessToken: null, notice: null };

export const sessionSlice = createSlice({
  name: 'session',
  initialState,
  reducers: {
    signedIn(state, action: PayloadAction<string>) {
      state.status = 'signedIn';
      state.accessToken = action.payload;
      state.notice = null;
    },
    tokenRefreshed(state, action: PayloadAction<string>) {
      state.accessToken = action.payload;
    },
    signedOut(state, action: PayloadAction<SessionState['notice']>) {
      state.status = 'signedOut';
      state.accessToken = null;
      state.notice = action.payload;
    },
  },
  selectors: {
    selectSessionStatus: (state) => state.status,
    selectAccessToken: (state) => state.accessToken,
    selectSessionNotice: (state) => state.notice,
  },
});

export const { signedIn, tokenRefreshed, signedOut } = sessionSlice.actions;
export const { selectSessionStatus, selectAccessToken, selectSessionNotice } = sessionSlice.selectors;
