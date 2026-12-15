import { Link } from "react-router-dom";

import type {
    InboxNotification,
} from "../../../types/NotificationType";

import {
    formatNotificationEnum,
    formatNotificationRelativeTime,
} from "../../../utils/notificationUtils";

import {
    NotificationPriorityBadge,
    NotificationReadBadge,
    NotificationEmptyState,
} from "../../customComponents/NotificationSharedComponents";

interface Props {
    notifications: InboxNotification[];
    loading: boolean;
    submitting: boolean;
    onReadChange: (
        notificationId: string,
        isRead: boolean,
    ) => Promise<boolean>;
}

export default function NotificationInboxTable({
    notifications,
    loading,
    submitting,
    onReadChange,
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
                title="No notifications"
                description="Notifications matching your filters will appear here."
            />
        );
    }

    return (
        <div className="divide-y divide-gray-100 overflow-hidden rounded-xl border border-gray-200 dark:divide-gray-800 dark:border-gray-800">
            {notifications.map((notification) => (
                <article
                    key={notification.id}
                    className={`flex flex-col gap-4 p-5 sm:flex-row ${
                        notification.isRead
                            ? "bg-white dark:bg-transparent"
                            : "bg-brand-50/40 dark:bg-brand-500/5"
                    }`}
                >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-600 dark:bg-brand-500/20 dark:text-brand-400">
                        <svg
                            viewBox="0 0 24 24"
                            width="22"
                            height="22"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.7"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                        >
                            <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
                            <path d="M10 21h4" />
                        </svg>
                    </div>

                    <div className="min-w-0 flex-1 space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                            <Link
                                to={`/my-notifications/${notification.id}`}
                                className={`text-sm text-gray-800 hover:text-brand-500 dark:text-white ${
                                    notification.isRead
                                        ? "font-medium"
                                        : "font-semibold"
                                }`}
                            >
                                {notification.title}
                            </Link>

                            <NotificationReadBadge
                                isRead={notification.isRead}
                            />

                            <NotificationPriorityBadge
                                priority={notification.priority}
                            />
                        </div>

                        <p className="line-clamp-2 whitespace-pre-wrap break-words text-sm text-gray-600 dark:text-gray-400">
                            {notification.message}
                        </p>

                        <div className="flex flex-wrap gap-3 text-xs text-gray-500">
                            <span>
                                {formatNotificationEnum(notification.type)}
                            </span>

                            <span>
                                {formatNotificationRelativeTime(
                                    notification.deliveredAt ??
                                    notification.createdAt,
                                )}
                            </span>
                        </div>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-3">
                        <Link
                            to={`/my-notifications/${notification.id}`}
                            className="text-sm font-medium text-brand-500"
                        >
                            View
                        </Link>

                        <button
                            type="button"
                            disabled={submitting}
                            className="text-xs text-gray-500 hover:text-brand-500 disabled:opacity-50"
                            onClick={() =>
                                void onReadChange(
                                    notification.id,
                                    !notification.isRead,
                                )
                            }
                        >
                            {notification.isRead
                                ? "Mark unread"
                                : "Mark read"}
                        </button>
                    </div>
                </article>
            ))}
        </div>
    );
}