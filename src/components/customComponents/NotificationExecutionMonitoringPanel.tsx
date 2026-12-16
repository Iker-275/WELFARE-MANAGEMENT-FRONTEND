import {
    useCallback,
    useEffect,
    useState,
} from "react";

import notificationMonitoringService from
    "../../api/NotificationMonitoringApi";

import NotificationTriggerExecutionsTable from
    "../tables/BasicTables/NotificationTriggerExecutionsTable";

import {
    useNotificationConfigurationResource,
} from "../../hooks/useNotificationConfigurationResource";

import {
    useNotificationMonitoringMetadata,
} from "../../hooks/useNotificationMonitoringMetadata";

import {
    NotificationFeedback,
    NotificationField,
    NotificationPaginationControls,
    notificationInputClass,
    notificationSecondaryButtonClass,
} from "./NotificationSharedComponents";

import {
    createNotificationPagination,
    formatNotificationEnum,
} from "../../utils/notificationUtils";

import type {
    NotificationExecutionScope,
    NotificationExecutionFilters,
    NotificationExecutionList,
} from "../../types/NotificationMonitoringType";

interface Props {
    scope: NotificationExecutionScope;
}

function ExecutionPanel({
    scope,
}: Props) {
    const {
        data,
        loading,
        error,
        load,
    } = useNotificationConfigurationResource<
        NotificationExecutionList
    >();

    const metadata =
        useNotificationMonitoringMetadata();

    const [filters, setFilters] =
        useState<NotificationExecutionFilters>({
            page: 1,
            limit: 20,
        });

    const scopeId = scope.id;
    const scopeType = scope.type;

    const fetchExecutions = useCallback(async () => {
        const query = {
            ...filters,

            triggerVersionId:
                filters.triggerVersionId?.trim() ||
                undefined,

            eventId:
                scopeType === "TRIGGER"
                    ? filters.eventId?.trim() || undefined
                    : undefined,
        };

        await load(() =>
            scopeType === "EVENT"
                ? notificationMonitoringService
                    .getEventExecutions(scopeId, query)
                : notificationMonitoringService
                    .getTriggerExecutions(scopeId, query),
        );
    }, [
        scopeId,
        scopeType,
        filters,
        load,
    ]);

    useEffect(() => {
        const timer = window.setTimeout(() => {
            void fetchExecutions();
        }, 300);

        return () =>
            window.clearTimeout(timer);
    }, [fetchExecutions]);

    return (
        <div className="space-y-5">
            <NotificationFeedback
                error={error || metadata.error}
            />

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                <NotificationField label="Execution status">
                    <select
                        className={notificationInputClass}
                        value={filters.status ?? ""}
                        onChange={(event) =>
                            setFilters((previous) => ({
                                ...previous,

                                status:
                                    event.target.value ||
                                    undefined,

                                page: 1,
                            }))
                        }
                    >
                        <option value="">
                            All statuses
                        </option>

                        {metadata.executionStatuses.map(
                            (status) => (
                                <option
                                    key={status}
                                    value={status}
                                >
                                    {formatNotificationEnum(status)}
                                </option>
                            ),
                        )}
                    </select>
                </NotificationField>

                <NotificationField label="Condition result">
                    <select
                        className={notificationInputClass}
                        value={
                            filters.conditionMatched === undefined
                                ? ""
                                : String(
                                    filters.conditionMatched,
                                )
                        }
                        onChange={(event) =>
                            setFilters((previous) => ({
                                ...previous,

                                conditionMatched:
                                    event.target.value === ""
                                        ? undefined
                                        : event.target.value === "true",

                                page: 1,
                            }))
                        }
                    >
                        <option value="">
                            All results
                        </option>

                        <option value="true">
                            Matched
                        </option>

                        <option value="false">
                            Not matched
                        </option>
                    </select>
                </NotificationField>

                <NotificationField label="Trigger version ID">
                    <input
                        className={notificationInputClass}
                        value={filters.triggerVersionId ?? ""}
                        placeholder="Version UUID"
                        onChange={(event) =>
                            setFilters((previous) => ({
                                ...previous,

                                triggerVersionId:
                                    event.target.value ||
                                    undefined,

                                page: 1,
                            }))
                        }
                    />
                </NotificationField>

                {scopeType === "TRIGGER" && (
                    <NotificationField label="Event ID">
                        <input
                            className={notificationInputClass}
                            value={filters.eventId ?? ""}
                            placeholder="Event UUID"
                            onChange={(event) =>
                                setFilters((previous) => ({
                                    ...previous,

                                    eventId:
                                        event.target.value ||
                                        undefined,

                                    page: 1,
                                }))
                            }
                        />
                    </NotificationField>
                )}
            </div>

            <div className="flex flex-wrap justify-end gap-3">
                <button
                    type="button"
                    disabled={loading}
                    className={notificationSecondaryButtonClass}
                    onClick={() =>
                        setFilters({
                            page: 1,
                            limit: filters.limit ?? 20,
                        })
                    }
                >
                    Reset filters
                </button>

                <button
                    type="button"
                    disabled={loading}
                    className={notificationSecondaryButtonClass}
                    onClick={() => void fetchExecutions()}
                >
                    Refresh executions
                </button>
            </div>

            <NotificationTriggerExecutionsTable
                executions={data?.executions ?? []}
                loading={loading}
                showEvent={scopeType === "TRIGGER"}
                showTrigger={scopeType === "EVENT"}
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
    );
}

export default function NotificationExecutionMonitoringPanel({
    scope,
}: Props) {
    return (
        <ExecutionPanel
            key={`${scope.type}:${scope.id}`}
            scope={scope}
        />
    );
}