export type WelfareClaimType =
    | "MEDICAL"
    | "FUNERAL"
    | "EMERGENCY"
    | "EDUCATION"
    | "OTHER";

export type WelfareWorkflowVersionStatus =
    | "DRAFT"
    | "PUBLISHED"
    | "RETIRED";

export type WelfareApprovalPolicy =
    | "ANY_ONE"
    | "ALL"
    | "MINIMUM_COUNT"
    | "MAJORITY";

export type WelfareRejectionPolicy =
    | "REJECT_CLAIM"
    | "RETURN_FOR_CORRECTION";

export type WelfareApproverType =
    | "USER"
    | "ORGANIZATION_POSITION";

export type WelfareScopeType =
    | "GLOBAL"
    | "REGION"
    | "BRANCH"
    | "CHAPTER"
    | "GROUP";

export type WelfareScopeSource =
    | "FIXED"
    | "CLAIM_ORGANIZATION";

export const WELFARE_CLAIM_TYPES: WelfareClaimType[] = [
    "MEDICAL",
    "FUNERAL",
    "EMERGENCY",
    "EDUCATION",
    "OTHER",
];

export const WELFARE_VERSION_STATUSES: WelfareWorkflowVersionStatus[] = [
    "DRAFT",
    "PUBLISHED",
    "RETIRED",
];

export const WELFARE_APPROVAL_POLICIES: WelfareApprovalPolicy[] = [
    "ANY_ONE",
    "ALL",
    "MINIMUM_COUNT",
    "MAJORITY",
];

export const WELFARE_REJECTION_POLICIES: WelfareRejectionPolicy[] = [
    "REJECT_CLAIM",
    "RETURN_FOR_CORRECTION",
];

export const WELFARE_APPROVER_TYPES: WelfareApproverType[] = [
    "USER",
    "ORGANIZATION_POSITION",
];

export const WELFARE_SCOPE_TYPES: WelfareScopeType[] = [
    "GLOBAL",
    "REGION",
    "BRANCH",
    "CHAPTER",
    "GROUP",
];

export const WELFARE_SCOPE_SOURCES: WelfareScopeSource[] = [
    "FIXED",
    "CLAIM_ORGANIZATION",
];

// ======================================================
// COMMON TYPES
// ======================================================

export interface WelfareResponse<T> {
    success: boolean;
    message: string;
    data: T;
}

export interface WelfarePaginatedData<T> {
    data: T[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}

export interface WelfarePaginationFilters {
    page?: number;
    limit?: number;
}

// export interface WelfareUserReference {
//     id: string;
//     firstName: string | null;
//     lastName: string | null;
//     email: string | null;
//     accountStatus?: string;
// }

export interface WelfareUserReference {
    id: string;

    firstName: string | null;

    lastName: string | null;

    email: string | null;

    accountStatus?: string;

    userType?: string;

    member?: {
        id: string;

        membershipNumber: string;

        profile?: {
            firstName: string | null;

            lastName: string | null;

            otherNames?: string | null;
        } | null;
    } | null;
}

export interface WelfarePositionReference {
    id: string;
    name: string;
    code: string;
    isActive: boolean;
}

export interface WelfareWorkflowReference {
    id: string;
    name: string;
    code: string;
    claimType: WelfareClaimType;
    isActive: boolean;
}

// ======================================================
// WORKFLOW
// ======================================================

export interface WelfareWorkflow
    extends WelfareWorkflowReference {
    description: string | null;
    createdById: string | null;
    createdAt: string;
    updatedAt: string;

    createdBy?: WelfareUserReference | null;

    versions?: WelfareWorkflowVersion[];

    _count?: {
        versions?: number;
    };
}

export interface CreateWelfareWorkflowDto {
    name: string;
    code: string;
    description?: string | null;
    claimType: WelfareClaimType;
}

export interface UpdateWelfareWorkflowDto {
    name?: string;
    code?: string;
    description?: string | null;
}

export interface WelfareWorkflowFilters
    extends WelfarePaginationFilters {
    search?: string;
    claimType?: WelfareClaimType;
    isActive?: boolean;
    createdById?: string;

    sortBy?:
        | "name"
        | "code"
        | "claimType"
        | "isActive"
        | "createdAt"
        | "updatedAt";

    sortOrder?: "asc" | "desc";
}

// ======================================================
// WORKFLOW VERSION
// ======================================================

export interface WelfareWorkflowVersion {
    id: string;
    workflowId: string;
    versionNumber: number;
    description: string | null;
    status: WelfareWorkflowVersionStatus;

