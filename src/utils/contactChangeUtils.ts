import axios from "axios";

import type {
    ContactChangeType,
} from "../types/ContactChangeTypes";

// ======================================================
// NORMALIZE PHONE NUMBER
// ======================================================

export function normalizeContactPhone(
    value: string,
): string {
    const phone =
        value
            .trim()
            .replace(/[\s()-]/g, "");

    if (
        /^0[17]\d{8}$/.test(phone)
    ) {
        return `+254${phone.slice(1)}`;
    }

    if (
        /^254[17]\d{8}$/.test(phone)
    ) {
        return `+${phone}`;
    }

    return phone;
}

// ======================================================
// NORMALIZE CONTACT
// ======================================================

export function normalizeContact(
    type: ContactChangeType,

    value: string,
): string {
    return type === "PHONE"
        ? normalizeContactPhone(value)
        : value.trim().toLowerCase();
}

// ======================================================
// VALIDATE CONTACT
// ======================================================

export function validateNewContact(
    type: ContactChangeType,

    value: string,
): string | null {
    const normalized =
        normalizeContact(
            type,
            value,
        );

    if (type === "PHONE") {
        return /^\+254[17]\d{8}$/.test(
            normalized,
        )
            ? null
            : "Enter a valid Kenyan mobile number.";
    }

    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        normalized,
    ) && normalized.length <= 254
        ? null
        : "Enter a valid email address.";
}

// ======================================================
// API ERROR MESSAGE
// ======================================================

export function getContactChangeError(
    error: unknown,
): string {
    if (axios.isAxiosError(error)) {
        const message =
            error.response?.data?.message;

        if (
            typeof message === "string" &&
            message.trim()
        ) {
            return message;
        }
    }

    if (
        error instanceof Error
    ) {
        return error.message;
    }

    return "Unable to complete the contact change. Please try again.";
}

// ======================================================
// FORMAT COUNTDOWN
// ======================================================

export function formatContactCountdown(
    seconds: number,
): string {
    const remaining =
        Math.max(0, seconds);

    const minutes =
        Math.floor(remaining / 60);

    const remainder =
        remaining % 60;

    return (
        `${minutes}:` +
        String(remainder).padStart(2, "0")
    );
}