import type {
    WelfareClaimStatus,
} from "../types/WelfareClaimType";

export function canSubmitClaim(
    status: WelfareClaimStatus,
): boolean {
    return (
        status === "DRAFT" ||
        status === "RETURNED_FOR_CORRECTION"
    );
}

export function canWithdrawClaim(
    status: WelfareClaimStatus,
): boolean {
    return [
        "DRAFT",
        "SUBMITTED",
        "UNDER_REVIEW",
        "RETURNED_FOR_CORRECTION",
    ].includes(status);
}