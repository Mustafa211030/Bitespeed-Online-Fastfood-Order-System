import { apiSlice } from './apiSlice';

export const menuApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getCatalog: builder.query({ query: () => '/menu/catalog', providesTags: ['Menu'] }),
    getMenu: builder.query({
      query: (params) => ({ url: '/menu', params }),
      providesTags: ['Menu'],
    }),
    getTrending: builder.query({ query: () => '/menu/trending', providesTags: ['Menu'] }),
    getFeatured: builder.query({ query: () => '/menu/featured', providesTags: ['Menu'] }),
    searchMenu: builder.query({ query: (q) => `/menu/search?q=${q}` }),
    getMenuItem: builder.query({ query: (id) => `/menu/${id}`, providesTags: (r, e, id) => [{ type: 'Menu', id }] }),
    // Admin
    createMenuItem: builder.mutation({
      query: (data) => ({ url: '/admin/menu', method: 'POST', body: data }),
      invalidatesTags: ['Menu'],
    }),
    updateMenuItem: builder.mutation({
      query: ({ id, ...data }) => ({ url: `/admin/menu/${id}`, method: 'PUT', body: data }),
      invalidatesTags: ['Menu'],
    }),
    deleteMenuItem: builder.mutation({
      query: (id) => ({ url: `/admin/menu/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Menu'],
    }),
    toggleAvailability: builder.mutation({
      query: (id) => ({ url: `/admin/menu/${id}/toggle`, method: 'PATCH' }),
      invalidatesTags: ['Menu'],
    }),
  }),
});

export const {
  useGetCatalogQuery, useGetMenuQuery, useGetTrendingQuery, useGetFeaturedQuery,
  useSearchMenuQuery, useGetMenuItemQuery,
  useCreateMenuItemMutation, useUpdateMenuItemMutation, useDeleteMenuItemMutation, useToggleAvailabilityMutation,
} = menuApiSlice;
