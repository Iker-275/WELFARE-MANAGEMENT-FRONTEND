import type {
    NotificationStatistics as Statistics,
} from "../../types/NotificationType";

import {
    formatNotificationEnum,
} from "../../utils/notificationUtils";

import {
    NotificationFeedback,
    notificationSecondaryButtonClass,
} from "./NotificationSharedComponents";

interface Props {
    statistics: Statistics | null;
    loading: boolean;
    error: string | null;
    onRefresh: () => void;
}

export default function NotificationStatistics({
    statistics,
    loading,
    error,
    onRefresh,
}: Props) {
    const cards = statistics
        ? [
            {
                label: "Total notifications",
                value: statistics.notifications.total,
            },
            {
                label: "Total recipients",
                value: statistics.recipients.total,
            },
            {
                label: "Total deliveries",
                value: statistics.deliveries.total,
            },
            {
                label: "Completed notifications",
                value:
                    statistics.notifications.byStatus.COMPLETED ?? 0,
            },
            {
                label: "Failed notifications",
                value:
                    statistics.notifications.byStatus.FAILED ?? 0,
            },
            {
                label: "Pending drafts",
                value:
                    statistics.notifications.byStatus.DRAFT ?? 0,
            },
        ]
        : [];

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h3 className="font-semibold text-gray-800 dark:text-white">
                    Notification overview
                </h3>

                <button
                    type="button"
                    disabled={loading}
                    className={notificationSecondaryButtonClass}
                    onClick={onRefresh}
                >
                    Refresh statistics
                </button>
            </div>

            <NotificationFeedback error={error} />

            {loading && !statistics ? (
                <p className="py-6 text-sm text-gray-500">
                    Loading statistics...
                </p>
            ) : statistics && (
                <>
                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                        {cards.map((card) => (
                            <div
                                key={card.label}
                                className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]"
                            >
                                <p className="text-sm text-gray-500">
                                    {card.label}
                                </p>

                                <h3 className="mt-3 text-2xl font-semibold text-gray-800 dark:text-white">
                                    {card.value.toLocaleString()}
                                </h3>
                            </div>
                        ))}
                    </div>

                    <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-800">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-gray-50 text-gray-500 dark:bg-white/[0.03]">
                                <tr>
                                    <th className="p-3">Channel</th>
                                    <th className="p-3">Delivery status</th>
                                    <th className="p-3">Count</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-gray-100 dark:divide-gray-800 dark:text-gray-300">
                                {statistics.deliveries.breakdown.map((item) => (
                                    <tr key={`${item.channel}-${item.status}`}>
                                        <td className="p-3">{item.channel}</td>

                                        <td className="p-3">
                                            {formatNotificationEnum(item.status)}
                                        </td>

                                        <td className="p-3">
                                            {item.count.toLocaleString()}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </>
            )}
        </div>
    );
}