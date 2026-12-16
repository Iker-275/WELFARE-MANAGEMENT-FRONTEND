import { useEffect } from "react";

import {
    Link,
    useParams,
} from "react-router-dom";

import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";

import notificationMonitoringService from
    "../../api/NotificationMonitoringApi";

import NotificationExecutionMonitoringPanel from
    "../../components/customComponents/NotificationExecutionMonitoringPanel";

import {
    MonitoringStatusBadge,
    MonitoringDetailField,
    MonitoringMetric,
} from "../../components/customComponents/NotificationMonitoringSharedComponents";

import {
    NotificationFeedback,
    NotificationPriorityBadge,
    notificationSecondaryButtonClass,
} from "../../components/customComponents/NotificationSharedComponents";

import {
    useNotificationConfigurationResource,
} from "../../hooks/useNotificationConfigurationResource";

import {
    formatNotificationDate,
} from "../../utils/notificationUtils";

import type {
    NotificationEvent,
} from "../../types/NotificationMonitoringType";

function EventDetails({
    eventId,
}: {
    eventId: string;
}) {
    const {
        data: event,
        loading,
        error,
        load,
    } = useNotificationConfigurationResource<
        NotificationEvent
    >();

    useEffect(() => {
        void load(() =>
            notificationMonitoringService.getEvent(eventId),
        );
    }, [eventId, load]);

    return (
        <>
            <PageMeta
                title="Notification Event Details"
                description="Monitor event processing and trigger executions"
            />

            <PageBreadcrumb pageTitle="Notification Event Details" />

            <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <Link
                        to="/notification-events"
                        className="text-sm font-medium text-brand-500"
                    >
                        Back to events
                    </Link>

                    <button
                        type="button"
                        disabled={loading}
                        className={notificationSecondaryButtonClass}
                        onClick={() =>
                            void load(() =>
                                notificationMonitoringService
                                    .getEvent(eventId),
                            )
                        }
                    >
                        Refresh event
                    </button>
                </div>

                <NotificationFeedback error={error} />

                {loading && (
                    <p className="text-sm text-gray-500">
                        Loading event...
                    </p>
                )}

                {event && (
                    <>
                        <ComponentCard title="Event overview">
                            <div className="space-y-5">
                                <div className="flex flex-wrap items-start justify-between gap-4">
                                    <div>
                                        <h2 className="text-xl font-semibold dark:text-white">
                                            {event.eventCode}
                                        </h2>

                                        <p className="mt-1 break-all text-xs text-gray-500">
                                            {event.id}
                                        </p>
                                    </div>

                                    <div className="flex flex-wrap gap-2">
                                        <MonitoringStatusBadge
                                            status={event.status}
                                        />

                                        <NotificationPriorityBadge
                                            priority={event.priority}
                                        />
                                    </div>
                                </div>

                                <div className="grid gap-4 md:grid-cols-3">
                                    <MonitoringMetric
                                        label="Trigger executions"
                                        value={event._count.executions}
                                    />

                                    <MonitoringMetric
                                        label="Processing attempts"
                                        value={`${event.attemptCount} / ${event.maxAttempts}`}
                                    />

                                    <MonitoringMetric
                                        label="Schema version"
                                        value={event.schemaVersion}
                                    />
                                </div>
                            </div>
                        </ComponentCard>

                        <ComponentCard title="Source and correlation">
                            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                                <MonitoringDetailField
                                    label="Event definition ID"
                                    value={event.eventDefinitionId}
                                />

                                <MonitoringDetailField
                                    label="Source entity type"
                                    value={event.sourceEntityType}
                                />

                                <MonitoringDetailField
                                    label="Source entity ID"
                                    value={event.sourceEntityId}
                                />

                                <MonitoringDetailField
                                    label="Actor ID"
                                    value={event.actorId}
                                />

                                <MonitoringDetailField
                                    label="Correlation ID"
                                    value={event.correlationId}
                                />

                                <MonitoringDetailField
                                    label="Causation ID"
                                    value={event.causationId}
                                />

                                <MonitoringDetailField
                                    label="Schedule execution ID"
                                    value={event.scheduleExecutionId}
                                />
                            </div>
                        </ComponentCard>

                        <ComponentCard title="Processing lifecycle">
                            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                                {[
                                    {
                                        label: "Occurred at",
                                        value: event.occurredAt,
                                    },
                                    {
                                        label: "Processing started",
                                        value: event.processingStartedAt,
                                    },
                                    {
                                        label: "Processed at",
                                        value: event.processedAt,
                                    },
                                    {
                                        label: "Last attempt",
                                        value: event.lastAttemptAt,
                                    },
                                    {
                                        label: "Next attempt",
                                        value: event.nextAttemptAt,
                                    },
                                    {
                                        label: "Failed at",
                                        value: event.failedAt,
                                    },
                                    {
                                        label: "Cancelled at",
                                        value: event.cancelledAt,
                                    },
                                    {
                                        label: "Created at",
                                        value: event.createdAt,
                                    },
                                    {
                                        label: "Updated at",
                                        value: event.updatedAt,
                                    },
                                ].map((field) => (
                                    <MonitoringDetailField
                                        key={field.label}
                                        label={field.label}
                                        value={formatNotificationDate(
                                            field.value,
                                        )}
                                    />
                                ))}

                                <MonitoringDetailField
                                    label="Failure code"
                                    value={event.failureCode}
                                />
                            </div>
                        </ComponentCard>

                        <ComponentCard title="Associated trigger executions">
                            <NotificationExecutionMonitoringPanel
                                scope={{
                                    type: "EVENT",
                                    id: eventId,
                                }}
                            />
                        </ComponentCard>
                    </>
                )}
            </div>
        </>
    );
}

export default function NotificationEventDetailsPage() {
    const { eventId } = useParams();

    if (!eventId) {
        return (
            <NotificationFeedback
                error="Event identifier is required."
            />
        );
    }

    return (
        <EventDetails
            key={eventId}
            eventId={eventId}
        />
    );
}