import { Link } from "react-router-dom";

import type {
    NotificationTriggerExecution,
} from "../../../types/NotificationMonitoringType";

import {
    MonitoringStatusBadge,
} from "../../customComponents/NotificationMonitoringSharedComponents";

import {
    NotificationEmptyState,
} from "../../customComponents/NotificationSharedComponents";

import {
    formatNotificationDate,
} from "../../../utils/notificationUtils";

interface Props {
    executions: NotificationTriggerExecution[];
    loading?: boolean;
    showEvent?: boolean;
    showTrigger?: boolean;
}

export default function NotificationTriggerExecutionsTable({
    executions,
    loading = false,
    showEvent = true,
    showTrigger = true,
}: Props) {
    if (loading) {
        return (
            <p className="py-8 text-center text-sm text-gray-500">
                Loading trigger executions...
            </p>
        );
    }

    if (!executions.length) {
        return (
            <NotificationEmptyState
                title="No executions found"
                description="Matching trigger executions will appear here."
            />
        );
    }

    return (
        <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-xs text-gray-500 dark:bg-gray-800">
                    <tr>
                        {showTrigger && (
                            <th className="p-3">
                                Trigger
                            </th>
                        )}

                        {showEvent && (
                            <th className="p-3">
                                Event
                            </th>
                        )}

                        {[
                            "Status",
                            "Condition",
                            "Recipients",
                            "Attempts",
                            "Notification",
                            "Created at",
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
                    {executions.map((execution) => {
                        const triggerId =
                            execution.triggerVersion.triggerId;

                        return (
                            <tr key={execution.id}>
                                {showTrigger && (
                                    <td className="p-3">
                                        <Link
                                            to={`/notification-triggers/${triggerId}`}
                                            className="font-medium text-brand-500"
                                        >
                                            View trigger
                                        </Link>

                                        <p className="mt-1 text-xs text-gray-500">
                                            Version{" "}
                                            {
                                                execution.triggerVersion
                                                    .versionNumber
                                            }
                                        </p>
                                    </td>
                                )}

                                {showEvent && (
                                    <td className="p-3">
                                        <Link
                                            to={`/notification-events/${execution.eventId}`}
                                            className="text-brand-500"
                                        >
                                            View event
                                        </Link>
                                    </td>
                                )}

                                <td className="p-3">
                                    <MonitoringStatusBadge
                                        status={execution.status}
                                    />

                                    {execution.failureCode && (
                                        <p className="mt-1 text-xs text-red-500">
                                            {execution.failureCode}
                                        </p>
                                    )}
                                </td>

                                <td className="p-3">
                                    {
                                        execution.conditionMatched == null
                                            ? "Not evaluated"
                                            : execution.conditionMatched
                                                ? "Matched"
                                                : "Not matched"
                                    }
                                </td>

                                <td className="p-3">
                                    {
                                        execution.resolvedRecipientCount ??
                                        "—"
                                    }
                                </td>

                                <td className="p-3">
                                    {execution.attemptCount}
                                    {" / "}
                                    {execution.maxAttempts}
                                </td>

                                <td className="p-3">
                                    {execution.notification ? (
                                        <Link
                                            to={`/admin-notifications/${execution.notification.id}`}
                                            className="space-y-1 text-brand-500"
                                        >
                                            <span className="block">
                                                View notification
                                            </span>

                                            <MonitoringStatusBadge
                                                status={
                                                    execution.notification
                                                        .status
                                                }
                                            />
                                        </Link>
                                    ) : (
                                        "—"
                                    )}
                                </td>

                                <td className="whitespace-nowrap p-3">
                                    {formatNotificationDate(
                                        execution.createdAt,
                                    )}
                                </td>

                                <td className="p-3">
                                    <Link
                                        to={`/notification-triggers/${triggerId}/executions/${execution.id}`}
                                        className="font-medium text-brand-500"
                                    >
                                        View execution
                                    </Link>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}