import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";

import NotificationFilters from
    "../../components/customComponents/NotificationFilters";

import NotificationStatistics from
    "../../components/customComponents/NotificationStatistics";

import NotificationsTable from
    "../../components/tables/BasicTables/NotificationsTable";

import {
    NotificationFeedback,
    NotificationPaginationControls,
    notificationButtonClass,
    notificationSecondaryButtonClass,
} from "../../components/customComponents/NotificationSharedComponents";

import type {
    NotificationFilters as Filters,
} from "../../types/NotificationType";

import { useNotification } from "../../hooks/useNotification";

const initialFilters: Filters = {
    page: 1,
    limit: 20,
};

export default function NotificationsPage() {
    const {
        notifications,
        statistics,
        statisticsLoading,
        statisticsError,
        message,
        error,

        clearMessage,
        fetchNotifications,
        fetchStatistics,
    } = useNotification();

    const [filters, setFilters] =
        useState<Filters>(initialFilters);

    useEffect(() => {
        const timer = window.setTimeout(() => {
            void fetchNotifications({
                ...filters,
                search: filters.search?.trim() || undefined,
            });
        }, 300);

        return () => window.clearTimeout(timer);
    }, [filters, fetchNotifications]);

    useEffect(() => {
        void fetchStatistics();
    }, [fetchStatistics]);

    return (
        <>
            <PageMeta
                title="Notification Management"
                description="Manage notifications and monitor delivery"
            />

            <PageBreadcrumb pageTitle="Notification Management" />

            <div className="space-y-6">
                {/* <NotificationFeedback
                    message={message}
                    error={notifications.error || error}
                /> */}

                <NotificationFeedback
                    message={message}
                    // messageType={messageType}
                    error={error}
                    onDismiss={clearMessage}
                    onDismissError={clearMessage}
                />

                <NotificationFeedback
                    error={notifications.error}
                />

                <NotificationStatistics
                    statistics={statistics}
                    loading={statisticsLoading}
                    error={statisticsError}
                    onRefresh={() => void fetchStatistics()}
                />

                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-xl font-semibold text-gray-800 dark:text-white">
                        All notifications
                    </h2>

                    <div className="flex flex-wrap gap-3">
                        <button
                            type="button"
                            disabled={notifications.loading}
                            className={notificationSecondaryButtonClass}
                            onClick={() =>
                                void fetchNotifications({
                                    ...filters,
                                    search: filters.search?.trim() || undefined,
                                })
                            }
                        >
                            Refresh
                        </button>

                        <Link
                            to="/admin-notifications/create"
                            className={notificationButtonClass}
                        >
                            + Create notification
                        </Link>
                    </div>
                </div>

                <ComponentCard title="Notification records">
                    <div className="space-y-5">
                        <NotificationFilters
                            filters={filters}
                            onChange={setFilters}
                            onReset={() =>
                                setFilters({
                                    ...initialFilters,
                                    limit: filters.limit,
                                })
                            }
                        />

                        <NotificationsTable
                            notifications={notifications.data}
                            loading={notifications.loading}
                        />

                        <NotificationPaginationControls
                            pagination={notifications.pagination}
                            loading={notifications.loading}
                            onPageChange={(page) =>
                                setFilters((current) => ({
                                    ...current,
                                    page,
                                }))
                            }
                            onLimitChange={(limit) =>
                                setFilters((current) => ({
                                    ...current,
                                    page: 1,
                                    limit,
                                }))
                            }
                        />
                    </div>
                </ComponentCard>
            </div>
        </>
    );
}