import type {
    ElectionStatus,
} from "../../types/ElectionType";

import {
    ELECTION_STATUS_LABELS,
} from "../../constants/electionConstants";

const styles: Record<
    ElectionStatus,
    string
> = {
    DRAFT:
        "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",

    PUBLISHED:
        "bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-400",

    NOMINATIONS_OPEN:
        "bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-400",

    NOMINATIONS_CLOSED:
        "bg-orange-50 text-orange-700 dark:bg-orange-500/15 dark:text-orange-400",

    VOTING_OPEN:
        "bg-green-50 text-green-700 dark:bg-green-500/15 dark:text-green-400",

    VOTING_CLOSED:
        "bg-orange-50 text-orange-700 dark:bg-orange-500/15 dark:text-orange-400",

    RESULTS_PUBLISHED:
        "bg-purple-50 text-purple-700 dark:bg-purple-500/15 dark:text-purple-400",

    COMPLETED:
        "bg-green-50 text-green-700 dark:bg-green-500/15 dark:text-green-400",

    CANCELLED:
        "bg-red-50 text-red-700 dark:bg-red-500/15 dark:text-red-400",
};

interface Props {
    status: ElectionStatus;
}

export default function ElectionStatusBadge({
    status,
}: Props) {
    return (
        <span
            className={`
                inline-flex items-center
                rounded-full px-2.5 py-1
                text-xs font-medium
                ${styles[status] ?? styles.DRAFT}
            `}
        >
            {ELECTION_STATUS_LABELS[status] ??
                status}
        </span>
    );
}