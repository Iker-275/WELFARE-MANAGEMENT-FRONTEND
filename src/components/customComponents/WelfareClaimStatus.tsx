import type {
    WelfareClaimStatus as ClaimStatus,
    WelfareClaimRoundStatus as RoundStatus,
    WelfareClaimStageStatus as StageStatus,
    WelfareClaimApproverStatus as ApproverStatus,
} from "../../types/WelfareClaimType";

import {
    CLAIM_STATUS_LABELS,
    CLAIM_ROUND_STATUS_LABELS,
    CLAIM_STAGE_STATUS_LABELS,
    CLAIM_APPROVER_STATUS_LABELS,
} from "../../utils/welfareClaimUtils";

type StatusColor =
    | "gray"
    | "blue"
    | "green"
    | "amber"
    | "red"
    | "purple";

const COLOR_CLASSES: Record<
    StatusColor,
    string
> = {
    gray:
        "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400",

    blue:
        "bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-400",

    green:
        "bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-green-400",

    amber:
        "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400",

    red:
        "bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400",

    purple:
        "bg-purple-100 text-purple-700 dark:bg-purple-500/15 dark:text-purple-400",
};

const CLAIM_COLORS: Record<
    ClaimStatus,
    StatusColor
> = {
    DRAFT: "gray",

    SUBMITTED: "blue",

    UNDER_REVIEW: "blue",

    RETURNED_FOR_CORRECTION: "amber",

    APPROVED: "green",

    REJECTED: "red",

    WITHDRAWN: "gray",

    PENDING_DISBURSEMENT: "purple",

    PARTIALLY_DISBURSED: "amber",

    DISBURSED: "green",

    CLOSED: "gray",
};

const EXECUTION_COLORS: Record<
    RoundStatus | StageStatus | ApproverStatus,
    StatusColor
> = {
    PENDING: "gray",

    ACTIVE: "blue",

    APPROVED: "green",

    REJECTED: "red",

    RETURNED_FOR_CORRECTION: "amber",

    SKIPPED: "gray",

    CANCELLED: "gray",
};

function StatusBadge({
    label,
    color,
}: {
    label: string;
    color: StatusColor;
}) {
    return (
        <span
            className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${COLOR_CLASSES[color]}`}
        >
            {label}
        </span>
    );
}

export default function WelfareClaimStatus({
    status,
}: {
    status: ClaimStatus;
}) {
    return (
        <StatusBadge
            label={CLAIM_STATUS_LABELS[status]}
            color={CLAIM_COLORS[status]}
        />
    );
}

export function WelfareClaimRoundStatus({
    status,
}: {
    status: RoundStatus;
}) {
    return (
        <StatusBadge
            label={
                CLAIM_ROUND_STATUS_LABELS[status]
            }
            color={EXECUTION_COLORS[status]}
        />
    );
}

export function WelfareClaimStageStatus({
    status,
}: {
    status: StageStatus;
}) {
    return (
        <StatusBadge
            label={
                CLAIM_STAGE_STATUS_LABELS[status]
            }
            color={EXECUTION_COLORS[status]}
        />
    );
}

export function WelfareClaimApproverStatus({
    status,
}: {
    status: ApproverStatus;
}) {
    return (
        <StatusBadge
            label={
                CLAIM_APPROVER_STATUS_LABELS[status]
            }
            color={EXECUTION_COLORS[status]}
        />
    );
}