import { apiSlice } from './apiSlice';

export const reviewApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getItemReviews: builder.query({
      query: ({ menuItemId, page = 1, limit = 10 }) =>
        `/reviews/item/${menuItemId}?page=${page}&limit=${limit}`,
      providesTags: (result, error, { menuItemId }) => [{ type: 'Review', id: menuItemId }],
    }),
    submitReview: builder.mutation({
      query: (data) => ({ url: '/reviews', method: 'POST', body: data }),
      invalidatesTags: ['Review', 'Menu'],
    }),
    // Admin
    getAllReviews: builder.query({
      query: (params) => ({ url: '/admin/reviews', params }),
      providesTags: ['Review'],
    }),
    replyToReview: builder.mutation({
      query: ({ id, text }) => ({ url: `/admin/reviews/${id}/reply`, method: 'PATCH', body: { text } }),
      invalidatesTags: ['Review'],
    }),
    toggleReviewVisibility: builder.mutation({
      query: (id) => ({ url: `/admin/reviews/${id}/visibility`, method: 'PATCH' }),
      invalidatesTags: ['Review'],
    }),
  }),
});

export const {
  useGetItemReviewsQuery,
  useSubmitReviewMutation,
  useGetAllReviewsQuery,
  useReplyToReviewMutation,
  useToggleReviewVisibilityMutation,
} = reviewApiSlice;
