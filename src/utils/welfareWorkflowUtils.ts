// import type {
//     WelfareApprovalPolicy,
//     WelfareRejectionPolicy,
//     WelfareScopeSource,
//     WelfareStageApprover,
//     WelfareWorkflowVersionStatus,
//     WelfareUserReference,
// } from "../types/WelfareWorkflowType";

// export const APPROVAL_POLICY_LABELS: Record<
//     WelfareApprovalPolicy,
//     string
// > = {
//     ANY_ONE: "Any one approver",
//     ALL: "All approvers",
//     MINIMUM_COUNT: "Minimum number of approvers",
//     MAJORITY: "Majority of approvers",
// };

// export const APPROVAL_POLICY_DESCRIPTIONS: Record<
//     WelfareApprovalPolicy,
//     string
// > = {
//     ANY_ONE:
//         "Approval from any one eligible approver completes this stage.",

//     ALL:
//         "All eligible approvers must approve before the claim proceeds.",

//     MINIMUM_COUNT:
//         "A configured minimum number of eligible approvers must approve.",

//     MAJORITY:
//         "More than half of the eligible approvers must approve.",
// };

// export const REJECTION_POLICY_LABELS: Record<
//     WelfareRejectionPolicy,
//     string
// > = {
//     REJECT_CLAIM: "Reject claim",
//     RETURN_FOR_CORRECTION: "Return for correction",
// };

// export const SCOPE_SOURCE_LABELS: Record<
//     WelfareScopeSource,
//     string
// > = {
//     FIXED: "Fixed organizational scope",
//     CLAIM_ORGANIZATION: "Claim organizational scope",
// };

// export function canEditWorkflowVersion(
//     status: WelfareWorkflowVersionStatus,
// ): boolean {
//     return status === "DRAFT";
// }

// export function canPublishWorkflowVersion(
//     status: WelfareWorkflowVersionStatus,
// ): boolean {
//     return status === "DRAFT";
// }

// export function canRetireWorkflowVersion(
//     status: WelfareWorkflowVersionStatus,
// ): boolean {
//     return status === "PUBLISHED";
// }

// export function formatWelfareEnum(value: string): string {
//     return value
//         .toLowerCase()
//         .split("_")
//         .map(
//             (part) =>
//                 part.charAt(0).toUpperCase() + part.slice(1),
//         )
//         .join(" ");
// }

// export function formatWelfareDate(
//     value?: string | null,
// ): string {
//     if (!value) {
//         return "—";
//     }

//     const date = new Date(value);

//     if (Number.isNaN(date.getTime())) {
//         return "—";
//     }

//     return date.toLocaleString();
// }

// export function getWelfareUserName(
//     user?: WelfareUserReference | null,
// ): string {
//     if (!user) {
//         return "—";
//     }

//     const name = [
//         user.firstName,
//         user.lastName,
//     ]
//         .filter(Boolean)
//         .join(" ")
//         .trim();

//     return name || user.email || user.id;
// }

// export function getWelfareApproverName(
//     approver: WelfareStageApprover,
// ): string {
//     if (approver.approverType === "USER") {
//         return approver.user
//             ? getWelfareUserName(approver.user)
//             : approver.userId || "Unassigned user";
//     }

//     return (
//         approver.position?.name ||
//         approver.positionId ||
//         "Unassigned position"
//     );
// }

// export function getWelfareApproverScope(
//     approver: WelfareStageApprover,
// ): string {
//     if (approver.approverType === "USER") {
//         return "Individual user";
//     }

//     if (!approver.scopeType) {
//         return "Not configured";
//     }

//     if (approver.scopeType === "GLOBAL") {
//         return "National / Global";
//     }

//     if (approver.scopeSource === "CLAIM_ORGANIZATION") {
//         return `Claim ${formatWelfareEnum(
//             approver.scopeType,
//         )}`;
//     }

//     return `Fixed ${formatWelfareEnum(
//         approver.scopeType,
//     )}`;
// }

// export function getWelfareApproverFixedScopeId(
//     approver: WelfareStageApprover,
// ): string | null {
//     switch (approver.scopeType) {
//         case "REGION":
//             return approver.fixedRegionId;

//         case "BRANCH":
//             return approver.fixedBranchId;

