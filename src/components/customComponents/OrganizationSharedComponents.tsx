import { useState } from "react";

import type { ReactNode } from "react";
import AlertMessage from "./AlertMessage";

import type {
    FeedbackType,
} from "./AlertMessage";
import type { Pagination } from "../../types/SharedTypes";

export const organizationInputClass =
    "w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white";

export const organizationButtonClass =
    "rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-50";

export const organizationSecondaryButtonClass =
    "rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium dark:border-gray-700 dark:text-gray-300 disabled:opacity-50";

// export function OrganizationFeedback({
//     message,
//     error,
// }: {
//     message?: string | null;
//     error?: string | null;
// }) {
//     if (!message && !error) {
//         return null;
//     }

//     return (
//         <div className="space-y-3">
//             {message && (
//                 <div
//                     role="status"
//                     className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700 dark:border-green-800 dark:bg-green-500/10 dark:text-green-400"
//                 >
//                     {message}
//                 </div>
//             )}

//             {error && (
//                 <div
//                     role="alert"
//                     className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-500/10 dark:text-red-400"
//                 >
//                     {error}
//                 </div>
//             )}
//         </div>
//     );
// }

export interface OrganizationFeedbackProps {
    message?: string | null;

    error?: string | null;

    messageType?: FeedbackType;

    onDismiss?: () => void;

    onDismissError?: () => void;

    className?: string;
}

export function OrganizationFeedback({
    message,
    error,
    messageType = "success",
    onDismiss,
    onDismissError,
    className = "",
}: OrganizationFeedbackProps) {

    const hasMessage =
        Boolean(message?.trim());

    const hasError =
        Boolean(error?.trim());

    if (!hasMessage && !hasError) {
        return null;
    }

    return (
        <div className={`space-y-3 ${className}`}>

            {hasMessage && (
                <AlertMessage
                    message={message}
                    type={messageType}
                    onDismiss={onDismiss}
                />
            )}

            {hasError && (
                <AlertMessage
                    message={error}
                    type="error"
                    onDismiss={onDismissError}
                />
            )}

        </div>
    );
}

export function OrganizationStatus({
    isActive,
    inactiveLabel = "Inactive",
}: {
    isActive: boolean;
    inactiveLabel?: string;
}) {
    return (
        <span
            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                isActive
                    ? "bg-green-100 text-green-700"
                    : "bg-gray-100 text-gray-600"
            }`}
        >
            {isActive ? "Active" : inactiveLabel}
        </span>
    );
}

export function OrganizationField({
    label,
    required,
    children,
}: {
    label: string;
    required?: boolean;
    children: ReactNode;
}) {
    return (
        <label className="block space-y-1.5">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                {label}

                {required && (
                    <span className="ml-1 text-red-500">*</span>
                )}
            </span>

            {children}
        </label>
    );
}

export function OrganizationPagination({
    pagination,
    loading,
    onPageChange,
    onLimitChange,
}: {
    pagination: Pagination | null;
    loading: boolean;
    onPageChange: (page: number) => void;
    onLimitChange: (limit: number) => void;
}) {
    if (!pagination) return null;

    const {
        page,
        limit,
        total,
        totalPages,
    } = pagination;

    const first =
        total === 0 ? 0 : (page - 1) * limit + 1;

    const last = Math.min(page * limit, total);

    return (
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-gray-200 px-4 py-4 dark:border-gray-800">
            <div className="text-sm text-gray-500">
                Showing {first}–{last} of {total} records
            </div>

            <div className="flex items-center gap-3">
                <select
                    aria-label="Records per page"
                    value={limit}
                    disabled={loading}
                    onChange={(event) =>
                        onLimitChange(Number(event.target.value))
                    }
                    className="rounded-lg border px-3 py-2 text-sm dark:bg-gray-900"
                >
                    {[10, 20, 50, 100].map((size) => (
                        <option key={size} value={size}>
                            {size} per page
                        </option>
                    ))}
                </select>

                <button
                    type="button"
                    disabled={loading || page <= 1}
                    onClick={() => onPageChange(page - 1)}
                    className={organizationSecondaryButtonClass}
                >
                    Previous
                </button>

                <span className="text-sm text-gray-500">
                    {page} / {Math.max(totalPages, 1)}
                </span>

                <button
                    type="button"
                    disabled={loading || page >= totalPages}
                    onClick={() => onPageChange(page + 1)}
                    className={organizationSecondaryButtonClass}
                >
                    Next
                </button>
            </div>
        </div>
    );
}

export function OrganizationConfirmation({
    title,
    description,
    confirmLabel = "Confirm",
    onConfirm,
    onClose,
}: {
    title: string;
    description: string;
    confirmLabel?: string;
    onConfirm: () => Promise<boolean>;
    onClose: () => void;
}) {
    const [submitting, setSubmitting] = useState(false);

    const handleConfirm = async () => {
        if (submitting) return;

        setSubmitting(true);

        try {
            const success = await onConfirm();

            if (success) {
                onClose();
            }
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/50 p-4">
            <div
                role="dialog"
                aria-modal="true"
                aria-label={title}
                className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl dark:bg-gray-900"
            >
                <h3 className="text-lg font-semibold dark:text-white">
                    {title}
                </h3>

                <p className="mt-3 text-sm text-gray-500">
                    {description}
                </p>

                <div className="mt-6 flex justify-end gap-3">
                    <button
                        type="button"
                        disabled={submitting}
                        onClick={onClose}
                        className={organizationSecondaryButtonClass}
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        disabled={submitting}
                        onClick={handleConfirm}
                        className={organizationButtonClass}
                    >
                        {submitting
                            ? "Processing..."
                            : confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    );
}

export function formatOrganizationDate(
    value?: string | null
): string {
    if (!value) return "—";

    const date = new Date(value);

    return Number.isNaN(date.getTime())
        ? "—"
        : date.toLocaleString();
}

export function toLocalDateTimeInput(
    value?: string | null
): string {
    if (!value) return "";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "";

    const localDate = new Date(
        date.getTime() - date.getTimezoneOffset() * 60000
    );

    return localDate.toISOString().slice(0, 16);
}