    createdById: string | null;
    publishedById: string | null;

    publishedAt: string | null;
    retiredAt: string | null;

    createdAt: string;
    updatedAt: string;

    workflow?: WelfareWorkflowReference;
    createdBy?: WelfareUserReference | null;
    publishedBy?: WelfareUserReference | null;

    stages?: WelfareWorkflowStage[];

    _count?: {
        stages: number;
    };
}

export interface CreateWelfareWorkflowVersionDto {
    description?: string | null;
    sourceVersionId?: string | null;
}

export interface UpdateWelfareWorkflowVersionDto {
    description: string | null;
}

export interface WelfareWorkflowVersionFilters
    extends WelfarePaginationFilters {
    status?: WelfareWorkflowVersionStatus;
    createdById?: string;

    sortBy?:
        | "versionNumber"
        | "status"
        | "createdAt"
        | "updatedAt"
        | "publishedAt"
        | "retiredAt";

    sortOrder?: "asc" | "desc";
}

// ======================================================
// WORKFLOW STAGE
// ======================================================

export interface WelfareWorkflowStage {
    id: string;
    workflowVersionId: string;

    name: string;
    description: string | null;
    stageOrder: number;

    approvalPolicy: WelfareApprovalPolicy;
    minimumApprovals: number | null;
    rejectionPolicy: WelfareRejectionPolicy;

    isActive: boolean;

    createdAt: string;
    updatedAt: string;

    approvers?: WelfareStageApprover[];

    _count?: {
        approvers: number;
    };
}

export interface CreateWelfareWorkflowStageDto {
    name: string;
    description?: string | null;
    stageOrder?: number;

    approvalPolicy?: WelfareApprovalPolicy;
    minimumApprovals?: number | null;
    rejectionPolicy?: WelfareRejectionPolicy;

    isActive?: boolean;
}

export interface UpdateWelfareWorkflowStageDto {
    name?: string;
    description?: string | null;

    approvalPolicy?: WelfareApprovalPolicy;
    minimumApprovals?: number | null;
    rejectionPolicy?: WelfareRejectionPolicy;

    isActive?: boolean;
}

export interface WelfareWorkflowStageFilters
    extends WelfarePaginationFilters {
    isActive?: boolean;
}

export interface MoveWelfareWorkflowStageDto {
    stageOrder: number;
}

export interface ReorderWelfareWorkflowStagesDto {
    orderedStageIds: string[];
}

export interface DeleteWelfareWorkflowStageResult {
    success: boolean;
    deletedStageId: string;
    workflowVersionId: string;
    remainingStages: number;
}

// ======================================================
// STAGE APPROVER
// ======================================================

export interface WelfareStageApprover {
    id: string;
    stageId: string;

    approverType: WelfareApproverType;

    userId: string | null;
    positionId: string | null;

    scopeType: WelfareScopeType | null;
    scopeSource: WelfareScopeSource | null;

    fixedRegionId: string | null;
    fixedBranchId: string | null;
    fixedChapterId: string | null;
    fixedGroupId: string | null;

    isActive: boolean;

    createdAt: string;
    updatedAt: string;

    user?: WelfareUserReference | null;
    position?: WelfarePositionReference | null;
}

export interface CreateWelfareStageApproverDto {
    approverType: WelfareApproverType;

    userId?: string | null;
    positionId?: string | null;

    scopeType?: WelfareScopeType | null;
    scopeSource?: WelfareScopeSource | null;

    fixedRegionId?: string | null;
    fixedBranchId?: string | null;
    fixedChapterId?: string | null;
    fixedGroupId?: string | null;

    isActive?: boolean;
}

export type UpdateWelfareStageApproverDto =
    Partial<CreateWelfareStageApproverDto>;

export interface WelfareStageApproverFilters
    extends WelfarePaginationFilters {
    approverType?: WelfareApproverType;

    userId?: string;
    positionId?: string;

    scopeType?: WelfareScopeType;
    scopeSource?: WelfareScopeSource;

    isActive?: boolean;
}

// ======================================================
// PUBLICATION VALIDATION
// ======================================================

export interface WelfarePublicationIssue {
    code: string;
    message: string;

    workflowId?: string;
    versionId?: string;
    stageId?: string;
    stageName?: string;
    stageOrder?: number;
    approverId?: string;

    [key: string]: unknown;
}

export interface WelfarePublicationPreview {
    valid: boolean;

    errors: WelfarePublicationIssue[];
    warnings: WelfarePublicationIssue[];

    [key: string]: unknown;
}