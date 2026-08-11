import { baseApi } from "./baseApi";

export interface InfoData {
  id?: string;
  title: string;
  description: string;
  email: string;
  showEmail: boolean;
  phone: string;
  showPhone: boolean;
  address: string;
  showAddress: boolean;
  workingHours: string;
  showWorkingHours: boolean;
}

export const infoApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getInfo: builder.query<{ success: boolean; data: InfoData }, void>({
      query: () => "/api/v1/info",
      providesTags: ["Info"],
    }),
    updateInfo: builder.mutation<{ success: boolean; data: InfoData }, Partial<InfoData>>({
      query: (data) => ({
        url: "/api/v1/info",
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Info"],
    }),
  }),
});

export const { useGetInfoQuery, useUpdateInfoMutation } = infoApi;
