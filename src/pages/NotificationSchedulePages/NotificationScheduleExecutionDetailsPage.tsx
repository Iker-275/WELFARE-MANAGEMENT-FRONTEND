import { useEffect } from "react";

import {
    Link,
    useParams,
} from "react-router-dom";

import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";

import notificationScheduleService from
    "../../api/NotificationScheduleApi";

import {
    useNotificationConfigurationResource,
} from "../../hooks/useNotificationConfigurationResource";

import {
    NotificationScheduleExecutionStatusBadge,
    NotificationScheduleDetailField,
} from "../../components/customComponents/NotificationScheduleSharedComponents";

import {
    NotificationFeedback,
    notificationSecondaryButtonClass,
} from "../../components/customComponents/NotificationSharedComponents";

import {
    formatScheduleDate,
    formatScheduleEnum,
} from "../../utils/notificationScheduleUtils";

import type {
    NotificationScheduleExecution,
} from "../../types/NotificationScheduleType";

function ExecutionDetails({
    scheduleId,
    executionId,
}: {
    scheduleId: string;
    executionId: string;
}) {
    const {
        data: execution,
        loading,
        error,
        load,
    } = useNotificationConfigurationResource<
        NotificationScheduleExecution
    >();

    useEffect(() => {
        void load(() =>
            notificationScheduleService.getExecution(
                scheduleId,
                executionId,
            ),
        );
    }, [
        scheduleId,
        executionId,
        load,
    ]);

    const fields = execution
        ? [
            {
                label: "Execution ID",
                value: execution.id,
            },
            {
                label: "Occurrence number",
                value: execution.occurrenceNumber,
            },
            {
                label: "Priority",
                value: formatScheduleEnum(
                    execution.priority,
                ),
            },
            {
                label: "Scheduled for",
                value: formatScheduleDate(
                    execution.scheduledFor,
                ),
            },
            {
                label: "Catch-up execution",
                value: execution.isCatchUp ? "Yes" : "No",
            },
            {
                label: "Condition matched",
                value:
                    execution.conditionMatched == null
                        ? "Not evaluated"
                        : execution.conditionMatched
                            ? "Yes"
                            : "No",
            },
            {
                label: "Resolved recipients",
                value: execution.resolvedRecipientCount,
            },
            {
                label: "Attempt count",
                value: execution.attemptCount,
            },
            {
                label: "Maximum attempts",
                value: execution.maxAttempts,
            },
            {
                label: "Next attempt",
                value: formatScheduleDate(
                    execution.nextAttemptAt,
                ),
            },
            {
                label: "Last attempt",
                value: formatScheduleDate(
                    execution.lastAttemptAt,
                ),
            },
            {
                label: "Started at",
                value: formatScheduleDate(
                    execution.startedAt,
                ),
            },
            {
                label: "Completed at",
                value: formatScheduleDate(
                    execution.completedAt,
                ),
            },
            {
                label: "Skipped at",
                value: formatScheduleDate(
                    execution.skippedAt,
                ),
            },
            {
                label: "Failed at",
                value: formatScheduleDate(
                    execution.failedAt,
                ),
            },
            {
                label: "Cancelled at",
                value: formatScheduleDate(
                    execution.cancelledAt,
                ),
            },
            {
                label: "Failure code",
                value: execution.failureCode,
            },
            {
                label: "Skip reason",
                value: execution.skipReason,
            },
            {
                label: "Created at",
                value: formatScheduleDate(
                    execution.createdAt,
                ),
            },
            {
                label: "Updated at",
                value: formatScheduleDate(
                    execution.updatedAt,
                ),
            },
        ]
        : [];

    return (
        <>
            <PageMeta
                title="Schedule Execution Details"
                description="Monitor notification schedule execution"
            />

            <PageBreadcrumb pageTitle="Schedule Execution Details" />

            <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <Link
                        to={`/notification-schedules/${scheduleId}`}
                        className="text-sm font-medium text-brand-500"
                    >
                        Back to schedule
                    </Link>

                    <button
                        type="button"
                        disabled={loading}
                        className={notificationSecondaryButtonClass}
                        onClick={() =>
                            void load(() =>
                                notificationScheduleService.getExecution(
                                    scheduleId,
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
                                <div className="flex items-center justify-between">
                                    <h2 className="text-lg font-semibold dark:text-white">
                                        Occurrence #{execution.occurrenceNumber}
                                    </h2>

                                    <NotificationScheduleExecutionStatusBadge
                                        status={execution.status}
                                    />
                                </div>

                                <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                                    {fields.map((field) => (
                                        <NotificationScheduleDetailField
                                            key={field.label}
                                            label={field.label}
                                            value={field.value}
                                        />
                                    ))}
                                </div>
                            </div>
                        </ComponentCard>

                        <ComponentCard title="Configuration references">
                            <div className="space-y-4">
                                <NotificationScheduleDetailField
                                    label="Schedule version ID"
                                    value={execution.scheduleVersionId}
                                />

                                <Link
                                    to={`/notification-schedules/${scheduleId}/versions/${execution.scheduleVersionId}`}
                                    className="text-sm font-medium text-brand-500"
                                >
                                    View execution configuration
                                </Link>

                                <NotificationScheduleDetailField
                                    label="Template version ID"
                                    value={execution.templateVersionId}
                                />
                            </div>
                        </ComponentCard>

                        <ComponentCard title="Execution record">
                            <details>
                                <summary className="cursor-pointer text-sm font-medium text-brand-500">
                                    View complete API record
                                </summary>

                                <pre className="mt-4 max-h-[600px] overflow-auto rounded-lg bg-gray-50 p-4 text-xs dark:bg-gray-800 dark:text-gray-300">
                                    {JSON.stringify(
                                        execution,
                                        null,
                                        2,
                                    )}
                                </pre>
                            </details>
                        </ComponentCard>
                    </>
                )}
            </div>
        </>
    );
}

export default function NotificationScheduleExecutionDetailsPage() {
    const {
        scheduleId,
        executionId,
    } = useParams();

    if (!scheduleId || !executionId) {
        return (
            <NotificationFeedback
                error="Schedule and execution identifiers are required."
            />
        );
    }

    return (
        <ExecutionDetails
            key={`${scheduleId}:${executionId}`}
            scheduleId={scheduleId}
            executionId={executionId}
        />
    );
}