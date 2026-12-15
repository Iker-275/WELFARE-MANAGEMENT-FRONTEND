import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";

import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";

import {
    useNotificationInbox,
} from "../../hooks/useNotificationInbox";

import {
    formatNotificationDate,
    formatNotificationEnum,
} from "../../utils/notificationUtils";

import {
    NotificationFeedback,
    NotificationPriorityBadge,
    NotificationReadBadge,
    NotificationEmptyState,
    notificationSecondaryButtonClass,
} from "../../components/customComponents/NotificationSharedComponents";

export default function MyNotificationDetailsPage() {
    const { notificationId } = useParams<{
        notificationId: string;
    }>();

    const {
        selectedNotification,
        detailLoading,
        submitting,
        message,
        error,
        fetchNotification,
        markAsRead,
        markAsUnread,
    } = useNotificationInbox();

    useEffect(() => {
        if (notificationId) {
            void fetchNotification(notificationId);
        }
    }, [notificationId, fetchNotification]);

    const notification =
        selectedNotification?.id === notificationId
            ? selectedNotification
            : null;

    return (
        <>
            <PageMeta
                title="Notification Details"
                description="View your notification"
            />

            <PageBreadcrumb pageTitle="Notification Details" />

            <div className="space-y-5">
                <NotificationFeedback
                    message={message}
                    error={error}
                />

                <Link
                    to="/my-notifications"
                    className="text-sm font-medium text-brand-500"
                >
                    Back to my notifications
                </Link>

                <ComponentCard title="Notification">
                    {detailLoading ? (
                        <p className="py-10 text-center text-sm text-gray-500">
                            Loading notification...
                        </p>
                    ) : !notification ? (
                        <NotificationEmptyState
                            title="Notification unavailable"
                        />
                    ) : (
                        <div className="space-y-5">
                            <div className="flex flex-wrap gap-2">
                                <NotificationPriorityBadge
                                    priority={notification.priority}
                                />

                                <NotificationReadBadge
                                    isRead={notification.isRead}
                                />

                                <span className="text-sm text-gray-500">
                                    {formatNotificationEnum(notification.type)}
                                </span>
                            </div>

                            <h2 className="text-xl font-semibold text-gray-800 dark:text-white">
                                {notification.title}
                            </h2>

                            <p className="text-xs text-gray-500">
                                Received{" "}
                                {formatNotificationDate(
                                    notification.deliveredAt ??
                                    notification.createdAt,
                                )}
                            </p>

                            <div className="whitespace-pre-wrap break-words rounded-xl bg-gray-50 p-5 text-sm leading-7 text-gray-700 dark:bg-white/[0.03] dark:text-gray-300">
                                {notification.message}
                            </div>

                            {notification.readAt && (
                                <p className="text-xs text-gray-500">
                                    Read at{" "}
                                    {formatNotificationDate(notification.readAt)}
                                </p>
                            )}

                            <button
                                type="button"
                                disabled={submitting}
                                className={notificationSecondaryButtonClass}
                                onClick={() =>
                                    void (
                                        notification.isRead
                                            ? markAsUnread(notification.id)
                                            : markAsRead(notification.id)
                                    )
                                }
                            >
                                {notification.isRead
                                    ? "Mark as unread"
                                    : "Mark as read"}
                            </button>
                        </div>
                    )}
                </ComponentCard>
            </div>
        </>
    );
}