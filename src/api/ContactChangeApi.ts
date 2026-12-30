import api from "./api";

import type {
    ContactChangeType,
    RequestPhoneChangePayload,
    RequestEmailChangePayload,
    ContactChangeRequestResponse,
    VerifyContactChangePayload,
    ContactChangeVerificationResponse,
} from "../types/ContactChangeTypes";

// ======================================================
// API
// ======================================================

export const contactChangeApi = {
    // ==================================================
    // REQUEST PHONE CHANGE
    // ==================================================

    async requestPhoneChange(
        payload: RequestPhoneChangePayload,
    ): Promise<ContactChangeRequestResponse> {
        const { data } =
            await api.post<ContactChangeRequestResponse>(
                "/auth/phone/change/request",

                payload,
            );

        return data;
    },

    // ==================================================
    // REQUEST EMAIL CHANGE
    // ==================================================

    async requestEmailChange(
        payload: RequestEmailChangePayload,
    ): Promise<ContactChangeRequestResponse> {
        const { data } =
            await api.post<ContactChangeRequestResponse>(
                "/auth/email/change/request",

                payload,
            );

        return data;
    },

    // ==================================================
    // VERIFY CONTACT CHANGE
    // ==================================================

    async verifyChange(
        type: ContactChangeType,

        payload: VerifyContactChangePayload,
    ): Promise<ContactChangeVerificationResponse> {
        const endpoint =
            type === "PHONE"
                ? "/auth/phone/change/verify"
                : "/auth/email/change/verify";

        const { data } =
            await api.post<ContactChangeVerificationResponse>(
                endpoint,

                payload,
            );

        return data;
    },
};

export default contactChangeApi;