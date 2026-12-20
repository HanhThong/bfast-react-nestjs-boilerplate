import { Navigate, Outlet, useLocation } from 'react-router';
import { useAppSelector } from '../../app/hooks';
import { LoadingScreen } from './LoadingScreen';
import { selectSessionStatus } from './session-slice';

export interface FromState {
  from?: string;
}

export function RequireAuth() {
  const status = useAppSelector(selectSessionStatus);
  const location = useLocation();
  if (status === 'restoring') return <LoadingScreen />;
  if (status === 'signedOut') {
    return <Navigate to="/sign-in" replace state={{ from: location.pathname + location.search } satisfies FromState} />;
  }
  return <Outlet />;
}

export function GuestOnly() {
  const status = useAppSelector(selectSessionStatus);
  const location = useLocation();
  if (status === 'restoring') return <LoadingScreen />;
  if (status === 'signedIn') return <Navigate to={(location.state as FromState | null)?.from ?? '/'} replace />;
  return <Outlet />;
}
