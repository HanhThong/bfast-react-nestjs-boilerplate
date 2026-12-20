import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import type { ParseKeys } from 'i18next';
import { APP_NAME } from './config';
import type { AppDispatch, RootState } from './store';

export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();

export function usePageTitle(key: ParseKeys | null): void {
  const { t, i18n } = useTranslation();
  useEffect(() => {
    document.title = key ? `${t(key)} · ${APP_NAME}` : APP_NAME;
  }, [key, t, i18n.resolvedLanguage]);
}
