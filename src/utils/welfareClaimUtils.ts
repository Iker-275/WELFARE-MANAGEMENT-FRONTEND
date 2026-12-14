import type {
    WelfareClaimStatus,
    WelfareClaimRoundStatus,
    WelfareClaimStageStatus,
    WelfareClaimApproverStatus,
    WelfareClaimDecisionType,
    WelfareDecimal,
} from "../types/WelfareClaimType";

// ======================================================
// CLAIM STATUS LABELS
// ======================================================

export const CLAIM_STATUS_LABELS: Record<
    WelfareClaimStatus,
    string
> = {
    DRAFT: "Draft",

    SUBMITTED: "Submitted",

    UNDER_REVIEW: "Under Review",

    RETURNED_FOR_CORRECTION:
        "Returned for Correction",

    APPROVED: "Approved",

    REJECTED: "Rejected",

    WITHDRAWN: "Withdrawn",

    PENDING_DISBURSEMENT:
        "Pending Disbursement",

    PARTIALLY_DISBURSED:
        "Partially Disbursed",

    DISBURSED: "Disbursed",

    CLOSED: "Closed",
};

// ======================================================
// ROUND STATUS LABELS
// ======================================================

export const CLAIM_ROUND_STATUS_LABELS: Record<
    WelfareClaimRoundStatus,
    string
> = {
    ACTIVE: "Active",
    APPROVED: "Approved",
    REJECTED: "Rejected",

    RETURNED_FOR_CORRECTION:
        "Returned for Correction",

    CANCELLED: "Cancelled",
};

// ======================================================
// STAGE STATUS LABELS
// ======================================================

export const CLAIM_STAGE_STATUS_LABELS: Record<
    WelfareClaimStageStatus,
    string
> = {
    PENDING: "Pending",
    ACTIVE: "Active",
    APPROVED: "Approved",
    REJECTED: "Rejected",

    RETURNED_FOR_CORRECTION:
        "Returned for Correction",

    SKIPPED: "Skipped",
    CANCELLED: "Cancelled",
};

// ======================================================
// APPROVER STATUS LABELS
// ======================================================

export const CLAIM_APPROVER_STATUS_LABELS: Record<
    WelfareClaimApproverStatus,
    string
> = {
    PENDING: "Pending",
    APPROVED: "Approved",
    REJECTED: "Rejected",
    CANCELLED: "Cancelled",
};

// ======================================================
// DECISION LABELS
// ======================================================

export const CLAIM_DECISION_LABELS: Record<
    WelfareClaimDecisionType,
    string
> = {
    APPROVE: "Approve",
    REJECT: "Reject",
};

// ======================================================
// EDITABLE CLAIM STATUS
// ======================================================

export function canEditClaim(
    status: WelfareClaimStatus,
): boolean {
    return (
        status === "DRAFT" ||
        status === "RETURNED_FOR_CORRECTION"
    );
}

// ======================================================
// FORMAT CLAIM AMOUNT
// ======================================================

export function formatClaimAmount(
    amount: WelfareDecimal | null | undefined,
    currency = "KES",
): string {
    if (
        amount === null ||
        amount === undefined ||
        String(amount).trim() === ""
    ) {
        return "—";
    }

    const numericAmount = Number(amount);

    if (!Number.isFinite(numericAmount)) {
        return "—";
    }

    try {
        return new Intl.NumberFormat("en-KE", {
            style: "currency",
            currency,
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        }).format(numericAmount);
    } catch {
        return `${currency} ${numericAmount.toFixed(2)}`;
    }
}

// ======================================================
// FORMAT CLAIM DATE
// ======================================================

export function formatClaimDate(
    value?: string | null,
): string {
    if (!value) {
        return "—";
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "—";
    }

    return new Intl.DateTimeFormat("en-KE", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    }).format(date);
}

// ======================================================
// FORMAT ENUM VALUE
// ======================================================

export function formatClaimEnum(
    value?: string | null,
): string {
    if (!value) {
        return "—";
    }

    return value
        .toLowerCase()
        .split("_")
        .map(
            (word) =>
                word.charAt(0).toUpperCase() +
                word.slice(1),
        )
        .join(" ");
}