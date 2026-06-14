import { createSlice } from '@reduxjs/toolkit';
import { apiSlice } from './apiSlice';

const authApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation({ query: (creds) => ({ url: '/auth/login', method: 'POST', body: creds }) }),
    register: builder.mutation({ query: (data) => ({ url: '/auth/register', method: 'POST', body: data }) }),
    logout: builder.mutation({ query: () => ({ url: '/auth/logout', method: 'POST' }) }),
    getMe: builder.query({ query: () => '/auth/me', providesTags: ['User'] }),
    updatePassword: builder.mutation({ query: (data) => ({ url: '/auth/update-password', method: 'PATCH', body: data }) }),
  }),
});

export const { useLoginMutation, useRegisterMutation, useLogoutMutation, useGetMeQuery, useUpdatePasswordMutation } = authApiSlice;

const authSlice = createSlice({
  name: 'auth',
  initialState: { user: null, isAuthenticated: false },
  reducers: {
    setCredentials: (state, action) => {
      state.user = action.payload;
      state.isAuthenticated = true;
    },
    clearCredentials: (state) => {
      state.user = null;
      state.isAuthenticated = false;
    },
  },
});

export const { setCredentials, clearCredentials } = authSlice.actions;
export default authSlice.reducer;
export const selectCurrentUser = (state) => state.auth.user;
export const selectIsAuthenticated = (state) => state.auth.isAuthenticated;
export const selectIsAdmin = (state) => state.auth.user?.role === 'admin';
