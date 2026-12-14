import {
    WELFARE_DISBURSEMENT_METHOD_LABELS,
    type WelfareDisbursementMethod,
    type WelfareDisbursementSummary,
    type DisbursementRecordedBy,
} from "../types/WelfareClaimDisbursementType";

// ======================================================
// FORMAT PAYMENT METHOD
// ======================================================

export function formatDisbursementMethod(
    method: WelfareDisbursementMethod,
): string {
    return (
        WELFARE_DISBURSEMENT_METHOD_LABELS[method] ??
        method
    );
}

// ======================================================
// CONVERT DECIMAL TO MINOR UNITS
// ======================================================

export function toDisbursementMinorUnits(
    value: string,
): number | null {
    const normalized = value.trim();

    if (!/^\d{1,10}(\.\d{1,2})?$/.test(normalized)) {
        return null;
    }

    const [whole, fraction = ""] =
        normalized.split(".");

    const result =
        Number(whole) * 100 +
        Number(fraction.padEnd(2, "0"));

    return Number.isSafeInteger(result)
        ? result
        : null;
}

// ======================================================
// VALIDATE AMOUNT
// ======================================================

export function validateDisbursementAmount(
    amount: string,
    remainingAmount: string,
): string | null {
    const value =
        toDisbursementMinorUnits(amount);

    const remaining =
        toDisbursementMinorUnits(
            remainingAmount,
        );

    if (value === null || value <= 0) {
        return "Enter a valid amount greater than zero, with a maximum of two decimal places.";
    }

    if (value > 999999999999) {
        return "The amount exceeds the supported maximum.";
    }

    if (remaining === null) {
        return "The remaining claim balance is invalid.";
    }

    if (value > remaining) {
        return "The amount exceeds the remaining claim balance.";
    }

    return null;
}

// ======================================================
// DISBURSEMENT PROGRESS
// ======================================================

export function getDisbursementProgress(
    summary: WelfareDisbursementSummary,
): number {
    const approved =
        toDisbursementMinorUnits(
            summary.approvedAmount,
        );

    const disbursed =
        toDisbursementMinorUnits(
            summary.disbursedAmount,
        );

    if (
        approved === null ||
        approved <= 0 ||
        disbursed === null
    ) {
        return 0;
    }

    return Math.max(
        0,
        Math.min(
            100,
            (disbursed / approved) * 100,
        ),
    );
}

// ======================================================
// FORMAT RECORDED BY
// ======================================================

export function getDisbursementRecorderName(
    user?: DisbursementRecordedBy | null,
    fallbackId?: string,
): string {
    if (!user) {
        return fallbackId || "—";
    }

    return (
        [user.firstName, user.lastName]
            .filter(Boolean)
            .join(" ") ||
        user.id
    );
}

// ======================================================
// LOCAL DATE TIME INPUT
// ======================================================

export function getLocalDisbursementDateTime(
    value: Date = new Date(),
): string {
    const pad = (number: number) =>
        String(number).padStart(2, "0");

    return (
        `${value.getFullYear()}-` +
        `${pad(value.getMonth() + 1)}-` +
        `${pad(value.getDate())}T` +
        `${pad(value.getHours())}:` +
        `${pad(value.getMinutes())}:` +
        `${pad(value.getSeconds())}`
    );
}