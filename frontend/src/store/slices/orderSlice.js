import { apiSlice } from './apiSlice';

export const orderApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    createOrder: builder.mutation({
      query: (data) => ({ url: '/orders', method: 'POST', body: data }),
      invalidatesTags: ['Order'],
    }),
    getMyOrders: builder.query({
      query: (params) => ({ url: '/orders/my', params }),
      providesTags: ['Order'],
    }),
    getOrder: builder.query({
      query: (id) => `/orders/${id}`,
      providesTags: (r, e, id) => [{ type: 'Order', id }],
    }),
    reorder: builder.mutation({
      query: (id) => ({ url: `/orders/${id}/reorder`, method: 'POST' }),
      invalidatesTags: ['Order'],
    }),
    // Admin
    getAllOrders: builder.query({
      query: (params) => ({ url: '/admin/orders', params }),
      providesTags: ['Order'],
    }),
    updateOrderStatus: builder.mutation({
      query: ({ id, ...data }) => ({ url: `/admin/orders/${id}/status`, method: 'PATCH', body: data }),
      invalidatesTags: ['Order'],
    }),
    getAnalytics: builder.query({
      query: (params) => ({ url: '/admin/orders/analytics', params }),
    }),
    // Payments
    createPaymentIntent: builder.mutation({
      query: (data) => ({ url: '/payments/create-intent', method: 'POST', body: data }),
    }),
    confirmPayment: builder.mutation({
      query: (data) => ({ url: '/payments/confirm', method: 'POST', body: data }),
      invalidatesTags: ['Order'],
    }),
    validateCoupon: builder.query({
      query: ({ code, orderAmount }) => `/payments/validate-coupon?code=${code}&orderAmount=${orderAmount}`,
    }),
  }),
});

export const {
  useCreateOrderMutation, useGetMyOrdersQuery, useGetOrderQuery, useReorderMutation,
  useGetAllOrdersQuery, useUpdateOrderStatusMutation, useGetAnalyticsQuery,
  useCreatePaymentIntentMutation, useConfirmPaymentMutation, useValidateCouponQuery,
} = orderApiSlice;
