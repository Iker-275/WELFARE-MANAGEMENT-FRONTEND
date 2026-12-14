import type {
    WelfareClaimStatus,
} from "./WelfareClaimType";

import type {
    WelfareClaimType,
} from "./WelfareWorkflowType";

export const WELFARE_DISBURSEMENT_METHODS = [
    "MPESA",
    "BANK",
    "CASH",
    "CHEQUE",
] as const;

export type WelfareDisbursementMethod =
    typeof WELFARE_DISBURSEMENT_METHODS[number];

export const WELFARE_DISBURSEMENT_METHOD_LABELS:
    Record<WelfareDisbursementMethod, string> = {
        MPESA: "M-Pesa",
        BANK: "Bank Transfer",
        CASH: "Cash",
        CHEQUE: "Cheque",
    };

export const WELFARE_DISBURSEMENT_ELIGIBLE_STATUSES = [
    "APPROVED",
    "PENDING_DISBURSEMENT",
    "PARTIALLY_DISBURSED",
] as const;

export type WelfareDisbursementEligibleStatus =
    typeof WELFARE_DISBURSEMENT_ELIGIBLE_STATUSES[number];

export const WELFARE_DISBURSEMENT_PERMISSIONS = {
    VIEW: "view_welfare_claim_disbursements",
    RECORD: "record_welfare_claim_disbursements",
    CLOSE: "close_welfare_claims",
} as const;

// ======================================================
// RESPONSE
// ======================================================

export interface DisbursementResponse<T> {
    success: boolean;
    message: string;
    data: T;
}

// ======================================================
// PAGINATION
// ======================================================

export interface DisbursementPagination {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrevious: boolean;
}

export interface DisbursementPaginatedData<T>
    extends DisbursementPagination {
    data: T[];
}

// ======================================================
// RECORDED BY
// ======================================================

export interface DisbursementRecordedBy {
    id: string;
    firstName: string | null;
    lastName: string | null;
}

// ======================================================
// DISBURSEMENT RECORD
// ======================================================

export interface WelfareClaimDisbursement {
    id: string;
    claimId: string;

    amount: string;
    currency: string;

    method: WelfareDisbursementMethod;
    reference: string;

    beneficiaryName: string;
    remarks: string | null;

    disbursedAt: string;
    recordedById: string;

    createdAt: string;

    recordedBy?: DisbursementRecordedBy | null;
}

// ======================================================
// FINANCIAL SUMMARY
// ======================================================

export interface WelfareDisbursementSummary {
    claimId: string;
    claimNumber: string;

    approvedAmount: string;
    disbursedAmount: string;
    remainingAmount: string;

    currency: string;
    status: WelfareClaimStatus;

    disbursementCount: number;

    isFullyDisbursed: boolean;
    canDisburse: boolean;
    canClose: boolean;
}

// ======================================================
// CLAIM REFERENCE
// ======================================================

export interface DisbursementClaimReference {
    id: string;
    claimNumber: string;
    title: string;

    memberId: string;
    claimType: WelfareClaimType;
    status: WelfareClaimStatus;

    requestedAmount: string;
    approvedAmount: string | null;
    currency: string;

    beneficiaryName?: string | null;

    approvedAt: string | null;
    createdAt: string;
    updatedAt: string;

    closedAt?: string | null;
}

// ======================================================
// PENDING DISBURSEMENT
// ======================================================

export interface PendingWelfareDisbursement
    extends DisbursementClaimReference {
    disbursementSummary: WelfareDisbursementSummary;
}

// ======================================================
// FILTERS
// ======================================================

export interface PendingDisbursementFilters {
    search?: string;

    claimType?: WelfareClaimType;

    status?: WelfareDisbursementEligibleStatus;

    memberId?: string;
    regionId?: string;
    branchId?: string;
    chapterId?: string;
    groupId?: string;

    page?: number;
    limit?: number;

    sortBy?: "approvedAt" | "createdAt";
    sortOrder?: "asc" | "desc";
}

export interface ClaimDisbursementFilters {
    page?: number;
    limit?: number;
    method?: WelfareDisbursementMethod;
}

// ======================================================
// RECORD DISBURSEMENT
// ======================================================

export interface RecordWelfareDisbursementDto {
    amount: string;

    method: WelfareDisbursementMethod;

    reference: string;

    beneficiaryName: string;

    remarks?: string | null;

    disbursedAt: string;
}

// ======================================================
// RESPONSE DATA
// ======================================================

export type PendingDisbursementsResult =
    DisbursementPaginatedData<PendingWelfareDisbursement>;

export interface ClaimDisbursementsResult
    extends DisbursementPaginatedData<WelfareClaimDisbursement> {
    summary: WelfareDisbursementSummary;
}

export interface RecordDisbursementResult {
    disbursement: WelfareClaimDisbursement;
    summary: WelfareDisbursementSummary;
    idempotent: boolean;
}

export interface CloseWelfareClaimResult {
    claim: DisbursementClaimReference;
    summary: WelfareDisbursementSummary;
    idempotent: boolean;
}