import { Link } from "react-router-dom";

import type {
    NotificationEvent,
} from "../../../types/NotificationMonitoringType";

import {
    MonitoringStatusBadge,
} from "../../customComponents/NotificationMonitoringSharedComponents";

import {
    NotificationEmptyState,
    NotificationPriorityBadge,
} from "../../customComponents/NotificationSharedComponents";

import {
    formatNotificationDate,
} from "../../../utils/notificationUtils";

interface Props {
    events: NotificationEvent[];
    loading?: boolean;
}

export default function NotificationEventsTable({
    events,
    loading = false,
}: Props) {
    if (loading) {
        return (
            <p className="py-10 text-center text-sm text-gray-500">
                Loading notification events...
            </p>
        );
    }

    if (!events.length) {
        return (
            <NotificationEmptyState
                title="No events found"
                description="Published business events will appear here."
            />
        );
    }

    return (
        <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-xs text-gray-500 dark:bg-gray-800">
                    <tr>
                        {[
                            "Event",
                            "Source",
                            "Priority",
                            "Status",
                            "Executions",
                            "Attempts",
                            "Occurred at",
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
                    {events.map((event) => (
                        <tr key={event.id}>
                            <td className="p-3">
                                <p className="font-medium">
                                    {event.eventCode}
                                </p>

                                <p className="mt-1 text-xs text-gray-500">
                                    Schema V{event.schemaVersion}
                                </p>
                            </td>

                            <td className="p-3">
                                <p>
                                    {event.sourceEntityType ?? "—"}
                                </p>

                                <p className="mt-1 max-w-[180px] break-all text-xs text-gray-500">
                                    {event.sourceEntityId ?? ""}
                                </p>
                            </td>

                            <td className="p-3">
                                <NotificationPriorityBadge
                                    priority={event.priority}
                                />
                            </td>

                            <td className="p-3">
                                <MonitoringStatusBadge
                                    status={event.status}
                                />

                                {event.failureCode && (
                                    <p className="mt-1 text-xs text-red-500">
                                        {event.failureCode}
                                    </p>
                                )}
                            </td>

                            <td className="p-3">
                                {event._count.executions}
                            </td>

                            <td className="p-3">
                                {event.attemptCount}
                                {" / "}
                                {event.maxAttempts}
                            </td>

                            <td className="whitespace-nowrap p-3">
                                {formatNotificationDate(
                                    event.occurredAt,
                                )}
                            </td>

                            <td className="p-3">
                                <Link
                                    to={`/notification-events/${event.id}`}
                                    className="font-medium text-brand-500"
                                >
                                    View event
                                </Link>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}