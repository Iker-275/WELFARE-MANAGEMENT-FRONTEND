import { useEffect, useState } from "react";

import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";

import NotificationInboxTable from
    "../../components/tables/BasicTables/NotificationInboxTable";

import {
    NotificationFeedback,
    NotificationConfirmation,
    NotificationPaginationControls,
    notificationInputClass,
    notificationSecondaryButtonClass,
} from "../../components/customComponents/NotificationSharedComponents";

import {
    NOTIFICATION_TYPES,
} from "../../constants/NotificationConstants";

import type {
    InboxNotificationFilters,
    NotificationType,
} from "../../types/NotificationType";

import {
    formatNotificationEnum,
} from "../../utils/notificationUtils";

import {
    useNotificationInbox,
} from "../../hooks/useNotificationInbox";

export default function MyNotificationsPage() {
    const {
        notifications,
        pagination,
        unreadCount,
        loading,
        submitting,
        message,
        error,
        fetchNotifications,
        fetchUnreadCount,
        markAsRead,
        markAsUnread,
        markAllAsRead,
    } = useNotificationInbox();

    const [filters, setFilters] =
        useState<InboxNotificationFilters>({
            page: 1,
            limit: 20,
        });

    const [confirmAll, setConfirmAll] = useState(false);

    useEffect(() => {
        void fetchNotifications(filters);
    }, [filters, fetchNotifications]);

    useEffect(() => {
        void fetchUnreadCount();
    }, [fetchUnreadCount]);

    function updateFilters(
        patch: Partial<InboxNotificationFilters>,
    ) {
        setFilters((current) => ({
            ...current,
            ...patch,
            page: 1,
        }));
    }

    return (
        <>
            <PageMeta
                title="My Notifications"
                description="View and manage your notifications"
            />

            <PageBreadcrumb pageTitle="My Notifications" />

            <div className="space-y-5">
                <NotificationFeedback
                    message={message}
                    error={error}
                />
                

                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h2 className="text-xl font-semibold text-gray-800 dark:text-white">
                            Notification inbox
                        </h2>

                        <p className="mt-1 text-sm text-gray-500">
                            {unreadCount} unread notifications
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-3">
                        <button
                            type="button"
                            disabled={loading || submitting}
                            className={notificationSecondaryButtonClass}
                            onClick={() => {
                                void fetchNotifications(filters);
                                void fetchUnreadCount();
                            }}
                        >
                            Refresh
                        </button>

                        <button
                            type="button"
                            disabled={submitting || unreadCount === 0}
                            className={notificationSecondaryButtonClass}
                            onClick={() => setConfirmAll(true)}
                        >
                            Mark all as read
                        </button>
                    </div>
                </div>

                <ComponentCard title="Notifications">
                    <div className="space-y-5">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <select
                                aria-label="Read status"
                                className={notificationInputClass}
                                value={
                                    filters.isRead === undefined
                                        ? ""
                                        : String(filters.isRead)
                                }
                                onChange={(event) =>
                                    updateFilters({
                                        isRead:
                                            event.target.value === ""
                                                ? undefined
                                                : event.target.value === "true",
                                    })
                                }
                            >
                                <option value="">All notifications</option>
                                <option value="false">Unread</option>
                                <option value="true">Read</option>
                            </select>

                            <select
                                aria-label="Notification type"
                                className={notificationInputClass}
                                value={filters.type ?? ""}
                                onChange={(event) =>
                                    updateFilters({
                                        type:
                                            (event.target.value as NotificationType) ||
                                            undefined,
                                    })
                                }
                            >
                                <option value="">All types</option>

                                {NOTIFICATION_TYPES.map((type) => (
                                    <option key={type} value={type}>
                                        {formatNotificationEnum(type)}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <NotificationInboxTable
                            notifications={notifications}
                            loading={loading}
                            submitting={submitting}
                            onReadChange={(id, isRead) =>
                                isRead
                                    ? markAsRead(id)
                                    : markAsUnread(id)
                            }
                        />

                        <NotificationPaginationControls
                            pagination={pagination}
                            loading={loading}
                            onPageChange={(page) =>
                                setFilters((current) => ({
                                    ...current,
                                    page,
                                }))
                            }
                            onLimitChange={(limit) =>
                                updateFilters({ limit })
                            }
                        />
                    </div>
                </ComponentCard>
            </div>

            {confirmAll && (
                <NotificationConfirmation
                    title="Mark all notifications as read"
                    description="Mark all your unread notifications as read?"
                    confirmLabel="Mark all as read"
                    onConfirm={markAllAsRead}
                    onClose={() => setConfirmAll(false)}
                />
            )}
        </>
    );
}