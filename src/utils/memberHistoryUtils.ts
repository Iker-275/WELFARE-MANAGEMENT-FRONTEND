export const MAX_FORMER_MEMBERSHIP_NUMBER_LENGTH = 100;

// ======================================================
// NORMALIZE FORMER MEMBERSHIP NUMBER
// ======================================================

export function normalizeFormerMembershipNumber(
    value?: string | null,
): string | null {
    return value?.trim() || null;
}

// ======================================================
// VALIDATE DATE INPUT
// ======================================================

export function isValidDateInput(
    value: string,
): boolean {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
    }

    const date = new Date(
        `${value}T00:00:00.000Z`,
    );

    return (
        !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value
    );
}

// ======================================================
// NORMALIZE DATE INPUT
// ======================================================

export function toMemberDateInput(
    value?: string | null,
): string {
    if (!value) {
        return "";
    }

    const date = value.slice(0, 10);

    return isValidDateInput(date)
        ? date
        : "";
}

// ======================================================
// VALIDATE JOINING DATE
// ======================================================

export function isValidMemberJoiningDate(
    value: string,
    now: Date = new Date(),
): boolean {
    if (!value) {
        return true;
    }

    if (!isValidDateInput(value)) {
        return false;
    }

    const today = [
        now.getFullYear(),
        String(now.getMonth() + 1).padStart(2, "0"),
        String(now.getDate()).padStart(2, "0"),
    ].join("-");

    return value <= today;
}

// ======================================================
// FORMAT MEMBERSHIP DATE
// ======================================================

export function formatMemberJoiningDate(
    value?: string | null,
    fallback = "Not recorded",
): string {
    const normalized = toMemberDateInput(value);

    if (!normalized) {
        return fallback;
    }

    const date = new Date(
        `${normalized}T00:00:00.000Z`,
    );

    return new Intl.DateTimeFormat("en-GB", {
        day: "numeric",

        month: "short",

        year: "numeric",

        timeZone: "UTC",
    }).format(date);
}