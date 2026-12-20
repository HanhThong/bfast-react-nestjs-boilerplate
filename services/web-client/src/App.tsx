import { useEffect } from 'react';
import { Navigate, Outlet, Route, Routes } from 'react-router';
import { useAppDispatch } from './app/hooks';
import { LanguageMenu } from './features/language/LanguageMenu';
import { PageLayout } from './app/PageLayout';
import { AccountMenu } from './features/account-menu/AccountMenu';
import { restoreSession } from './features/auth/restore-session';
import { GuestOnly, RequireAuth } from './features/auth/route-guards';
import { SignInPage } from './features/auth/sign-in/SignInPage';
import { SignUpPage } from './features/auth/sign-up/SignUpPage';
import { HomePage } from './features/home/HomePage';

export function App() {
  const dispatch = useAppDispatch();
  useEffect(() => {
    void restoreSession(dispatch);
  }, [dispatch]);

  return (
    <Routes>
      <Route
        element={
          <PageLayout end={<LanguageMenu />}>
            <Outlet />
          </PageLayout>
        }
      >
        <Route element={<GuestOnly />}>
          <Route path="/sign-in" element={<SignInPage />} />
          <Route path="/sign-up" element={<SignUpPage />} />
        </Route>
      </Route>
      <Route
        element={
          <PageLayout end={<AccountMenu />}>
            <Outlet />
          </PageLayout>
        }
      >
        <Route element={<RequireAuth />}>
          <Route path="/" element={<HomePage />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
