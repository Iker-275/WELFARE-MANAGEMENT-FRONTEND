import type {
    ReactNode,
} from "react";

import type {
    MeetingPagination,
} from "../../types/MeetingType";

export const memberButtonClass = `
    inline-flex items-center justify-center
    rounded-lg border border-gray-300
    px-4 py-2 text-sm font-medium
    text-gray-700 transition
    hover:bg-gray-100
    disabled:cursor-not-allowed
    disabled:opacity-50
    dark:border-gray-700
    dark:text-gray-300
    dark:hover:bg-gray-800
`;

export const memberPrimaryButtonClass = `
    inline-flex items-center justify-center
    rounded-lg bg-brand-500 px-4 py-2
    text-sm font-medium text-white
    transition hover:bg-brand-600
    disabled:cursor-not-allowed
    disabled:opacity-50
`;

export const memberInputClass = `
    w-full rounded-lg border border-gray-300
    bg-transparent px-3 py-2.5
    text-sm text-gray-800 outline-none
    focus:border-brand-500
    dark:border-gray-700
    dark:text-gray-200
    dark:bg-gray-900
`;

export function MemberMeetingPanel({
    title,
    children,
}: {
    title?: string;
    children: ReactNode;
}) {
    return (
        <section className="
            rounded-xl border border-gray-200
            bg-white p-5
            dark:border-gray-800
            dark:bg-gray-900
        ">
            {title && (
                <h2 className="
                    mb-4 text-base font-semibold
                    text-gray-800 dark:text-white
                ">
                    {title}
                </h2>
            )}

            {children}
        </section>
    );
}

export function MemberMeetingHeader({
    title,
    description,
    actions,
}: {
    title: string;
    description?: string;
    actions?: ReactNode;
}) {
    return (
        <div className="
            flex flex-wrap items-start
            justify-between gap-4
        ">
            <div>
                <h1 className="
                    text-2xl font-semibold
                    text-gray-800 dark:text-white
                ">
                    {title}
                </h1>

                {description && (
                    <p className="
                        mt-1 text-sm text-gray-500
                        dark:text-gray-400
                    ">
                        {description}
                    </p>
                )}
            </div>

            {actions}
        </div>
    );
}

export function MemberMeetingFeedback({
    loading = false,
    error,
    message,
    onRetry,
}: {
    loading?: boolean;
    error?: string;
    message?: string;
    onRetry?: () => void;
}) {
    return (
        <>
            {loading && (
                <p
                    role="status"
                    className="py-6 text-center text-sm text-gray-500"
                >
                    Loading information...
                </p>
            )}

            {error && (
                <div
                    role="alert"
                    className="
                        rounded-lg border border-red-200
                        bg-red-50 p-4 text-sm text-red-700
                        dark:border-red-900
                        dark:bg-red-950
                        dark:text-red-300
                    "
                >
                    {error}

                    {onRetry && (
                        <button
                            type="button"
                            className="ml-3 underline"
                            onClick={onRetry}
                        >
                            Try again
                        </button>
                    )}
                </div>
            )}

            {message && (
                <p
                    role="status"
                    className="
                        rounded-lg bg-green-50
                        p-3 text-sm text-green-700
                        dark:bg-green-950
                        dark:text-green-300
                    "
                >
                    {message}
                </p>
            )}
        </>
    );
}

export function MemberMeetingEmpty({
    title,
    description,
}: {
    title: string;
    description: string;
}) {
    return (
        <MemberMeetingPanel>
            <div className="py-10 text-center">
                <h3 className="
                    font-medium text-gray-800
                    dark:text-white
                ">
                    {title}
                </h3>

                <p className="
                    mt-2 text-sm text-gray-500
                    dark:text-gray-400
                ">
                    {description}
                </p>
            </div>
        </MemberMeetingPanel>
    );
}

export function MemberMeetingPagination({
    pagination,
    onPageChange,
    disabled = false,
}: {
    pagination: MeetingPagination;
    onPageChange: (page: number) => void;
    disabled?: boolean;
}) {
    return (
        <div className="
            flex flex-wrap items-center
            justify-between gap-3
        ">
            <p className="text-sm text-gray-500">
                {pagination.total} records · Page{" "}
                {pagination.page} of{" "}
                {Math.max(1, pagination.totalPages)}
            </p>

            <div className="flex gap-2">
                <button
                    type="button"
                    className={memberButtonClass}
                    disabled={
                        disabled ||
                        !pagination.hasPrevious
                    }
                    onClick={() =>
                        onPageChange(pagination.page - 1)
                    }
                >
                    Previous
                </button>

                <button
                    type="button"
                    className={memberButtonClass}
                    disabled={
                        disabled ||
                        !pagination.hasNext
                    }
                    onClick={() =>
                        onPageChange(pagination.page + 1)
                    }
                >
                    Next
                </button>
            </div>
        </div>
    );
}

export function formatMemberMeetingDate(
    value: string | null | undefined,
    timezone = "Africa/Nairobi",
): string {
    if (!value) {
        return "Not recorded";
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "Unavailable";
    }

    const options: Intl.DateTimeFormatOptions = {
        dateStyle: "medium",
        timeStyle: "short",
    };

    try {
        return new Intl.DateTimeFormat("en-GB", {
            ...options,
            timeZone: timezone,
        }).format(date);
    } catch {
        return new Intl.DateTimeFormat(
            "en-GB",
            options,
        ).format(date);
    }
}

export function meetingLabel(value: string): string {
    return value
        .toLowerCase()
        .replace(/_/g, " ")
        .replace(/\b\w/g, (character) =>
            character.toUpperCase(),
        );
}

export function MemberMeetingBadge({
    value,
}: {
    value: string;
}) {
    const positive = [
        "ACCEPTED",
        "PRESENT",
        "COMPLETED",
        "PUBLISHED",
    ].includes(value);

    const negative = [
        "CANCELLED",
        "DECLINED",
        "ABSENT",
    ].includes(value);

    const active = [
        "SCHEDULED",
        "IN_PROGRESS",
    ].includes(value);

    const color = positive
        ? "bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-300"
        : negative
            ? "bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300"
            : active
                ? "bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300"
                : "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300";

    return (
        <span className={`
            inline-flex rounded-full
            px-2.5 py-1 text-xs font-medium
            ${color}
        `}>
            {meetingLabel(value)}
        </span>
    );
}