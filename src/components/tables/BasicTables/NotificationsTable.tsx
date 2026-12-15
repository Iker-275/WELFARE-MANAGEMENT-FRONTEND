import { Link } from "react-router-dom";

import type {
    Notification,
} from "../../../types/NotificationType";

import {
    formatNotificationDate,
    formatNotificationEnum,
} from "../../../utils/notificationUtils";

import {
    NotificationStatusBadge,
    NotificationPriorityBadge,
    NotificationEmptyState,
} from "../../customComponents/NotificationSharedComponents";

interface Props {
    notifications: Notification[];
    loading: boolean;
}

export default function NotificationsTable({
    notifications,
    loading,
}: Props) {
    if (loading) {
        return (
            <p className="py-12 text-center text-sm text-gray-500">
                Loading notifications...
            </p>
        );
    }

    if (!notifications.length) {
        return (
            <NotificationEmptyState
                title="No notifications found"
                description="Create a notification or change the current filters."
            />
        );
    }

    return (
        <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-800">
            <table className="w-full text-left text-sm">
                <thead className="border-b border-gray-200 bg-gray-50 text-xs text-gray-500 dark:border-gray-800 dark:bg-white/[0.03]">
                    <tr>
                        {[
                            "Notification",
                            "Type / Source",
                            "Channels",
                            "Recipients",
                            "Priority",
                            "Status",
                            "Created",
                            "Actions",
                        ].map((heading) => (
                            <th
                                key={heading}
                                className="whitespace-nowrap px-4 py-3 font-medium"
                            >
                                {heading}
                            </th>
                        ))}
                    </tr>
                </thead>

                <tbody className="divide-y divide-gray-100 dark:divide-gray-800 dark:text-gray-300">
                    {notifications.map((notification) => (
                        <tr
                            key={notification.id}
                            className="hover:bg-gray-50 dark:hover:bg-white/[0.02]"
                        >
                            <td className="min-w-[220px] max-w-[300px] px-4 py-4">
                                <p className="font-medium text-gray-800 dark:text-white">
                                    {notification.title || "Untitled notification"}
                                </p>

                                <p className="mt-1 line-clamp-2 break-words text-xs text-gray-500">
                                    {notification.message || "—"}
                                </p>
                            </td>

                            <td className="whitespace-nowrap px-4 py-4">
                                {formatNotificationEnum(notification.type)}

                                <p className="mt-1 text-xs text-gray-500">
                                    {formatNotificationEnum(notification.source)}
                                </p>
                            </td>

                            <td className="px-4 py-4">
                                <div className="flex flex-wrap gap-1">
                                    {notification.channels.map(({ channel }) => (
                                        <span
                                            key={channel}
                                            className="rounded-md bg-gray-100 px-2 py-1 text-xs dark:bg-gray-800"
                                        >
                                            {channel}
                                        </span>
                                    ))}
                                </div>
                            </td>

                            <td className="px-4 py-4">
                                {notification._count.recipients.toLocaleString()}
                            </td>

                            <td className="px-4 py-4">
                                <NotificationPriorityBadge
                                    priority={notification.priority}
                                />
                            </td>

                            <td className="whitespace-nowrap px-4 py-4">
                                <NotificationStatusBadge
                                    status={notification.status}
                                />
                            </td>

                            <td className="whitespace-nowrap px-4 py-4 text-xs text-gray-500">
                                {formatNotificationDate(notification.createdAt)}
                            </td>

                            <td className="px-4 py-4">
                                <Link
                                    to={`/admin-notifications/${notification.id}`}
                                    className="font-medium text-brand-500"
                                >
                                    View
                                </Link>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}