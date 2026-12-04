import {
  AuthResponseSchema,
  UserSchema,
  type AuthResponse,
  type ForgotPasswordInput,
  type LoginInput,
  type RegisterInput,
  type UpdateMeInput,
  type User,
} from "@/contracts/auth";
import { api } from "@/lib/api/base-api";

export const authApi = api.injectEndpoints({
  endpoints: (build) => ({
    login: build.mutation<AuthResponse, LoginInput>({
      query: (body) => ({ url: "/auth/login", method: "POST", body }),
      responseSchema: AuthResponseSchema,
    }),
    register: build.mutation<AuthResponse, RegisterInput>({
      query: (body) => ({ url: "/auth/register", method: "POST", body }),
      responseSchema: AuthResponseSchema,
    }),
    forgotPassword: build.mutation<null, ForgotPasswordInput>({
      query: (body) => ({ url: "/auth/forgot-password", method: "POST", body }),
    }),
    getMe: build.query<User, void>({
      query: () => "/me",
      responseSchema: UserSchema,
      providesTags: ["Me"],
    }),
    updateMe: build.mutation<User, UpdateMeInput>({
      query: (body) => ({ url: "/me", method: "PATCH", body }),
      responseSchema: UserSchema,
      invalidatesTags: ["Me"],
    }),
    /** In-app account deletion. The caller signs out on success. */
    deleteAccount: build.mutation<null, void>({
      query: () => ({ url: "/me", method: "DELETE" }),
    }),
  }),
});

export const {
  useLoginMutation,
  useRegisterMutation,
  useForgotPasswordMutation,
  useGetMeQuery,
  useUpdateMeMutation,
  useDeleteAccountMutation,
} = authApi;
