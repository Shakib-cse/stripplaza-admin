import { baseApi } from "./baseApi";

export const newsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getNews: builder.query<any, { category?: string; search?: string; page?: number; limit?: number } | void>({
      query: (params) => {
        let url = "/api/v1/news";
        const queryParams = new URLSearchParams();
        if (params?.category) queryParams.append("category", params.category);
        if (params?.search) queryParams.append("search", params.search);
        if (params?.page) queryParams.append("page", params.page.toString());
        if (params?.limit) queryParams.append("limit", params.limit.toString());
        if (queryParams.toString()) url += `?${queryParams.toString()}`;
        return url;
      },
      providesTags: ["News"],
    }),

    getHeadline: builder.query<any, void>({
      query: () => "/api/v1/news/headline",
      providesTags: ["News"],
    }),

    getNewsById: builder.query<any, string>({
      query: (id) => `/api/v1/news/${id}`,
      providesTags: (result, error, id) => [{ type: "News", id }],
    }),

    createNews: builder.mutation<any, any>({
      query: (data) => ({
        url: "/api/v1/news",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["News"],
    }),

    updateNews: builder.mutation<any, { id: string; data: any }>({
      query: ({ id, data }) => ({
        url: `/api/v1/news/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: "News", id }, "News"],
    }),

    deleteNews: builder.mutation<any, string>({
      query: (id) => ({
        url: `/api/v1/news/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["News"],
    }),

    updateNewsInteraction: builder.mutation<any, { id: string; action: "like" | "unlike" | "dislike" | "undislike" | "share" | "attention" | "unattention" }>({
      query: ({ id, action }) => ({
        url: `/api/v1/news/${id}/interaction`,
        method: "POST",
        body: { action },
      }),
      invalidatesTags: (result, error, { id }) => [{ type: "News", id }, "News"],
    }),
  }),
});

export const {
  useGetNewsQuery,
  useGetHeadlineQuery,
  useGetNewsByIdQuery,
  useCreateNewsMutation,
  useUpdateNewsMutation,
  useDeleteNewsMutation,
  useUpdateNewsInteractionMutation,
} = newsApi;
