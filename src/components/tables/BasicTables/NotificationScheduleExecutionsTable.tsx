import { Link } from "react-router-dom";

import type {
    NotificationScheduleExecution,
} from "../../../types/NotificationScheduleType";

import {
    NotificationScheduleExecutionStatusBadge,
} from "../../customComponents/NotificationScheduleSharedComponents";

import {
    NotificationEmptyState,
} from "../../customComponents/NotificationSharedComponents";

import {
    formatScheduleDate,
} from "../../../utils/notificationScheduleUtils";

interface Props {
    scheduleId: string;

    executions: NotificationScheduleExecution[];

    loading?: boolean;
}

export default function NotificationScheduleExecutionsTable({
    scheduleId,
    executions,
    loading = false,
}: Props) {
    if (loading) {
        return (
            <p className="py-8 text-center text-sm text-gray-500">
                Loading executions...
            </p>
        );
    }

    if (!executions.length) {
        return (
            <NotificationEmptyState
                title="No executions found"
                description="Generated schedule executions will appear here."
            />
        );
    }

    return (
        <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-xs text-gray-500 dark:bg-gray-800">
                    <tr>
                        {[
                            "Occurrence",
                            "Scheduled for",
                            "Status",
                            "Attempts",
                            "Recipients",
                            "Catch-up",
                            "Actions",
                        ].map((heading) => (
                            <th
                                key={heading}
                                className="whitespace-nowrap p-3"
                            >
                                {heading}
                            </th>
                        ))}
                    </tr>
                </thead>

                <tbody className="divide-y divide-gray-100 dark:divide-gray-800 dark:text-gray-300">
                    {executions.map((execution) => (
                        <tr key={execution.id}>
                            <td className="p-3 font-medium">
                                #{execution.occurrenceNumber}
                            </td>

                            <td className="whitespace-nowrap p-3">
                                {formatScheduleDate(
                                    execution.scheduledFor,
                                )}
                            </td>

                            <td className="p-3">
                                <NotificationScheduleExecutionStatusBadge
                                    status={execution.status}
                                />

                                {execution.failureCode && (
                                    <p className="mt-1 text-xs text-red-500">
                                        {execution.failureCode}
                                    </p>
                                )}
                            </td>

                            <td className="p-3">
                                {execution.attemptCount}
                                {" / "}
                                {execution.maxAttempts}
                            </td>

                            <td className="p-3">
                                {execution.resolvedRecipientCount ?? "—"}
                            </td>

                            <td className="p-3">
                                {execution.isCatchUp ? "Yes" : "No"}
                            </td>

                            <td className="p-3">
                                <Link
                                    to={`/notification-schedules/${scheduleId}/executions/${execution.id}`}
                                    className="font-medium text-brand-500"
                                >
                                    View execution
                                </Link>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}