import type {
    ElectionCandidateStatus,
} from "../../types/ElectionType";

import {
    formatElectionEnum,
} from "../../utils/electionNominationUtils";

const statusClasses: Record<
    ElectionCandidateStatus,
    string
> = {
    PENDING:
        "bg-warning-50 text-warning-600 " +
        "dark:bg-warning-500/15 dark:text-warning-400",

    APPROVED:
        "bg-success-50 text-success-600 " +
        "dark:bg-success-500/15 dark:text-success-400",

    REJECTED:
        "bg-error-50 text-error-600 " +
        "dark:bg-error-500/15 dark:text-error-400",

    WITHDRAWN:
        "bg-gray-100 text-gray-600 " +
        "dark:bg-gray-800 dark:text-gray-400",

    DISQUALIFIED:
        "bg-error-50 text-error-600 " +
        "dark:bg-error-500/15 dark:text-error-400",
};

export default function ElectionCandidateStatusBadge({
    status,
}: {
    status: ElectionCandidateStatus;
}) {
    return (
        <span
            className={[
                "inline-flex rounded-full px-2.5 py-1",
                "text-xs font-medium",
                statusClasses[status],
            ].join(" ")}
        >
            {formatElectionEnum(status)}
        </span>
    );
}