import { baseApi } from "./baseApi";

export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation<any, any>({
      query: (credentials) => ({
        url: "/api/v1/auth/login",
        method: "POST",
        body: credentials,
      }),
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          const token = data?.data?.token || data?.token;
          if (token && typeof window !== "undefined") {
            localStorage.setItem("token", token);
          }
        } catch (err) {
          console.error("Login failed:", err);
        }
      },
      invalidatesTags: ["Auth", "User", "Profile"],
    }),

    getProfile: builder.query<any, void>({
      query: () => "/api/v1/auth/me",
      providesTags: ["Profile"],
    }),

    logout: builder.mutation<any, void>({
      query: () => ({
        url: "/api/v1/auth/logout",
        method: "POST",
      }),
      async onQueryStarted() {
        if (typeof window !== "undefined") {
          localStorage.removeItem("token");
        }
      },
      invalidatesTags: ["Auth", "User", "Profile"],
    }),
  }),
});

export const {
  useLoginMutation,
  useGetProfileQuery,
  useLogoutMutation,
} = authApi;
