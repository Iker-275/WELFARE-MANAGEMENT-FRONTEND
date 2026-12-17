import type {
    WelfareClaim,
    WelfareClaimAttachment,
    WelfareClaimDecisionType,
    WelfareClaimRound,
    WelfareClaimStage,
    WelfareClaimStageApprover,
    WelfareClaimStatus,
    WelfareDecimal,
} from "./WelfareClaimType";


import type {
    WelfareClaimType,
} from "./WelfareWorkflowType";

export interface ClaimResponse<T> {
    success: boolean;
    message?: string;
    data: T;
}

export interface ClaimPagination {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}

export interface ClaimPaginatedData<T>
    extends ClaimPagination {
    data: T[];
}

export interface ClaimPaginatedResponse<T>
    extends ClaimResponse<T[]> {
    pagination: ClaimPagination;
}

export interface ClaimPaginationFilters {
    page?: number;
    limit?: number;
}

// ======================================================
// CREATE AND UPDATE CLAIM
// ======================================================

export interface CreateWelfareClaimDto {
    claimType: WelfareClaimType;
    title: string;
    description: string;
    requestedAmount: WelfareDecimal;
    currency?: string;
    dependantId?: string | null;
    beneficiaryName?: string | null;
    beneficiaryRelationship?: string | null;
}

export type UpdateWelfareClaimDto =
    Partial<CreateWelfareClaimDto>;

export interface WithdrawWelfareClaimDto {
    reason?: string | null;
}

// ======================================================
// FILTERS
// ======================================================

export interface WelfareClaimFilters
    extends ClaimPaginationFilters {
    search?: string;
    status?: WelfareClaimStatus;
    claimType?: WelfareClaimType;

    memberId?: string;
    workflowVersionId?: string;

    regionId?: string;
    branchId?: string;
    chapterId?: string;
    groupId?: string;

    sortBy?: string;
    sortOrder?: "asc" | "desc";
}

// ======================================================
// DOCUMENT TYPES
// ======================================================

export const CLAIM_DOCUMENT_TYPES = [
    "MEDICAL_REPORT",
    "MEDICAL_RECEIPT",
    "HOSPITAL_INVOICE",
    "PRESCRIPTION",
    "DEATH_CERTIFICATE",
    "FUNERAL_INVOICE",
    "SCHOOL_FEES_INVOICE",
    "ADMISSION_LETTER",
    "SUPPORTING_LETTER",
    "IDENTIFICATION_DOCUMENT",
    "OTHER",
] as const;

export type ClaimDocumentType =
    typeof CLAIM_DOCUMENT_TYPES[number];

export const CLAIM_ATTACHMENT_MAX_SIZE =
    10 * 1024 * 1024;

export const CLAIM_ATTACHMENT_MIME_TYPES = [
    "application/pdf",
    "image/jpeg",
    "image/png",
];

export interface ClaimFileReference {
    id: string;
    filename?: string;
    originalName: string;
    mimeType: string;
    size: number;
    createdAt?: string;
}

export interface ClaimAttachment
    extends WelfareClaimAttachment {
    file?: ClaimFileReference | null;
}

export interface AddClaimAttachmentDto {
    file: File;
    documentType?: string;
    description?: string;
}

export interface ClaimAttachmentFilters
    extends ClaimPaginationFilters {
    documentType?: string;
}

export interface RemoveClaimAttachmentResult {
    success: boolean;
    message: string;
    attachmentId: string;
    removedAt: string;
}

// ======================================================
// APPROVAL DECISIONS
// ======================================================

export interface WelfareClaimDecisionDto {
    decision: WelfareClaimDecisionType;
    comments?: string | null;
}

// ======================================================
// PENDING APPROVAL
// ======================================================

// export type PendingApprovalClaim = Pick<
//     WelfareClaim,
//     | "id"
//     | "claimNumber"
//     | "claimType"
//     | "title"
//     | "requestedAmount"
//     | "currency"
//     | "status"
//     | "memberId"
// >;

export type PendingApprovalClaim = Pick<
    WelfareClaim,
    | "id"
    | "claimNumber"
    | "claimType"
    | "title"
    | "description"
    | "requestedAmount"
    | "currency"
    | "status"
    | "memberId"
> & {
    member?: {
        id: string;

        membershipNumber: string;

        profile?: {
            firstName?: string | null;

            lastName?: string | null;

            otherNames?: string | null;
        } | null;
    } | null;

    attachments?: ClaimAttachment[];
};

export interface PendingClaimApproval
    extends WelfareClaimStageApprover {
    claimStage: WelfareClaimStage & {
        round: WelfareClaimRound & {
            claim: PendingApprovalClaim;
        };
    };
}

// ======================================================
// CURRENT EXECUTION
// ======================================================

export interface WelfareClaimExecution {
    claim: Pick<
        WelfareClaim,
        | "id"
        | "status"
        | "currentRoundId"
        | "currentStageId"
    >;

    round: WelfareClaimRound | null;
}

export interface ClaimDetails extends WelfareClaim {
    attachments?: ClaimAttachment[];
}