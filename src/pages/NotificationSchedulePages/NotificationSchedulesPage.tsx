import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";

import notificationScheduleService from
    "../../api/NotificationScheduleApi";

import NotificationSchedulesTable from
    "../../components/tables/BasicTables/NotificationSchedulesTable";

import {
    useNotificationConfigurationResource,
} from "../../hooks/useNotificationConfigurationResource";

import {
    NotificationFeedback,
    NotificationPaginationControls,
    notificationInputClass,
    notificationButtonClass,
    notificationSecondaryButtonClass,
} from "../../components/customComponents/NotificationSharedComponents";

import {
    createNotificationPagination,
} from "../../utils/notificationUtils";

import {
    formatScheduleEnum,
} from "../../utils/notificationScheduleUtils";

import {
    NOTIFICATION_SCHEDULE_STATUSES,
} from "../../types/NotificationScheduleType";

import type {
    NotificationScheduleList,
    NotificationScheduleFilters,
    NotificationScheduleStatus,
} from "../../types/NotificationScheduleType";

export default function NotificationSchedulesPage() {
    const {
        data,
        loading,
        error,
        message,
        load,
    } = useNotificationConfigurationResource<
        NotificationScheduleList
    >();

    const [filters, setFilters] =
        useState<NotificationScheduleFilters>({
            page: 1,
            limit: 20,
        });

    useEffect(() => {
        const timer = window.setTimeout(() => {
            void load(() =>
                notificationScheduleService.getAll({
                    ...filters,

                    search:
                        filters.search?.trim() || undefined,
                }),
            );
        }, 300);

        return () =>
            window.clearTimeout(timer);
    }, [filters, load]);

    return (
        <>
            <PageMeta
                title="Notification Schedules"
                description="Manage automated and recurring notifications"
            />

            <PageBreadcrumb pageTitle="Notification Schedules" />

            <div className="space-y-6">
                <NotificationFeedback
                    message={message}
                    error={error}
                />

                <div className="flex flex-wrap justify-end gap-3">
                    <button
                        type="button"
                        disabled={loading}
                        className={notificationSecondaryButtonClass}
                        onClick={() =>
                            void load(() =>
                                notificationScheduleService.getAll({
                                    ...filters,

                                    search:
                                        filters.search?.trim() ||
                                        undefined,
                                }),
                            )
                        }
                    >
                        Refresh
                    </button>

                    <Link
                        to="/notification-schedules/create"
                        className={notificationButtonClass}
                    >
                        + Create schedule
                    </Link>
                </div>

                <ComponentCard title="Notification schedules">
                    <div className="space-y-5">
                        <div className="grid gap-3 md:grid-cols-3">
                            <input
                                aria-label="Search schedules"
                                className={notificationInputClass}
                                placeholder="Search name or code..."
                                value={filters.search ?? ""}
                                onChange={(event) =>
                                    setFilters((previous) => ({
                                        ...previous,
                                        search: event.target.value,
                                        page: 1,
                                    }))
                                }
                            />

                            <select
                                aria-label="Schedule status"
                                className={notificationInputClass}
                                value={filters.status ?? ""}
                                onChange={(event) =>
                                    setFilters((previous) => ({
                                        ...previous,

                                        status:
                                            event.target.value
                                                ? event.target.value as
                                                    NotificationScheduleStatus
                                                : undefined,

                                        page: 1,
                                    }))
                                }
                            >
                                <option value="">
                                    All statuses
                                </option>

                                {NOTIFICATION_SCHEDULE_STATUSES.map(
                                    (status) => (
                                        <option
                                            key={status}
                                            value={status}
                                        >
                                            {formatScheduleEnum(status)}
                                        </option>
                                    ),
                                )}
                            </select>

                            <select
                                aria-label="Schedule origin"
                                className={notificationInputClass}
                                value={
                                    filters.isSystem === undefined
                                        ? ""
                                        : String(filters.isSystem)
                                }
                                onChange={(event) =>
                                    setFilters((previous) => ({
                                        ...previous,

                                        isSystem:
                                            event.target.value === ""
                                                ? undefined
                                                : event.target.value === "true",

                                        page: 1,
                                    }))
                                }
                            >
                                <option value="">
                                    All origins
                                </option>

                                <option value="true">
                                    System
                                </option>

                                <option value="false">
                                    Custom
                                </option>
                            </select>
                        </div>

                        <NotificationSchedulesTable
                            schedules={data?.schedules ?? []}
                            loading={loading}
                        />

                        <NotificationPaginationControls
                            pagination={
                                data?.pagination ??
                                createNotificationPagination(
                                    filters.limit ?? 20,
                                )
                            }
                            loading={loading}
                            onPageChange={(page) =>
                                setFilters((previous) => ({
                                    ...previous,
                                    page,
                                }))
                            }
                            onLimitChange={(limit) =>
                                setFilters((previous) => ({
                                    ...previous,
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