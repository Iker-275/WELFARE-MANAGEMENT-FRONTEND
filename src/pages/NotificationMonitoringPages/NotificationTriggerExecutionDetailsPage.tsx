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

import {
    useNotificationConfigurationResource,
} from "../../hooks/useNotificationConfigurationResource";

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
    formatNotificationDate,
} from "../../utils/notificationUtils";

import type {
    NotificationTriggerExecution,
} from "../../types/NotificationMonitoringType";

function ExecutionDetails({
    triggerId,
    executionId,
}: {
    triggerId: string;
    executionId: string;
}) {
    const {
        data: execution,
        loading,
        error,
        load,
    } = useNotificationConfigurationResource<
        NotificationTriggerExecution
    >();

    useEffect(() => {
        void load(() =>
            notificationMonitoringService.getTriggerExecution(
                triggerId,
                executionId,
            ),
        );
    }, [
        triggerId,
        executionId,
        load,
    ]);

    return (
        <>
            <PageMeta
                title="Trigger Execution Details"
                description="Inspect notification trigger execution results"
            />

            <PageBreadcrumb pageTitle="Trigger Execution Details" />

            <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <Link
                        to={`/notification-triggers/${triggerId}/executions`}
                        className="text-sm font-medium text-brand-500"
                    >
                        Back to executions
                    </Link>

                    <button
                        type="button"
                        disabled={loading}
                        className={notificationSecondaryButtonClass}
                        onClick={() =>
                            void load(() =>
                                notificationMonitoringService
                                    .getTriggerExecution(
                                        triggerId,
                                        executionId,
                                    ),
                            )
                        }
                    >
                        Refresh execution
                    </button>
                </div>

                <NotificationFeedback error={error} />

                {loading && (
                    <p className="text-sm text-gray-500">
                        Loading execution...
                    </p>
                )}

                {execution && (
                    <>
                        <ComponentCard title="Execution overview">
                            <div className="space-y-5">
                                <div className="flex flex-wrap items-start justify-between gap-4">
                                    <div>
                                        <h2 className="text-lg font-semibold dark:text-white">
                                            Trigger execution
                                        </h2>

                                        <p className="mt-1 break-all text-xs text-gray-500">
                                            {execution.id}
                                        </p>
                                    </div>

                                    <div className="flex flex-wrap gap-2">
                                        <MonitoringStatusBadge
                                            status={execution.status}
                                        />

                                        <NotificationPriorityBadge
                                            priority={execution.priority}
                                        />
                                    </div>
                                </div>

                                <div className="grid gap-4 md:grid-cols-3">
                                    <MonitoringMetric
                                        label="Resolved recipients"
                                        value={
                                            execution.resolvedRecipientCount ??
                                            "Not resolved"
                                        }
                                    />

                                    <MonitoringMetric
                                        label="Attempts"
                                        value={`${execution.attemptCount} / ${execution.maxAttempts}`}
                                    />

                                    <MonitoringMetric
                                        label="Condition result"
                                        value={
                                            execution.conditionMatched == null
                                                ? "Not evaluated"
                                                : execution.conditionMatched
                                                    ? "Matched"
                                                    : "Not matched"
                                        }
                                    />
                                </div>
                            </div>
                        </ComponentCard>

                        <ComponentCard title="Related configuration">
                            <div className="grid gap-5 md:grid-cols-2">
                                <MonitoringDetailField
                                    label="Source event"
                                    value={
                                        <Link
                                            to={`/notification-events/${execution.eventId}`}
                                            className="text-brand-500"
                                        >
                                            {execution.eventId}
                                        </Link>
                                    }
                                />

                                <MonitoringDetailField
                                    label="Trigger"
                                    value={
                                        <Link
                                            to={`/notification-triggers/${triggerId}`}
                                            className="text-brand-500"
                                        >
                                            {triggerId}
                                        </Link>
                                    }
                                />

                                <MonitoringDetailField
                                    label="Trigger version"
                                    value={
                                        <Link
                                            to={`/notification-triggers/${triggerId}/versions/${execution.triggerVersionId}`}
                                            className="text-brand-500"
                                        >
                                            Version{" "}
                                            {
                                                execution.triggerVersion
                                                    .versionNumber
                                            }
                                        </Link>
                                    }
                                />

                                <MonitoringDetailField
                                    label="Template ID"
                                    value={
                                        execution.triggerVersion
                                            .templateId
                                    }
                                />

                                <MonitoringDetailField
                                    label="Resolved template version"
                                    value={execution.templateVersionId}
                                />
                            </div>
                        </ComponentCard>

                        <ComponentCard title="Processing lifecycle">
                            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                                {[
                                    {
                                        label: "Started at",
                                        value: execution.startedAt,
                                    },
                                    {
                                        label: "Last attempt",
                                        value: execution.lastAttemptAt,
                                    },
                                    {
                                        label: "Next attempt",
                                        value: execution.nextAttemptAt,
                                    },
                                    {
                                        label: "Completed at",
                                        value: execution.completedAt,
                                    },
                                    {
                                        label: "Skipped at",
                                        value: execution.skippedAt,
                                    },
                                    {
                                        label: "Failed at",
                                        value: execution.failedAt,
                                    },
                                    {
                                        label: "Cancelled at",
                                        value: execution.cancelledAt,
                                    },
                                    {
                                        label: "Created at",
                                        value: execution.createdAt,
                                    },
                                    {
                                        label: "Updated at",
                                        value: execution.updatedAt,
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
                                    value={execution.failureCode}
                                />
                            </div>
                        </ComponentCard>

                        <ComponentCard title="Generated notification">
                            {execution.notification ? (
                                <div className="space-y-4">
                                    <MonitoringStatusBadge
                                        status={
                                            execution.notification.status
                                        }
                                    />

                                    <MonitoringDetailField
                                        label="Notification ID"
                                        value={
                                            execution.notification.id
                                        }
                                    />

                                    <Link
                                        to={`/admin-notifications/${execution.notification.id}`}
                                        className="inline-flex text-sm font-medium text-brand-500"
                                    >
                                        View notification and deliveries
                                    </Link>
                                </div>
                            ) : (
                                <p className="text-sm text-gray-500">
                                    No generated notification is associated
                                    with this execution.
                                </p>
                            )}
                        </ComponentCard>
                    </>
                )}
            </div>
        </>
    );
}

export default function NotificationTriggerExecutionDetailsPage() {
    const {
        triggerId,
        executionId,
    } = useParams();

    if (!triggerId || !executionId) {
        return (
            <NotificationFeedback
                error="Trigger and execution identifiers are required."
            />
        );
    }

    return (
        <ExecutionDetails
            key={`${triggerId}:${executionId}`}
            triggerId={triggerId}
            executionId={executionId}
        />
    );
}