export const SLOW = process.env.E2E_SLOW === '1';
export const SLOW_MO_MS = SLOW ? 400 : 0;
export const HOLD_LAST_FRAME_MS = SLOW ? 1_500 : 0;
