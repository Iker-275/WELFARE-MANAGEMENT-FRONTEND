import type { User } from "../types/UserType";

import type {
    ContactVerificationChallenge,
    RequestPhoneVerificationData,
    VerifiedContactData,
} from "../types/ContactVerificationTypes";

// ======================================================
// CREATE CHALLENGE
// ======================================================

export function createContactChallenge(
    data: RequestPhoneVerificationData,
    now = Date.now(),
): ContactVerificationChallenge {

    if (
        typeof data.expiresIn !== "number" ||
        !Number.isFinite(data.expiresIn) ||
        data.expiresIn <= 0 ||
        typeof data.resendAfter !== "number" ||
        !Number.isFinite(data.resendAfter) ||
        data.resendAfter < 0
    ) {
        throw new Error(
            "The server returned an invalid verification challenge.",
        );
    }

    return {
        phoneNumber: data.phoneNumber,

        expiresAt:
            now + data.expiresIn * 1000,

        resendAvailableAt:
            now + data.resendAfter * 1000,
    };
}

// ======================================================
// REMAINING TIME
// ======================================================

export function getRemainingSeconds(
    deadline: number,
    now = Date.now(),
): number {

    return Math.max(
        0,
        Math.ceil((deadline - now) / 1000),
    );
}

// ======================================================
// FORMAT COUNTDOWN
// ======================================================

export function formatVerificationCountdown(
    seconds: number,
): string {

    const remaining =
        Math.max(0, Math.floor(seconds));

    const minutes =
        Math.floor(remaining / 60);

    const remainder =
        remaining % 60;

    return (
        String(minutes).padStart(2, "0") +
        ":" +
        String(remainder).padStart(2, "0")
    );
}

// ======================================================
// OTP VALIDATION
// ======================================================

export function isValidContactOtp(
    otp: string,
): boolean {

    return /^\d{6}$/.test(otp);
}

// ======================================================
// MERGE VERIFIED CONTACT
// ======================================================

export function mergeVerifiedContact(
    user: User,
    contact: VerifiedContactData,
): User {

    if (user.id !== contact.id) {
        throw new Error(
            "Contact verification identity mismatch.",
        );
    }

    return {
        ...user,

        email: contact.email,

        emailVerified: contact.emailVerified,

        phoneNumber: contact.phoneNumber,

        phoneVerified: contact.phoneVerified,
    };
}