import api from "./api";

import type {
    RequestPhoneVerificationResponse,
    VerifyPhonePayload,
    VerifyPhoneResponse,
} from "../types/ContactVerificationTypes";

export const contactVerificationApi = {
    // ======================================================
    // REQUEST VERIFICATION
    // ======================================================

    async requestPhoneVerification():
        Promise<RequestPhoneVerificationResponse> {

        const { data } =
            await api.post<RequestPhoneVerificationResponse>(
                "/auth/phone/request-verification",
                {},
            );

        return data;
    },

    // ======================================================
    // VERIFY PHONE
    // ======================================================

    async verifyPhone(
        payload: VerifyPhonePayload,
    ): Promise<VerifyPhoneResponse> {

        const { data } =
            await api.post<VerifyPhoneResponse>(
                "/auth/phone/verify",
                payload,
            );

        return data;
    },
};

export default contactVerificationApi;