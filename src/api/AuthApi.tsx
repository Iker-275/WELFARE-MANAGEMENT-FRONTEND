// import api from "./api";

// import {
//   RegisterPayload,
//   RegisterResponse,
//   VerifyEmailPayload,
//   VerifyEmailResponse,
//   LoginPayload,
//   LoginResponse,
//   VerifyLoginPayload,
//   VerifyLoginResponse,
//   RefreshTokenPayload,
//   RefreshTokenResponse,
//   LogoutPayload,
//   LogoutResponse,
//   ForgotPasswordPayload,
//   ForgotPasswordResponse,
//   ResetPasswordPayload,
//   ResetPasswordResponse,
// } from "../types/AuthTypes";

// export const authApi = {

//   async register(
//     payload: RegisterPayload
//   ): Promise<RegisterResponse> {

//     const response = await api.post(
//       "/auth/register",
//       payload
//     );

//     return response.data;
//   },

//   async verifyEmail(
//     payload: VerifyEmailPayload
//   ): Promise<VerifyEmailResponse> {

//     const response = await api.post(
//       "/auth/verify-email",
//       payload
//     );

//     return response.data;
//   },

//   async login(
//     payload: LoginPayload
//   ): Promise<LoginResponse> {

//     const response = await api.post(
//       "/auth/login",
//       payload
//     );

//     return response.data;
//   },

//   async verifyLogin(
//     payload: VerifyLoginPayload
//   ): Promise<VerifyLoginResponse> {

//     const response = await api.post(
//       "/auth/verify-login",
//       payload
//     );

//     return response.data;
//   },

//   async refreshToken(
//     payload: RefreshTokenPayload
//   ): Promise<RefreshTokenResponse> {

//     const response = await api.post(
//       "/auth/refresh-token",
//       payload
//     );

//     return response.data;
//   },

//   async logout(
//     payload: LogoutPayload
//   ): Promise<LogoutResponse> {

//     const response = await api.post(
//       "/auth/logout",
//       payload
//     );

//     return response.data;
//   },

//   async forgotPassword(
//     payload: ForgotPasswordPayload
//   ): Promise<ForgotPasswordResponse> {

//     const response = await api.post(
//       "/auth/forgot-password",
//       payload
//     );

//     return response.data;
//   },

//   async resetPassword(
//     payload: ResetPasswordPayload
//   ): Promise<ResetPasswordResponse> {

//     const response = await api.post(
//       "/auth/reset-password",
//       payload
//     );

//     return response.data;
//   },
// };

// export default authApi;

import api from "./api";

import type {
  RegisterPayload,
  RegisterResponse,
  VerifyEmailPayload,
  VerifyEmailResponse,
  LoginPayload,
  LoginResponse,
  VerifyLoginPayload,
  VerifyLoginResponse,
  RefreshTokenPayload,
  RefreshTokenResponse,
  LogoutPayload,
  LogoutResponse,
  ForgotPasswordPayload,
  ForgotPasswordResponse,
  ResetPasswordPayload,
  ResetPasswordResponse,
  RequestAccountSetupPayload,
  RequestAccountSetupResponse,
  CompleteAccountSetupPayload,
  CompleteAccountSetupResponse,
} from "../types/AuthTypes";

export const authApi = {
  // ======================================================
  // REGISTER
  // ======================================================

  async register(
    payload: RegisterPayload,
  ): Promise<RegisterResponse> {
    const response = await api.post<RegisterResponse>(
      "/auth/register",
      payload,
    );

    return response.data;
  },

  // ======================================================
  // VERIFY EMAIL
  // ======================================================

  async verifyEmail(
    payload: VerifyEmailPayload,
  ): Promise<VerifyEmailResponse> {
    const response = await api.post<VerifyEmailResponse>(
      "/auth/verify-email",
      payload,
    );

    return response.data;
  },

  // ======================================================
  // LOGIN
  // ======================================================

  async login(
    payload: LoginPayload,
  ): Promise<LoginResponse> {
    const response = await api.post<LoginResponse>(
      "/auth/login",
      payload,
    );

    return response.data;
  },

  // ======================================================
  // VERIFY LOGIN
  // ======================================================

  async verifyLogin(
    payload: VerifyLoginPayload,
  ): Promise<VerifyLoginResponse> {
    const response = await api.post<VerifyLoginResponse>(
      "/auth/verify-login",
      payload,
    );

    return response.data;
  },

  // ======================================================
  // REFRESH TOKEN
  // ======================================================

  async refreshToken(
    payload: RefreshTokenPayload,
  ): Promise<RefreshTokenResponse> {
    const response = await api.post<RefreshTokenResponse>(
      "/auth/refresh-token",
      payload,
    );

    return response.data;
  },

  // ======================================================
  // LOGOUT
  // ======================================================

  async logout(
    payload: LogoutPayload,
  ): Promise<LogoutResponse> {
    const response = await api.post<LogoutResponse>(
      "/auth/logout",
      payload,
    );

    return response.data;
  },

  // ======================================================
  // FORGOT PASSWORD
  // ======================================================

  async forgotPassword(
    payload: ForgotPasswordPayload,
  ): Promise<ForgotPasswordResponse> {
    const response = await api.post<ForgotPasswordResponse>(
      "/auth/forgot-password",
      payload,
    );

    return response.data;
  },

  // ======================================================
  // RESET PASSWORD
  // ======================================================

  async resetPassword(
    payload: ResetPasswordPayload,
  ): Promise<ResetPasswordResponse> {
    const response = await api.post<ResetPasswordResponse>(
      "/auth/reset-password",
      payload,
    );

    return response.data;
  },

  // ======================================================
  // REQUEST ACCOUNT SETUP
  // ======================================================

  async requestAccountSetup(
    payload: RequestAccountSetupPayload,
  ): Promise<RequestAccountSetupResponse> {
    const response =
      await api.post<RequestAccountSetupResponse>(
        "/auth/onboarding/request",
        payload,
      );

    return response.data;
  },

  // ======================================================
  // COMPLETE ACCOUNT SETUP
  // ======================================================

  async completeAccountSetup(
    payload: CompleteAccountSetupPayload,
  ): Promise<CompleteAccountSetupResponse> {
    const response =
      await api.post<CompleteAccountSetupResponse>(
        "/auth/onboarding/complete",
        payload,
      );

    return response.data;
  },
};

export default authApi;