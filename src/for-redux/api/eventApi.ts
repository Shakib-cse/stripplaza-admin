import { baseApi } from "./baseApi";

export const eventApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getEvents: builder.query<any, { category?: string; search?: string } | void>({
      query: (params) => {
        let url = "/api/v1/events";
        const queryParams = new URLSearchParams();
        if (params?.category) queryParams.append("category", params.category);
        if (params?.search) queryParams.append("search", params.search);
        if (queryParams.toString()) url += `?${queryParams.toString()}`;
        return url;
      },
      providesTags: ["Event"],
    }),

    getTopAgenda: builder.query<any, void>({
      query: () => "/api/v1/events/top",
      providesTags: ["Event"],
    }),

    getEventById: builder.query<any, string>({
      query: (id) => `/api/v1/events/${id}`,
      providesTags: (result, error, id) => [{ type: "Event", id }],
    }),

    createEvent: builder.mutation<any, any>({
      query: (data) => ({
        url: "/api/v1/events",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Event"],
    }),

    updateEvent: builder.mutation<any, { id: string; data: any }>({
      query: ({ id, data }) => ({
        url: `/api/v1/events/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: "Event", id }, "Event"],
    }),

    deleteEvent: builder.mutation<any, string>({
      query: (id) => ({
        url: `/api/v1/events/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Event"],
    }),
  }),
});

export const {
  useGetEventsQuery,
  useGetTopAgendaQuery,
  useGetEventByIdQuery,
  useCreateEventMutation,
  useUpdateEventMutation,
  useDeleteEventMutation,
} = eventApi;
