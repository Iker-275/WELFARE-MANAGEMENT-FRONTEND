import type { ReactNode } from "react";

import type {
    WelfareWorkflowVersionStatus,
} from "../../types/WelfareWorkflowType";

export {
    organizationInputClass as welfareInputClass,
    organizationButtonClass as welfareButtonClass,
    organizationSecondaryButtonClass as welfareSecondaryButtonClass,
    OrganizationFeedback as WelfareFeedback,
    OrganizationPagination as WelfarePagination,
    OrganizationField as WelfareField,
    OrganizationConfirmation as WelfareConfirmation,
} from "./OrganizationSharedComponents";

export function WelfareActiveStatus({
    isActive,
}: {
    isActive: boolean;
}) {
    return (
        <span
            className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                isActive
                    ? "bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-green-400"
                    : "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400"
            }`}
        >
            {isActive ? "Active" : "Inactive"}
        </span>
    );
}

export function WelfareVersionStatus({
    status,
}: {
    status: WelfareWorkflowVersionStatus;
}) {
    const classes = {
        DRAFT:
            "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400",

        PUBLISHED:
            "bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-green-400",

        RETIRED:
            "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400",
    };

    return (
        <span
            className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${classes[status]}`}
        >
            {status}
        </span>
    );
}

export function WelfareEmptyState({
    title,
    description,
    children,
}: {
    title: string;
    description?: string;
    children?: ReactNode;
}) {
    return (
        <div className="rounded-xl border border-dashed border-gray-300 px-6 py-12 text-center dark:border-gray-700">
            <h3 className="font-semibold text-gray-800 dark:text-white">
                {title}
            </h3>

            {description && (
                <p className="mt-2 text-sm text-gray-500">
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

export function WelfareFormPanel({
    title,
    children,
    onClose,
    submitting = false,
}: {
    title: string;
    children: ReactNode;
    onClose: () => void;
    submitting?: boolean;
}) {
    return (
        <section className="rounded-xl border border-brand-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-900">
            <div className="mb-5 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
                    {title}
                </h3>

                <button
                    type="button"
                    disabled={submitting}
                    onClick={onClose}
                    className="text-sm text-gray-500 hover:text-gray-800 dark:hover:text-white"
                >
                    Close
                </button>
            </div>

            {children}
        </section>
    );
}