import authApi from "../api/AuthApi";

import { getApiError } from "../utils/apiError";

import type {
  RequestAccountSetupPayload,
  CompleteAccountSetupPayload,
} from "../types/AuthTypes";

export interface AccountSetupResult {
  success: boolean;
  message: string;
}

export const accountSetupService = {
  async request(
    payload: RequestAccountSetupPayload,
  ): Promise<AccountSetupResult> {
    try {
      const response =
        await authApi.requestAccountSetup(
          payload,
        );

      return {
        success: response.success === true,
        message:
          response.message ||
          (
            response.success
              ? "If your account is eligible, a verification code will be sent to your registered email."
              : "Unable to request account setup."
          ),
      };
    } catch (error) {
      return {
        success: false,
        message: getApiError(error).message,
      };
    }
  },

  async complete(
    payload: CompleteAccountSetupPayload,
  ): Promise<AccountSetupResult> {
    try {
      const response =
        await authApi.completeAccountSetup(
          payload,
        );

      return {
        success: response.success === true,
        message:
          response.message ||
          (
            response.success
              ? "Account setup completed successfully. Please sign in."
              : "Unable to complete account setup."
          ),
      };
    } catch (error) {
      return {
        success: false,
        message: getApiError(error).message,
      };
    }
  },
};

export default accountSetupService;