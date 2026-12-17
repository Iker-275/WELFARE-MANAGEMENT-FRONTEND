
import type {
    NotificationDelivery,
} from "../../../types/NotificationType";

import {
    formatNotificationDate,
    formatNotificationEnum,
} from "../../../utils/notificationUtils";

import {
    getDisplayValue,
} from "../../../utils/displayValueUtils";

import {
    NotificationEmptyState,
} from "../../customComponents/NotificationSharedComponents";

function DeliveryStatus({
    status,
}: {
    status: string;
}) {
    const color =
        status === "DELIVERED"
            ? "bg-green-100 text-green-700 dark:bg-green-500/10 dark:text-green-400"
            : status === "FAILED"
                ? "bg-red-100 text-red-700 dark:bg-red-500/10 dark:text-red-400"
                : status === "SKIPPED" ||
                  status === "CANCELLED"
                    ? "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300"
                    : "bg-blue-100 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400";

    return (
        <span
            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${color}`}
        >
            {formatNotificationEnum(status)}
        </span>
    );
}

interface Props {
    deliveries: NotificationDelivery[];
    loading: boolean;
}

export default function NotificationDeliveriesTable({
    deliveries,
    loading,
}: Props) {
    if (loading) {
        return (
            <p className="py-10 text-center text-sm text-gray-500">
                Loading delivery records...
            </p>
        );
    }

    if (!deliveries.length) {
        return (
            <NotificationEmptyState
                title="No delivery records"
                description="Channel delivery records appear when the notification is processed."
            />
        );
    }

    return (
        <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-800">
            <table className="w-full text-left text-sm">

                <thead className="bg-gray-50 text-xs text-gray-500 dark:bg-white/[0.03]">
                    <tr>
                        {[
                            "Channel",
                            "Status",
                            "Attempts",
                            "Last attempt",
                            "Next attempt",
                            "Delivered",
                            "Failure code",
                        ].map((heading) => (
                            <th
                                key={heading}
                                className="whitespace-nowrap p-3 font-medium"
                            >
                                {heading}
                            </th>
                        ))}
                    </tr>
                </thead>

                <tbody className="divide-y divide-gray-100 dark:divide-gray-800 dark:text-gray-300">

                    {deliveries.map((delivery) => (
                        <tr key={delivery.id}>

                            <td className="p-3 font-medium">
                                {formatNotificationEnum(
                                    delivery.channel,
                                )}
                            </td>

                            <td className="whitespace-nowrap p-3">
                                <DeliveryStatus
                                    status={delivery.status}
                                />
                            </td>

                            <td className="whitespace-nowrap p-3">
                                {delivery.attemptCount}
                                {" / "}
                                {delivery.maxAttempts}
                            </td>

                            <td className="whitespace-nowrap p-3 text-xs">
                                {formatNotificationDate(
                                    delivery.lastAttemptAt,
                                )}
                            </td>

                            <td className="whitespace-nowrap p-3 text-xs">
                                {formatNotificationDate(
                                    delivery.nextAttemptAt,
                                )}
                            </td>

                            <td className="whitespace-nowrap p-3 text-xs">
                                {formatNotificationDate(
                                    delivery.deliveredAt,
                                )}
                            </td>

                            <td className="max-w-[180px] break-words p-3 text-xs text-red-500">
                                {getDisplayValue(
                                    delivery.failureCode,
                                )}
                            </td>

                        </tr>
                    ))}

                </tbody>
            </table>
        </div>
    );
}