import type {
    TemplateVersionStatus,
    TemplatePagination,
} from "../../types/NotificationTemplateType";

import {
    NotificationPaginationControls,
} from "./NotificationSharedComponents";

export function TemplateVersionBadge({
    status,
}: {
    status: TemplateVersionStatus;
}) {
    const styles: Record<TemplateVersionStatus, string> = {
        DRAFT:
            "bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400",

        PUBLISHED:
            "bg-green-100 text-green-700 dark:bg-green-500/10 dark:text-green-400",

        RETIRED:
            "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400",
    };

    return (
        <span
            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${styles[status]}`}
        >
            {status}
        </span>
    );
}

export function TemplateActiveBadge({
    isActive,
}: {
    isActive: boolean;
}) {
    return (
        <span
            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                isActive
                    ? "bg-green-100 text-green-700 dark:bg-green-500/10 dark:text-green-400"
                    : "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400"
            }`}
        >
            {isActive ? "Active" : "Inactive"}
        </span>
    );
}

export function TemplatePaginationControls({
    pagination,
    loading,
    onPageChange,
    onLimitChange,
}: {
    pagination: TemplatePagination;
    loading: boolean;
    onPageChange: (page: number) => void;
    onLimitChange: (limit: number) => void;
}) {
    return (
        <NotificationPaginationControls
            pagination={{
                ...pagination,
                hasNext: pagination.page < pagination.totalPages,
                hasPrevious: pagination.page > 1,
            }}
            loading={loading}
            onPageChange={onPageChange}
            onLimitChange={onLimitChange}
        />
    );
}

export function TemplateDetailField({
    label,
    value,
}: {
    label: string;
    value?: string | number | null;
}) {
    return (
        <div className="min-w-0">
            <p className="text-xs text-gray-500">
                {label}
            </p>

            <p className="mt-1 break-words text-sm font-medium text-gray-800 dark:text-gray-300">
                {value ?? "—"}
            </p>
        </div>
    );
}