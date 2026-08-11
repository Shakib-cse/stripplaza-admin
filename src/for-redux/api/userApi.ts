import { baseApi } from "./baseApi";

export interface CreateUserData {
  email: string;
  firstName: string;
  lastName: string;
  username?: string;
  password: string;
  role?: "user" | "admin";
  status?: "active" | "inactive" | "suspended" | "pending_verification";
}

export const userApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getUsers: builder.query<any, { search?: string; role?: string; status?: string; page?: number; limit?: number; sort?: string; sortOrder?: string } | void>({
      query: (params) => {
        let url = "/api/v1/users";
        const queryParams = new URLSearchParams();
        if (params?.search) queryParams.append("search", params.search);
        if (params?.role) queryParams.append("role", params.role);
        if (params?.status) queryParams.append("status", params.status);
        if (params?.page) queryParams.append("page", params.page.toString());
        if (params?.limit) queryParams.append("limit", params.limit.toString());
        if (params?.sort) queryParams.append("sort", params.sort);
        if (params?.sortOrder) queryParams.append("sortOrder", params.sortOrder);
        
        if (queryParams.toString()) url += `?${queryParams.toString()}`;
        return url;
      },
      providesTags: ["User"],
    }),

    getUserById: builder.query<any, string>({
      query: (id) => `/api/v1/users/${id}`,
      providesTags: (result, error, id) => [{ type: "User", id }],
    }),

    createUser: builder.mutation<any, CreateUserData>({
      query: (data) => ({
        url: "/api/v1/users",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["User"],
    }),

    updateUser: builder.mutation<any, { id: string; data: any }>({
      query: ({ id, data }) => ({
        url: `/api/v1/users/${id}`,
        method: "PATCH",
        body: data,
      }),
      invalidatesTags: ["User"],
    }),

    updateUserRole: builder.mutation<any, { id: string; role: string }>({
      query: ({ id, role }) => ({
        url: `/api/v1/users/${id}/role`,
        method: "PATCH",
        body: { role },
      }),
      invalidatesTags: ["User"],
    }),

    updateUserStatus: builder.mutation<any, { id: string; status: string }>({
      query: ({ id, status }) => ({
        url: `/api/v1/users/${id}/status`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: ["User"],
    }),

    deleteUser: builder.mutation<any, string>({
      query: (id) => ({
        url: `/api/v1/users/${id}/force`,
        method: "DELETE",
      }),
      invalidatesTags: ["User"],
    }),
  }),
});

export const {
  useGetUsersQuery,
  useGetUserByIdQuery,
  useCreateUserMutation,
  useUpdateUserMutation,
  useUpdateUserRoleMutation,
  useUpdateUserStatusMutation,
  useDeleteUserMutation,
} = userApi;
