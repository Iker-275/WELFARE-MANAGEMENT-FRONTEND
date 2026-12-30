// ======================================================
// REQUEST PHONE VERIFICATION
// ======================================================

export interface RequestPhoneVerificationData {
    phoneNumber: string;

    phoneVerified: boolean;

    alreadyVerified?: boolean;

    expiresIn?: number;

    resendAfter?: number;
}

export interface RequestPhoneVerificationResponse {
    success: boolean;

    message: string;

    data: RequestPhoneVerificationData;
}

// ======================================================
// VERIFY PHONE
// ======================================================

export interface VerifyPhonePayload {
    otp: string;
}

export interface VerifiedContactData {
    id: string;

    email: string;

    emailVerified: boolean;

    phoneNumber: string;

    phoneVerified: boolean;
}

export interface VerifyPhoneResponse {
    success: boolean;

    message: string;

    data: VerifiedContactData;
}

// ======================================================
// VERIFICATION CHALLENGE
// ======================================================

export interface ContactVerificationChallenge {
    phoneNumber: string;

    expiresAt: number;

    resendAvailableAt: number;
}