// import type { ReactNode } from "react";

// import {
//     formatNotificationEnum,
// } from "../../utils/notificationUtils";

// export function MonitoringStatusBadge({
//     status,
// }: {
//     status: string;
// }) {
//     const success = [
//         "PROCESSED",
//         "COMPLETED",
//         "DELIVERED",
//     ].includes(status);

//     const failure = [
//         "FAILED",
//         "CANCELLED",
//     ].includes(status);

//     const processing = [
//         "PROCESSING",
//         "RETRY_SCHEDULED",
//         "PENDING",
//         "QUEUED",
//     ].includes(status);

//     const color = success
//         ? "bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-400"
//         : failure
//             ? "bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400"
//             : processing
//                 ? "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400"
//                 : "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300";

//     return (
//         <span
//             className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${color}`}
//         >
//             {formatNotificationEnum(status)}
//         </span>
//     );
// }

// export function MonitoringDetailField({
//     label,
//     value,
// }: {
//     label: string;
//     value?: ReactNode;
// }) {
//     return (
//         <div className="min-w-0 space-y-1">
//             <p className="text-xs text-gray-500">
//                 {label}
//             </p>

//             <div className="break-words text-sm font-medium text-gray-800 dark:text-gray-200">
//                 {value ?? "—"}
//             </div>
//         </div>
//     );
// }

// export function MonitoringMetric({
//     label,
//     value,
// }: {
//     label: string;
//     value: string | number;
// }) {
//     return (
//         <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
//             <p className="text-sm text-gray-500">
//                 {label}
//             </p>

//             <p className="mt-2 text-2xl font-semibold dark:text-white">
//                 {value}
//             </p>
//         </div>
//     );
// }

import type {
    ReactNode,
} from "react";

import {
    formatNotificationEnum,
} from "../../utils/notificationUtils";

import {
    getDisplayValue,
} from "../../utils/displayValueUtils";

export function MonitoringStatusBadge({
    status,
}: {
    status: string;
}) {
    const success = [
        "PROCESSED",
        "COMPLETED",
        "DELIVERED",
    ].includes(status);

    const failure = [
        "FAILED",
        "CANCELLED",
    ].includes(status);

    const processing = [
        "PROCESSING",
        "RETRY_SCHEDULED",
        "PENDING",
        "QUEUED",
    ].includes(status);

    const color = success
        ? "bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-400"
        : failure
            ? "bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400"
            : processing
                ? "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400"
                : "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300";

    return (
        <span
            className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${color}`}
        >
            {formatNotificationEnum(status)}
        </span>
    );
}

export function MonitoringDetailField({
    label,
    value,
}: {
    label: string;
    value?: ReactNode;
}) {
    const displayValue =
        typeof value === "string" ||
        typeof value === "number"
            ? getDisplayValue(value)
            : value ?? "—";

    return (
        <div className="min-w-0 space-y-1">

            <p className="text-xs text-gray-500">
                {label}
            </p>

            <div className="break-words text-sm font-medium text-gray-800 dark:text-gray-200">
                {displayValue}
            </div>

        </div>
    );
}

export function MonitoringMetric({
    label,
    value,
}: {
    label: string;
    value: string | number;
}) {
    return (
        <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">

            <p className="text-sm text-gray-500">
                {label}
            </p>

            <p className="mt-2 text-2xl font-semibold dark:text-white">
                {getDisplayValue(value)}
            </p>

        </div>
    );
}