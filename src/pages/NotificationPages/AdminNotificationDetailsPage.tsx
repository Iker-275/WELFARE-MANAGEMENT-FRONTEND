import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";

import NotificationRecipientsTable from
    "../../components/tables/BasicTables/NotificationRecipientsTable";

import NotificationDeliveriesTable from
    "../../components/tables/BasicTables/NotificationDeliveriesTable";

import NotificationCancellationForm from
    "../../components/customforms/NotificationCancellationForm";

import {
    NotificationFeedback,
    NotificationConfirmation,
    NotificationStatusBadge,
    NotificationPriorityBadge,
    NotificationPaginationControls,
    NotificationEmptyState,
    notificationInputClass,
    notificationButtonClass,
    notificationSecondaryButtonClass,
} from "../../components/customComponents/NotificationSharedComponents";

import {
    formatNotificationDate,
    formatNotificationEnum,
    canQueueNotification,
} from "../../utils/notificationUtils";

import {
    NOTIFICATION_CHANNELS,
} from "../../constants/NotificationConstants";

import type {
    NotificationRecipientFilters,
    NotificationDeliveryFilters,
    NotificationChannel,
} from "../../types/NotificationType";

import { useNotification } from "../../hooks/useNotification";

type DetailTab = "overview" | "recipients" | "deliveries";

function DetailField({
    label,
    value,
}: {
    label: string;
    value?: string | number | null;
}) {
    return (
        <div className="min-w-0">
            <p className="text-xs text-gray-500">{label}</p>

            <p className="mt-1 break-words text-sm font-medium text-gray-800 dark:text-gray-300">
                {value ?? "—"}
            </p>
        </div>
    );
}

