
import type { ReactNode } from "react";

import type {
    NotificationPagination,
    NotificationPriority,
    NotificationStatus,
} from "../../types/NotificationType";

import {
    formatNotificationEnum,
} from "../../utils/notificationUtils";

export {
    organizationInputClass as notificationInputClass,
    organizationButtonClass as notificationButtonClass,
    organizationSecondaryButtonClass as notificationSecondaryButtonClass,
    OrganizationField as NotificationField,
    OrganizationFeedback as NotificationFeedback,
    OrganizationConfirmation as NotificationConfirmation,
} from "./OrganizationSharedComponents";

const statusColors: Record<NotificationStatus, string> = {
    DRAFT:
        "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",

    SCHEDULED:
        "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300",

    QUEUED:
        "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",

    PROCESSING:
        "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300",

    COMPLETED:
        "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300",

    PARTIALLY_COMPLETED:
        "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300",

    FAILED:
        "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300",

    CANCELLED:
        "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
};

const priorityColors: Record<NotificationPriority, string> = {
    LOW:
        "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300",

    NORMAL:
        "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",

    HIGH:
        "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300",

    URGENT:
        "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300",
};

export function NotificationStatusBadge({
    status,
}: {
    status: NotificationStatus;
}) {
    return (
        <span
            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                statusColors[status] ??
                "bg-gray-100 text-gray-700"
            }`}
        >
            {formatNotificationEnum(status)}
        </span>
    );
}

export function NotificationPriorityBadge({
    priority,
}: {
    priority: NotificationPriority;
}) {
    return (
        <span
            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                priorityColors[priority] ??
                "bg-gray-100 text-gray-700"
            }`}
        >
            {formatNotificationEnum(priority)}
        </span>
    );
}

export function NotificationReadBadge({
    isRead,
}: {
    isRead: boolean;
}) {
    return (
        <span
            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                isRead
                    ? "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300"
                    : "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300"
            }`}
        >
            {isRead ? "Read" : "Unread"}
        </span>
    );
}

export function NotificationEmptyState({
    title,
    description,
    children,
}: {
    title: string;
    description?: string;
    children?: ReactNode;
}) {
    return (
        <div className="px-6 py-12 text-center">
            <h3 className="font-medium text-gray-800 dark:text-white">
                {title}
            </h3>

            {description && (
                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                    {description}
                </p>
            )}

            {children && (
                <div className="mt-4">
                    {children}
                </div>
            )}
        </div>
    );
}

export function NotificationPaginationControls({
    pagination,
    loading = false,
    onPageChange,
    onLimitChange,
}: {
    pagination: NotificationPagination;
    loading?: boolean;
    onPageChange: (page: number) => void;
    onLimitChange: (limit: number) => void;
}) {
    const {
        page,
        limit,
        total,
        totalPages,
        hasNext,
        hasPrevious,
    } = pagination;

    const start =
        total === 0
            ? 0
            : Math.min((page - 1) * limit + 1, total);

    const end = Math.min(page * limit, total);

    const buttonClass =
        "rounded-lg border border-gray-300 px-3 py-2 text-sm " +
        "disabled:cursor-not-allowed disabled:opacity-40 " +
        "dark:border-gray-700 dark:text-gray-300";

    return (
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-gray-200 px-4 py-4 dark:border-gray-800">
            <p className="text-sm text-gray-500 dark:text-gray-400">
                Showing {start}–{end} of {total}
            </p>

            <div className="flex flex-wrap items-center gap-3">
                <select
                    aria-label="Rows per page"
                    value={limit}
                    disabled={loading}
                    onChange={(event) =>
                        onLimitChange(
                            Number(event.target.value),
                        )
                    }
                    className="rounded-lg border border-gray-300 bg-transparent px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300"
                >
                    {[10, 20, 50, 100].map((size) => (
                        <option key={size} value={size}>
                            {size} per page
                        </option>
                    ))}
                </select>

                <button
                    type="button"
                    className={buttonClass}
                    disabled={loading || !hasPrevious}
                    onClick={() =>
                        onPageChange(page - 1)
                    }
                >
                    Previous
                </button>

                <span className="text-sm text-gray-500 dark:text-gray-400">
                    Page {page} of {Math.max(totalPages, 1)}
                </span>

                <button
                    type="button"
                    className={buttonClass}
                    disabled={loading || !hasNext}
                    onClick={() =>
                        onPageChange(page + 1)
                    }
                >
                    Next
                </button>
            </div>
        </div>
    );
}
