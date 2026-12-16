import {
    useCallback,
    useEffect,
} from "react";

import { Link } from "react-router-dom";

import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";

import notificationService from
    "../../api/NotificationApi";

import notificationMonitoringService from
    "../../api/NotificationMonitoringApi";

import notificationTriggerService from
    "../../api/NotificationTriggerApi";

import notificationScheduleService from
    "../../api/NotificationScheduleApi";

import NotificationEventsTable from
    "../../components/tables/BasicTables/NotificationEventsTable";

import NotificationSchedulesTable from
    "../../components/tables/BasicTables/NotificationSchedulesTable";

import {
    MonitoringMetric,
    MonitoringStatusBadge,
} from "../../components/customComponents/NotificationMonitoringSharedComponents";

import {
    NotificationFeedback,
    notificationSecondaryButtonClass,
} from "../../components/customComponents/NotificationSharedComponents";

import {
    useNotificationConfigurationResource,
} from "../../hooks/useNotificationConfigurationResource";

import {
    formatNotificationEnum,
} from "../../utils/notificationUtils";

import type {
    NotificationStatistics,
} from "../../types/NotificationType";

import type {
    NotificationEventList,
} from "../../types/NotificationMonitoringType";

import type {
    ConfigurationList,
    NotificationTrigger,
} from "../../types/NotificationTriggerType";

import type {
    NotificationScheduleList,
} from "../../types/NotificationScheduleType";

const navigation = [
    {
        title: "Notifications",
        description:
            "Manage notifications, recipients and channel deliveries.",
        path: "/admin-notifications",
    },
    {
        title: "Create notification",
        description:
            "Send or schedule a custom or template notification.",
        path: "/admin-notifications/create",
    },
    {
        title: "Templates",
        description:
            "Manage reusable notification content and versions.",
        path: "/notification-templates",
    },
    {
        title: "Event definitions",
        description:
            "Manage registered business event contracts.",
        path: "/notification-event-definitions",
    },
    {
        title: "Triggers",
        description:
            "Configure event-driven notification automation.",
        path: "/notification-triggers",
    },
    {
        title: "Schedules",
        description:
            "Manage recurring notification automation.",
        path: "/notification-schedules",
    },
    {
        title: "Event monitoring",
        description:
            "Inspect published events and trigger execution outcomes.",
        path: "/notification-events",
    },
];

