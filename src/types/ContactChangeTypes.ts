export type ContactChangeType =
    | "PHONE"
    | "EMAIL";

// ======================================================
// REQUEST PAYLOADS
// ======================================================

export interface RequestPhoneChangePayload {
    phoneNumber: string;

    currentPassword: string;
}

export interface RequestEmailChangePayload {
    email: string;

    currentPassword: string;
}

// ======================================================
// CHALLENGE
// ======================================================

export interface ContactChangeChallenge {
    challengeId: string;

    type: ContactChangeType;

    destination: string;

    expiresIn: number;

    resendAfter: number;
}

export interface ContactChangeRequestResponse {
    success: boolean;

    message: string;

    data: ContactChangeChallenge;
}

// ======================================================
// VERIFICATION
// ======================================================

export interface VerifyContactChangePayload {
    challengeId: string;

    otp: string;
}

export interface UpdatedContactUser {
    id: string;

    email: string;

    phoneNumber: string | null;

    emailVerified: boolean;

    phoneVerified: boolean;

    accountStatus: string;

    requiresAccountSetup: boolean;
}

export interface ContactChangeVerificationResponse {
    success: boolean;

    message: string;

    data: {
        user: UpdatedContactUser;

        type: ContactChangeType;

        requiresLogin: boolean;
    };
}