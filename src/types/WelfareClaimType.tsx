import type {
    WelfareClaimType,
    WelfareApprovalPolicy,
    WelfareRejectionPolicy,
    WelfareUserReference,
    WelfareWorkflowVersion,
} from "./WelfareWorkflowType";
import type {
    MemberIdentity,
} from "./MemberIdentityType";
// ======================================================
// CLAIM STATUS
// ======================================================

export type WelfareClaimStatus =
    | "DRAFT"
    | "SUBMITTED"
    | "UNDER_REVIEW"
    | "RETURNED_FOR_CORRECTION"
    | "APPROVED"
    | "REJECTED"
    | "WITHDRAWN"
    | "PENDING_DISBURSEMENT"
    | "PARTIALLY_DISBURSED"
    | "DISBURSED"
    | "CLOSED";

export const WELFARE_CLAIM_STATUSES: WelfareClaimStatus[] = [
    "DRAFT",
    "SUBMITTED",
    "UNDER_REVIEW",
    "RETURNED_FOR_CORRECTION",
    "APPROVED",
    "REJECTED",
    "WITHDRAWN",
    "PENDING_DISBURSEMENT",
    "PARTIALLY_DISBURSED",
    "DISBURSED",
    "CLOSED",
];

// ======================================================
// APPROVAL ROUND STATUS
// ======================================================

export type WelfareClaimRoundStatus =
    | "ACTIVE"
    | "APPROVED"
    | "REJECTED"
    | "RETURNED_FOR_CORRECTION"
    | "CANCELLED";

// ======================================================
// APPROVAL STAGE STATUS
// ======================================================

export type WelfareClaimStageStatus =
    | "PENDING"
    | "ACTIVE"
    | "APPROVED"
    | "REJECTED"
    | "RETURNED_FOR_CORRECTION"
    | "SKIPPED"
    | "CANCELLED";

// ======================================================
// ASSIGNED APPROVER STATUS
// ======================================================

export type WelfareClaimApproverStatus =
    | "PENDING"
    | "APPROVED"
    | "REJECTED"
    | "CANCELLED";

// ======================================================
// DECISION TYPE
// ======================================================

export type WelfareClaimDecisionType =
    | "APPROVE"
    | "REJECT";

// ======================================================
// CLAIM HISTORY ACTION
// ======================================================

export type WelfareClaimHistoryAction =
    | "CREATED"
    | "UPDATED"
    | "SUBMITTED"
    | "RESUBMITTED"
    | "ATTACHMENT_ADDED"
    | "ATTACHMENT_REMOVED"
    | "WORKFLOW_ASSIGNED"
    | "ROUND_STARTED"
    | "ROUND_COMPLETED"
    | "STAGE_STARTED"
    | "STAGE_COMPLETED"
    | "APPROVER_ASSIGNED"
    | "APPROVED"
    | "REJECTED"
    | "RETURNED_FOR_CORRECTION"
    | "WITHDRAWN"
    | "CLAIM_APPROVED"
    | "DISBURSEMENT_INITIATED"
    | "PARTIALLY_DISBURSED"
    | "DISBURSED"
    | "CLOSED";

// ======================================================
// DECIMAL VALUE
//
// Prisma decimal fields may be serialized as strings.
// ======================================================

export type WelfareDecimal = string | number;

// ======================================================
// CLAIM
// ======================================================

export interface WelfareClaim {
    id: string;

    claimNumber: string;
    // memberId: string;
    memberId: string;

member?: MemberIdentity | null;

    claimType: WelfareClaimType;

    title: string;
    description: string;

    requestedAmount: WelfareDecimal;
    approvedAmount: WelfareDecimal | null;

    currency: string;
    status: WelfareClaimStatus;

    workflowVersionId: string | null;
    currentRoundId: string | null;
    currentStageId: string | null;

    regionId: string | null;
    branchId: string | null;
    chapterId: string | null;
    groupId: string | null;

    dependantId: string | null;

    beneficiaryName: string | null;
    beneficiaryRelationship: string | null;

    submittedAt: string | null;
    approvedAt: string | null;
    rejectedAt: string | null;
    withdrawnAt: string | null;
    closedAt: string | null;

    createdById: string | null;

    createdAt: string;
    updatedAt: string;

    workflowVersion?: WelfareWorkflowVersion | null;

    createdBy?: WelfareUserReference | null;

    attachments?: WelfareClaimAttachment[];
    rounds?: WelfareClaimRound[];
    decisions?: WelfareClaimDecision[];
    history?: WelfareClaimHistory[];
}

// ======================================================
// CLAIM ATTACHMENT
// ======================================================

export interface WelfareClaimAttachment {
    id: string;

    claimId: string;
    fileId: string;

    documentType: string | null;
    description: string | null;

    uploadedById: string | null;

    removedAt: string | null;
    removedById: string | null;

    createdAt: string;

    uploadedBy?: WelfareUserReference | null;
    removedBy?: WelfareUserReference | null;
}

// ======================================================
// APPROVAL ROUND
// ======================================================

export interface WelfareClaimRound {
    id: string;

    claimId: string;

    roundNumber: number;

    status: WelfareClaimRoundStatus;

    regionId: string | null;
    branchId: string | null;
    chapterId: string | null;
    groupId: string | null;

    startedAt: string;
    completedAt: string | null;

    completionReason: string | null;

    createdAt: string;
    updatedAt: string;

    stages?: WelfareClaimStage[];
}

// ======================================================
// CLAIM APPROVAL STAGE
// ======================================================

export interface WelfareClaimStage {
    id: string;

    claimId: string;
    roundId: string;

    workflowStageId: string;

    stageOrder: number;

    name: string;

    approvalPolicy: WelfareApprovalPolicy;

    minimumApprovals: number | null;

    rejectionPolicy: WelfareRejectionPolicy;

    status: WelfareClaimStageStatus;

    startedAt: string | null;
    completedAt: string | null;

    createdAt: string;
    updatedAt: string;

    approvers?: WelfareClaimStageApprover[];
    decisions?: WelfareClaimDecision[];
}

// ======================================================
// CLAIM STAGE APPROVER
// ======================================================

export interface WelfareClaimStageApprover {
    id: string;

    claimStageId: string;

    userId: string;

    sourceApproverId: string | null;

    status: WelfareClaimApproverStatus;

    assignedAt: string;
    decidedAt: string | null;

    user?: WelfareUserReference;

    claimStage?: WelfareClaimStage;

    decision?: WelfareClaimDecision | null;
}

// ======================================================
// CLAIM DECISION
// ======================================================

export interface WelfareClaimDecision {
    id: string;

    claimId: string;
    roundId: string;

    claimStageId: string;

    assignmentId: string;

    userId: string;

    decision: WelfareClaimDecisionType;

    comments: string | null;

    decidedAt: string;

    user?: WelfareUserReference;
}

// ======================================================
// CLAIM HISTORY
// ======================================================

export interface WelfareClaimHistory {
    id: string;

    claimId: string;

    roundId: string | null;
    claimStageId: string | null;

    action: WelfareClaimHistoryAction;

    oldStatus: WelfareClaimStatus | null;
    newStatus: WelfareClaimStatus | null;

    actorId: string | null;

    description: string | null;

    metadata: unknown;

    createdAt: string;

    actor?: WelfareUserReference | null;
}