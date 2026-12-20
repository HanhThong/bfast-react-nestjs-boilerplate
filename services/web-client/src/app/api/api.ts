import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithRenewal } from './base-query';

// The types below mirror the request and response DTOs of app-service (`src/features/**/*.dto.ts`): change both together.

export interface User {
  id: string;
  username: string;
  name: string;
}

export interface Tokens {
  accessToken: string;
}

export interface RegisterRequest {
  username: string;
  password: string;
  name: string;
}

export interface LogInRequest {
  username: string;
  password: string;
}

export interface UpdateMeRequest {
  name: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

/** Every call the web makes to app-service. The refresh token is never here: it travels in its HttpOnly cookie. */
export const api = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithRenewal,
  tagTypes: ['users'],
  endpoints: (build) => ({
    register: build.mutation<User, RegisterRequest>({
      query: (body) => ({ url: '/auth/register', method: 'POST', body }),
    }),
    logIn: build.mutation<Tokens, LogInRequest>({
      query: (body) => ({ url: '/auth/login', method: 'POST', body }),
    }),
    refreshSession: build.mutation<Tokens, void>({
      query: () => ({ url: '/auth/refresh', method: 'POST', body: {} }),
    }),
    logOut: build.mutation<void, void>({
      query: () => ({ url: '/auth/logout', method: 'POST', body: {} }),
    }),
    getMe: build.query<User, void>({
      query: () => ({ url: '/users/me' }),
      providesTags: ['users'],
    }),
    updateMe: build.mutation<User, UpdateMeRequest>({
      query: (body) => ({ url: '/users/me', method: 'PATCH', body }),
      invalidatesTags: ['users'],
    }),
    changePassword: build.mutation<void, ChangePasswordRequest>({
      query: (body) => ({ url: '/users/me/password', method: 'PUT', body }),
      invalidatesTags: ['users'],
    }),
  }),
});

export const {
  useRegisterMutation,
  useLogInMutation,
  useRefreshSessionMutation,
  useLogOutMutation,
  useGetMeQuery,
  useUpdateMeMutation,
  useChangePasswordMutation,
} = api;