export default function AdminNotificationDetailsPage() {
    const { notificationId } = useParams<{
        notificationId: string;
    }>();

    const {
        selectedNotification,
        recipients,
        deliveries,
        detailLoading,
        submitting,
        message,
        error,
        fetchNotification,
        fetchRecipients,
        fetchDeliveries,
        queueNotification,
        cancelNotification,
        clearMessage,
    } = useNotification();

    const [tab, setTab] = useState<DetailTab>("overview");

    const [showQueue, setShowQueue] = useState(false);
    const [showCancel, setShowCancel] = useState(false);

    const [recipientFilters, setRecipientFilters] =
        useState<NotificationRecipientFilters>({
            page: 1,
            limit: 20,
        });

    const [deliveryFilters, setDeliveryFilters] =
        useState<NotificationDeliveryFilters>({
            page: 1,
            limit: 20,
        });

    useEffect(() => {
        clearMessage();
        setTab("overview");
        setShowQueue(false);
        setShowCancel(false);

        setRecipientFilters({ page: 1, limit: 20 });
        setDeliveryFilters({ page: 1, limit: 20 });

        if (notificationId) {
            void fetchNotification(notificationId);
        }
    }, [notificationId, fetchNotification, clearMessage]);

    useEffect(() => {
        if (notificationId && tab === "recipients") {
            void fetchRecipients(
                notificationId,
                recipientFilters,
            );
        }
    }, [
        notificationId,
        tab,
        recipientFilters,
        fetchRecipients,
    ]);

    useEffect(() => {
        if (notificationId && tab === "deliveries") {
            void fetchDeliveries(
                notificationId,
                deliveryFilters,
            );
        }
    }, [
        notificationId,
        tab,
        deliveryFilters,
        fetchDeliveries,
    ]);

    const notification =
        selectedNotification?.id === notificationId
            ? selectedNotification
            : null;

    async function refresh() {
        if (!notificationId) return;

        const requests: Promise<unknown>[] = [
            fetchNotification(notificationId),
        ];

        if (tab === "recipients") {
            requests.push(
                fetchRecipients(
                    notificationId,
                    recipientFilters,
                ),
            );
        }

        if (tab === "deliveries") {
            requests.push(
                fetchDeliveries(
                    notificationId,
                    deliveryFilters,
                ),
            );
        }

        await Promise.all(requests);
    }

    const cancellable =
        notification !== null &&
        [
            "DRAFT",
            "SCHEDULED",
            "QUEUED",
            "PROCESSING",
        ].includes(notification.status);

    return (
        <>
            <PageMeta
                title="Notification Details"
                description="Inspect notification delivery and lifecycle"
            />

            <PageBreadcrumb pageTitle="Notification Details" />

            <div className="space-y-6">
                {/* <NotificationFeedback
                    message={message}
                    error={error}
                /> */}

                <NotificationFeedback
                    message={message}
                    // messageType={messageType}
                    error={error}
                    onDismiss={clearMessage}
                    onDismissError={clearMessage}
                />

                <div className="flex flex-wrap items-center justify-between gap-3">
                    <Link
                        to="/admin-notifications"
                        className="text-sm font-medium text-brand-500"
                    >
                        Back to notifications
                    </Link>

                    <button
                        type="button"
                        disabled={
                            detailLoading ||
                            recipients.loading ||
                            deliveries.loading ||
                            submitting
                        }
                        className={notificationSecondaryButtonClass}
                        onClick={() => void refresh()}
                    >
                        Refresh
                    </button>
                </div>

                {detailLoading ? (
                    <ComponentCard title="Notification">
                        <p className="py-10 text-center text-sm text-gray-500">
                            Loading notification...
                        </p>
                    </ComponentCard>
                ) : !notification ? (
                    <ComponentCard title="Notification">
                        <NotificationEmptyState
                            title="Notification unavailable"
                        />
                    </ComponentCard>
                ) : (
                    <>
                        <ComponentCard title="Notification summary">
                            <div className="space-y-5">
                                <div className="flex flex-wrap items-start justify-between gap-4">
                                    <div>
                                        <h2 className="text-xl font-semibold text-gray-800 dark:text-white">
                                            {notification.title || "Untitled notification"}
                                        </h2>

                                        <p className="mt-2 text-xs text-gray-500">
                                            {notification.id}
                                        </p>
                                    </div>

                                    <div className="flex flex-wrap gap-2">
                                        <NotificationStatusBadge
                                            status={notification.status}
                                        />

                                        <NotificationPriorityBadge
                                            priority={notification.priority}
                                        />
                                    </div>
                                </div>

                                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                                    <DetailField
                                        label="Notification type"
                                        value={formatNotificationEnum(notification.type)}
                                    />

                                    <DetailField
                                        label="Source"
                                        value={formatNotificationEnum(notification.source)}
                                    />

                                    <DetailField
                                        label="Recipients"
                                        value={notification._count.recipients}
                                    />

                                    <DetailField
                                        label="Channels"
                                        value={
                                            notification.channels
                                                .map((item) => item.channel)
                                                .join(", ") || "—"
                                        }
                                    />
                                </div>

                                <div className="flex flex-wrap gap-3 border-t border-gray-100 pt-5 dark:border-gray-800">
                                    {canQueueNotification(notification.status) && (
                                        <button
                                            type="button"
                                            disabled={submitting}
                                            className={notificationButtonClass}
                                            onClick={() => {
                                                clearMessage();
                                                setShowQueue(true);
                                            }}
                                        >
                                            Queue notification
                                        </button>
                                    )}

                                    {cancellable && (
                                        <button
                                            type="button"
                                            disabled={submitting}
                                            className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 dark:border-red-500/30"
                                            onClick={() => {
                                                clearMessage();
                                                setShowCancel(true);
                                            }}
                                        >
                                            Cancel notification
                                        </button>
                                    )}
                                </div>
                            </div>
                        </ComponentCard>

                        <div className="flex flex-wrap gap-2 border-b border-gray-200 dark:border-gray-800">
                            {([
                                ["overview", "Overview"],
                                ["recipients", "Recipients"],
                                ["deliveries", "Deliveries"],
                            ] as const).map(([value, label]) => (
                                <button
                                    key={value}
                                    type="button"
                                    onClick={() => setTab(value)}
                                    className={`border-b-2 px-4 py-3 text-sm font-medium ${tab === value
                                            ? "border-brand-500 text-brand-500"
                                            : "border-transparent text-gray-500"
                                        }`}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>

                        {tab === "overview" && (
                            <>
                                <ComponentCard title="Notification content">
                                    <div className="whitespace-pre-wrap break-words rounded-lg bg-gray-50 p-5 text-sm leading-7 text-gray-700 dark:bg-white/[0.03] dark:text-gray-300">
                                        {notification.message || "No message content"}
                                    </div>
                                </ComponentCard>

                                <ComponentCard title="Lifecycle information">
                                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                                        <DetailField
                                            label="Created at"
                                            value={formatNotificationDate(notification.createdAt)}
                                        />

                                        <DetailField
                                            label="Scheduled at"
                                            value={formatNotificationDate(notification.scheduledAt)}
                                        />

                                        <DetailField
                                            label="Queued at"
                                            value={formatNotificationDate(notification.queuedAt)}
                                        />

                                        <DetailField
                                            label="Completed at"
                                            value={formatNotificationDate(notification.completedAt)}
                                        />

                                        <DetailField
                                            label="Failed at"
                                            value={formatNotificationDate(notification.failedAt)}
                                        />

                                        <DetailField
                                            label="Cancelled at"
                                            value={formatNotificationDate(notification.cancelledAt)}
                                        />

                                        <DetailField
                                            label="Last updated"
                                            value={formatNotificationDate(notification.updatedAt)}
                                        />

                                        <DetailField
                                            label="Created by"
                                            value={notification.createdById}
                                        />
                                    </div>
                                </ComponentCard>
                            </>
                        )}

                        {tab === "recipients" && (
                            <ComponentCard title="Notification recipients">
                                <div className="space-y-4">
                                    <NotificationFeedback error={recipients.error} />

                                    <select
                                        aria-label="Recipient read status"
                                        className={notificationInputClass}
                                        value={
                                            recipientFilters.isRead === undefined
                                                ? ""
                                                : String(recipientFilters.isRead)
                                        }
                                        onChange={(event) =>
                                            setRecipientFilters((current) => ({
                                                ...current,
                                                page: 1,
                                                isRead:
                                                    event.target.value === ""
                                                        ? undefined
                                                        : event.target.value === "true",
                                            }))
                                        }
                                    >
                                        <option value="">All recipients</option>
                                        <option value="true">Read</option>
                                        <option value="false">Unread</option>
                                    </select>

                                    <NotificationRecipientsTable
                                        recipients={recipients.data}
                                        loading={recipients.loading}
                                    />

                                    <NotificationPaginationControls
                                        pagination={recipients.pagination}
                                        loading={recipients.loading}
                                        onPageChange={(page) =>
                                            setRecipientFilters((current) => ({
                                                ...current,
                                                page,
                                            }))
                                        }
                                        onLimitChange={(limit) =>
                                            setRecipientFilters((current) => ({
                                                ...current,
                                                page: 1,
                                                limit,
                                            }))
                                        }
                                    />
                                </div>
                            </ComponentCard>
                        )}

                        {tab === "deliveries" && (
                            <ComponentCard title="Channel deliveries">
                                <div className="space-y-4">
                                    <NotificationFeedback error={deliveries.error} />

                                    <select
                                        aria-label="Delivery channel"
                                        className={notificationInputClass}
                                        value={deliveryFilters.channel ?? ""}
                                        onChange={(event) =>
                                            setDeliveryFilters((current) => ({
                                                ...current,
                                                page: 1,
                                                channel:
                                                    (event.target.value as NotificationChannel) ||
                                                    undefined,
                                            }))
                                        }
                                    >
                                        <option value="">All channels</option>

                                        {NOTIFICATION_CHANNELS.map((channel) => (
                                            <option key={channel} value={channel}>
                                                {channel}
                                            </option>
                                        ))}
                                    </select>

                                    <NotificationDeliveriesTable
                                        deliveries={deliveries.data}
                                        loading={deliveries.loading}
                                    />

                                    <NotificationPaginationControls
                                        pagination={deliveries.pagination}
                                        loading={deliveries.loading}
                                        onPageChange={(page) =>
                                            setDeliveryFilters((current) => ({
                                                ...current,
                                                page,
                                            }))
                                        }
                                        onLimitChange={(limit) =>
                                            setDeliveryFilters((current) => ({
                                                ...current,
                                                page: 1,
                                                limit,
                                            }))
                                        }
                                    />
                                </div>
                            </ComponentCard>
                        )}
                    </>
                )}
            </div>

            {notification && showQueue && (
                <NotificationConfirmation
                    title="Queue notification"
                    description="Start processing this notification using its configured audience and delivery channels?"
                    confirmLabel="Queue notification"
                    onConfirm={async () => {
                        const success =
                            await queueNotification(notification.id);

                        if (success) {
                            setShowQueue(false);
                            await refresh();
                        }

                        return success;
                    }}
                    onClose={() => setShowQueue(false)}
                />
            )}

            {notification && showCancel && (
                <NotificationCancellationForm
                    title={notification.title || "Notification"}
                    submitting={submitting}
                    error={error}
                    onSubmit={async (reason) => {
                        const success = await cancelNotification(
                            notification.id,
                            reason,
                        );

                        if (success) {
                            setShowCancel(false);
                            await refresh();
                        }

                        return success;
                    }}
                    onClose={() => setShowCancel(false)}
                />
            )}
        </>
    );
}