import { AuthResponseSchema, UserSchema, type AuthResponse, type LoginInput, type User } from "@/contracts/auth";
import { api } from "@/lib/api/base-api";

export const authApi = api.injectEndpoints({
  endpoints: (build) => ({
    login: build.mutation<AuthResponse, LoginInput>({
      query: (body) => ({ url: "/auth/login", method: "POST", body }),
      responseSchema: AuthResponseSchema,
    }),
    getMe: build.query<User, void>({
      query: () => "/me",
      responseSchema: UserSchema,
      providesTags: ["Me"],
    }),
  }),
});

export const { useLoginMutation, useGetMeQuery } = authApi;
