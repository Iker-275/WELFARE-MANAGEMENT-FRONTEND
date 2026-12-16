import type {
    NotificationScheduleStatus,
    NotificationScheduleExecutionStatus,
} from "../../types/NotificationScheduleType";

import {
    formatScheduleEnum,
} from "../../utils/notificationScheduleUtils";

const scheduleColors: Record<
    NotificationScheduleStatus,
    string
> = {
    DRAFT:
        "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300",

    ACTIVE:
        "bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-400",

    PAUSED:
        "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400",

    COMPLETED:
        "bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400",

    CANCELLED:
        "bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400",

    FAILED:
        "bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400",

    ARCHIVED:
        "bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400",
};

const executionColors: Record<
    NotificationScheduleExecutionStatus,
    string
> = {
    PENDING:
        "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300",

    PROCESSING:
        "bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400",

    RETRY_SCHEDULED:
        "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400",

    COMPLETED:
        "bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-400",

    SKIPPED:
        "bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400",

    FAILED:
        "bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400",

    CANCELLED:
        "bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400",
};

export function NotificationScheduleStatusBadge({
    status,
}: {
    status: NotificationScheduleStatus;
}) {
    return (
        <span
            className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${
                scheduleColors[status] ??
                scheduleColors.DRAFT
            }`}
        >
            {formatScheduleEnum(status)}
        </span>
    );
}

export function NotificationScheduleExecutionStatusBadge({
    status,
}: {
    status: NotificationScheduleExecutionStatus;
}) {
    return (
        <span
            className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${
                executionColors[status] ??
                executionColors.PENDING
            }`}
        >
            {formatScheduleEnum(status)}
        </span>
    );
}

export function NotificationScheduleDetailField({
    label,
    value,
}: {
    label: string;
    value?: string | number | null;
}) {
    return (
        <div className="min-w-0 space-y-1">
            <p className="text-xs text-gray-500">
                {label}
            </p>

            <p className="break-words text-sm font-medium text-gray-800 dark:text-gray-200">
                {value ?? "—"}
            </p>
        </div>
    );
}