export default function NotificationOperationsDashboardPage() {
    const statistics =
        useNotificationConfigurationResource<
            NotificationStatistics
        >();

    const events =
        useNotificationConfigurationResource<
            NotificationEventList
        >();

    const triggers =
        useNotificationConfigurationResource<
            ConfigurationList<NotificationTrigger>
        >();

    const schedules =
        useNotificationConfigurationResource<
            NotificationScheduleList
        >();

    const loadStatistics = statistics.load;
    const loadEvents = events.load;
    const loadTriggers = triggers.load;
    const loadSchedules = schedules.load;

    const refresh = useCallback(async () => {
        await Promise.allSettled([
            loadStatistics(() =>
                notificationService.getStatistics(),
            ),

            loadEvents(() =>
                notificationMonitoringService.getEvents({
                    page: 1,
                    limit: 5,
                }),
            ),

            loadTriggers(() =>
                notificationTriggerService.getAll({
                    page: 1,
                    limit: 1,
                }),
            ),

            loadSchedules(() =>
                notificationScheduleService.getAll({
                    page: 1,
                    limit: 5,
                }),
            ),
        ]);
    }, [
        loadStatistics,
        loadEvents,
        loadTriggers,
        loadSchedules,
    ]);

    useEffect(() => {
        void refresh();
    }, [refresh]);

    const busy =
        statistics.loading ||
        events.loading ||
        triggers.loading ||
        schedules.loading;

    const stats = statistics.data;

    return (
        <>
            <PageMeta
                title="Notification Operations"
                description="Notification engine operational dashboard"
            />

            <PageBreadcrumb pageTitle="Notification Operations" />

            <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h2 className="text-xl font-semibold dark:text-white">
                            Notification operations
                        </h2>

                        <p className="mt-1 text-sm text-gray-500">
                            Monitor notifications, events, triggers and
                            recurring schedules.
                        </p>
                    </div>

                    <button
                        type="button"
                        disabled={busy}
                        className={notificationSecondaryButtonClass}
                        onClick={() => void refresh()}
                    >
                        {busy
                            ? "Refreshing..."
                            : "Refresh dashboard"}
                    </button>
                </div>

                <NotificationFeedback
                    error={statistics.error}
                />

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    <MonitoringMetric
                        label="Total notifications"
                        value={stats?.notifications.total ?? "—"}
                    />

                    <MonitoringMetric
                        label="Total recipients"
                        value={stats?.recipients.total ?? "—"}
                    />

                    <MonitoringMetric
                        label="Channel deliveries"
                        value={stats?.deliveries.total ?? "—"}
                    />

                    <MonitoringMetric
                        label="Published events"
                        value={
                            events.data?.pagination.total ??
                            "—"
                        }
                    />

                    <MonitoringMetric
                        label="Configured triggers"
                        value={
                            triggers.data?.pagination.total ??
                            "—"
                        }
                    />

                    <MonitoringMetric
                        label="Configured schedules"
                        value={
                            schedules.data?.pagination.total ??
                            "—"
                        }
                    />
                </div>

                <NotificationFeedback error={triggers.error} />

                <div className="grid gap-6 xl:grid-cols-2">
                    <ComponentCard title="Notification status breakdown">
                        {stats ? (
                            <div className="space-y-4">
                                {Object.entries(
                                    stats.notifications.byStatus,
                                ).map(([status, count]) => {
                                    const percentage =
                                        stats.notifications.total > 0
                                            ? (
                                                Number(count) /
                                                stats.notifications.total
                                            ) * 100
                                            : 0;

                                    return (
                                        <div
                                            key={status}
                                            className="space-y-2"
                                        >
                                            <div className="flex items-center justify-between text-sm dark:text-gray-300">
                                                <span>
                                                    {
                                                        formatNotificationEnum(
                                                            status,
                                                        )
                                                    }
                                                </span>

                                                <span>
                                                    {count}
                                                </span>
                                            </div>

                                            <div className="h-2 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                                                <div
                                                    className="h-full rounded-full bg-brand-500"
                                                    style={{
                                                        width: `${Math.min(
                                                            100,
                                                            Math.max(
                                                                0,
                                                                percentage,
                                                            ),
                                                        )}%`,
                                                    }}
                                                />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <p className="text-sm text-gray-500">
                                {statistics.loading
                                    ? "Loading statistics..."
                                    : "Statistics unavailable."}
                            </p>
                        )}
                    </ComponentCard>

                    <ComponentCard title="Channel delivery breakdown">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="text-xs text-gray-500">
                                    <tr>
                                        <th className="p-3">
                                            Channel
                                        </th>

                                        <th className="p-3">
                                            Status
                                        </th>

                                        <th className="p-3 text-right">
                                            Count
                                        </th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-gray-100 dark:divide-gray-800 dark:text-gray-300">
                                    {
                                        stats?.deliveries.breakdown.map(
                                            (item) => (
                                                <tr
                                                    key={`${item.channel}:${item.status}`}
                                                >
                                                    <td className="p-3">
                                                        {
                                                            formatNotificationEnum(
                                                                item.channel,
                                                            )
                                                        }
                                                    </td>

                                                    <td className="p-3">
                                                        <MonitoringStatusBadge
                                                            status={
                                                                item.status
                                                            }
                                                        />
                                                    </td>

                                                    <td className="p-3 text-right">
                                                        {item.count}
                                                    </td>
                                                </tr>
                                            ),
                                        )
                                    }
                                </tbody>
                            </table>

                            {!stats?.deliveries.breakdown.length && (
                                <p className="py-5 text-center text-sm text-gray-500">
                                    {statistics.loading
                                        ? "Loading deliveries..."
                                        : stats
                                            ? "No delivery records."
                                            : "Delivery statistics unavailable."}
                                </p>
                            )}
                        </div>
                    </ComponentCard>
                </div>

                <ComponentCard title="Recent notification events">
                    <div className="space-y-4">
                        <NotificationFeedback error={events.error} />

                        <NotificationEventsTable
                            events={events.data?.events ?? []}
                            loading={events.loading}
                        />

                        <Link
                            to="/notification-events"
                            className="inline-flex text-sm font-medium text-brand-500"
                        >
                            View all events
                        </Link>
                    </div>
                </ComponentCard>

                <ComponentCard title="Recently created schedules">
                    <div className="space-y-4">
                        <NotificationFeedback
                            error={schedules.error}
                        />

                        <NotificationSchedulesTable
                            schedules={
                                schedules.data?.schedules ?? []
                            }
                            loading={schedules.loading}
                        />

                        <Link
                            to="/notification-schedules"
                            className="inline-flex text-sm font-medium text-brand-500"
                        >
                            View all schedules
                        </Link>
                    </div>
                </ComponentCard>

                <ComponentCard title="Notification management">
                    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                        {navigation.map((item) => (
                            <Link
                                key={item.path}
                                to={item.path}
                                className="rounded-xl border border-gray-200 p-5 transition hover:border-brand-500 dark:border-gray-800"
                            >
                                <h3 className="font-semibold text-brand-500">
                                    {item.title}
                                </h3>

                                <p className="mt-2 text-sm text-gray-500">
                                    {item.description}
                                </p>
                            </Link>
                        ))}
                    </div>
                </ComponentCard>
            </div>
        </>
    );
}