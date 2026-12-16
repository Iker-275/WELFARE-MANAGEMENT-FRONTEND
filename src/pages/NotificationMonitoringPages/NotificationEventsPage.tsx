import {
    useCallback,
    useEffect,
    useState,
} from "react";

import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";

import notificationMonitoringService from
    "../../api/NotificationMonitoringApi";

import NotificationEventFilters from
    "../../components/customComponents/NotificationEventFilters";

import NotificationEventsTable from
    "../../components/tables/BasicTables/NotificationEventsTable";

import {
    NotificationFeedback,
    NotificationPaginationControls,
    notificationSecondaryButtonClass,
} from "../../components/customComponents/NotificationSharedComponents";

import {
    useNotificationConfigurationResource,
} from "../../hooks/useNotificationConfigurationResource";

import {
    useNotificationMonitoringMetadata,
} from "../../hooks/useNotificationMonitoringMetadata";

import {
    createNotificationPagination,
} from "../../utils/notificationUtils";

import type {
    NotificationEventList,
    NotificationEventFilters as Filters,
} from "../../types/NotificationMonitoringType";

function prepareFilters(filters: Filters): Filters {
    const from = filters.occurredFrom
        ? new Date(filters.occurredFrom)
        : null;

    const to = filters.occurredTo
        ? new Date(filters.occurredTo)
        : null;

    if (
        (from && Number.isNaN(from.getTime())) ||
        (to && Number.isNaN(to.getTime()))
    ) {
        throw new Error(
            "Enter valid occurrence dates.",
        );
    }

    if (
        from &&
        to &&
        from.getTime() > to.getTime()
    ) {
        throw new Error(
            "The end date cannot precede the start date.",
        );
    }

    return {
        ...filters,

        eventCode:
            filters.eventCode?.trim() || undefined,

        eventDefinitionId:
            filters.eventDefinitionId?.trim() || undefined,

        sourceEntityType:
            filters.sourceEntityType?.trim() || undefined,

        sourceEntityId:
            filters.sourceEntityId?.trim() || undefined,

        occurredFrom:
            from?.toISOString(),

        occurredTo:
            to?.toISOString(),
    };
}

export default function NotificationEventsPage() {
    const {
        data,
        loading,
        error,
        load,
    } = useNotificationConfigurationResource<
        NotificationEventList
    >();

    const metadata =
        useNotificationMonitoringMetadata();

    const [filters, setFilters] =
        useState<Filters>({
            page: 1,
            limit: 20,
        });

    const [validationError, setValidationError] =
        useState<string | null>(null);

    const fetchEvents = useCallback(async () => {
        setValidationError(null);

        try {
            const query = prepareFilters(filters);

            await load(() =>
                notificationMonitoringService.getEvents(
                    query,
                ),
            );
        } catch (error: unknown) {
            setValidationError(
                error instanceof Error
                    ? error.message
                    : "Invalid event filters.",
            );
        }
    }, [filters, load]);

    useEffect(() => {
        const timer = window.setTimeout(() => {
            void fetchEvents();
        }, 350);

        return () =>
            window.clearTimeout(timer);
    }, [fetchEvents]);

    return (
        <>
            <PageMeta
                title="Notification Events"
                description="Monitor published notification events"
            />

            <PageBreadcrumb pageTitle="Notification Events" />

            <div className="space-y-6">
                <NotificationFeedback
                    error={
                        validationError ||
                        error ||
                        metadata.error
                    }
                />

                <div className="flex justify-end">
                    <button
                        type="button"
                        disabled={loading}
                        className={notificationSecondaryButtonClass}
                        onClick={() => void fetchEvents()}
                    >
                        Refresh events
                    </button>
                </div>

                <ComponentCard title="Published events">
                    <div className="space-y-5">
                        <NotificationEventFilters
                            filters={filters}
                            statuses={metadata.eventStatuses}
                            loading={loading}
                            onChange={setFilters}
                        />

                        <NotificationEventsTable
                            events={
                                validationError
                                    ? []
                                    : data?.events ?? []
                            }
                            loading={loading}
                        />

                        {!validationError && (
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
                        )}
                    </div>
                </ComponentCard>
            </div>
        </>
    );
}