//         case "CHAPTER":
//             return approver.fixedChapterId;

//         case "GROUP":
//             return approver.fixedGroupId;

//         default:
//             return null;
//     }
// }

import type {
    WelfareApprovalPolicy,
    WelfareRejectionPolicy,
    WelfareScopeSource,
    WelfareStageApprover,
    WelfareWorkflowVersionStatus,
    WelfareUserReference,
} from "../types/WelfareWorkflowType";

import {
    getDisplayValue,
    getFirstDisplayValue,
} from "./displayValueUtils";

export const APPROVAL_POLICY_LABELS: Record<
    WelfareApprovalPolicy,
    string
> = {
    ANY_ONE: "Any one approver",
    ALL: "All approvers",
    MINIMUM_COUNT: "Minimum number of approvers",
    MAJORITY: "Majority of approvers",
};

export const APPROVAL_POLICY_DESCRIPTIONS: Record<
    WelfareApprovalPolicy,
    string
> = {
    ANY_ONE:
        "Approval from any one eligible approver completes this stage.",

    ALL:
        "All eligible approvers must approve before the claim proceeds.",

    MINIMUM_COUNT:
        "A configured minimum number of eligible approvers must approve.",

    MAJORITY:
        "More than half of the eligible approvers must approve.",
};

export const REJECTION_POLICY_LABELS: Record<
    WelfareRejectionPolicy,
    string
> = {
    REJECT_CLAIM: "Reject claim",
    RETURN_FOR_CORRECTION: "Return for correction",
};

export const SCOPE_SOURCE_LABELS: Record<
    WelfareScopeSource,
    string
> = {
    FIXED: "Fixed organizational scope",
    CLAIM_ORGANIZATION: "Claim organizational scope",
};

export function canEditWorkflowVersion(
    status: WelfareWorkflowVersionStatus,
): boolean {
    return status === "DRAFT";
}

export function canPublishWorkflowVersion(
    status: WelfareWorkflowVersionStatus,
): boolean {
    return status === "DRAFT";
}

export function canRetireWorkflowVersion(
    status: WelfareWorkflowVersionStatus,
): boolean {
    return status === "PUBLISHED";
}

export function formatWelfareEnum(
    value: string,
): string {
    return value
        .toLowerCase()
        .split("_")
        .map(
            (part) =>
                part.charAt(0).toUpperCase() +
                part.slice(1),
        )
        .join(" ");
}

export function formatWelfareDate(
    value?: string | null,
): string {
    if (!value) {
        return "—";
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "—";
    }

    return date.toLocaleString();
}

export function getWelfareUserName(
    user?: WelfareUserReference | null,
): string {
    if (!user) {
        return "User unavailable";
    }

    const name = [
        user.firstName,
        user.lastName,
    ]
        .filter(Boolean)
        .join(" ")
        .trim();

    return getFirstDisplayValue(
        [
            name,
            user.email,
        ],
        "User unavailable",
    );
}

export function getWelfareApproverName(
    approver: WelfareStageApprover,
): string {
    if (approver.approverType === "USER") {
        return approver.user
            ? getWelfareUserName(approver.user)
            : "User unavailable";
    }

    return getDisplayValue(
        approver.position?.name,
        "Position unavailable",
    );
}

export function getWelfareApproverScope(
    approver: WelfareStageApprover,
): string {
    if (approver.approverType === "USER") {
        return "Individual user";
    }

    if (!approver.scopeType) {
        return "Not configured";
    }

    if (approver.scopeType === "GLOBAL") {
        return "National / Global";
    }

    if (
        approver.scopeSource ===
        "CLAIM_ORGANIZATION"
    ) {
        return `Claim ${formatWelfareEnum(
            approver.scopeType,
        )}`;
    }

    return `Fixed ${formatWelfareEnum(
        approver.scopeType,
    )}`;
}

export function getWelfareApproverFixedScopeId(
    approver: WelfareStageApprover,
): string | null {
    switch (approver.scopeType) {
        case "REGION":
            return approver.fixedRegionId;

        case "BRANCH":
            return approver.fixedBranchId;

        case "CHAPTER":
            return approver.fixedChapterId;

        case "GROUP":
            return approver.fixedGroupId;

        default:
            return null;
    }
}