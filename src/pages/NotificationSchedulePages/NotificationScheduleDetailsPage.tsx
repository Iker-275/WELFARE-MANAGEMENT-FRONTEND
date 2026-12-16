import {
    useEffect,
    useState,
} from "react";

import {
    Link,
    useParams,
} from "react-router-dom";

import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";

import notificationScheduleService from
    "../../api/NotificationScheduleApi";

import NotificationScheduleForm from
    "../../components/customforms/NotificationScheduleForm";

import type {
    NotificationScheduleIdentity,
} from "../../components/customforms/NotificationScheduleForm";

import NotificationScheduleVersionsTable from
    "../../components/tables/BasicTables/NotificationScheduleVersionsTable";

import NotificationScheduleExecutionsTable from
    "../../components/tables/BasicTables/NotificationScheduleExecutionsTable";

import NotificationScheduleHistoryTable from
    "../../components/tables/BasicTables/NotificationScheduleHistoryTable";

import NotificationSchedulePreview from
    "../../components/customComponents/NotificationSchedulePreview";

import NotificationScheduleStatistics from
    "../../components/customComponents/NotificationScheduleStatistics";

import NotificationScheduleLifecycleActions from
    "../../components/customComponents/NotificationScheduleLifecycleActions";

import {
    NotificationScheduleStatusBadge,
    NotificationScheduleDetailField,
} from "../../components/customComponents/NotificationScheduleSharedComponents";

import {
    NotificationFeedback,
    NotificationPaginationControls,
    notificationButtonClass,
    notificationSecondaryButtonClass,
    notificationInputClass,
} from "../../components/customComponents/NotificationSharedComponents";

import {
    useNotificationConfigurationResource,
} from "../../hooks/useNotificationConfigurationResource";

import {
    createNotificationPagination,
} from "../../utils/notificationUtils";

import {
    formatScheduleDate,
    formatScheduleEnum,
} from "../../utils/notificationScheduleUtils";

import {
    SCHEDULE_EXECUTION_STATUSES,
    NOTIFICATION_SCHEDULE_VERSION_STATUSES,
} from "../../constants/NotificationScheduleConstants";

import type {
    NotificationSchedule,
    NotificationScheduleVersionList,
    NotificationScheduleExecutionList,
    NotificationScheduleHistoryList,
    NotificationScheduleStatistics as Statistics,
    NotificationScheduleVersionFilters,
    NotificationScheduleExecutionFilters,
    NotificationScheduleHistoryFilters,
    NotificationScheduleExecutionStatus,
    NotificationScheduleVersionStatus,
    NotificationScheduleLifecycleAction,
} from "../../types/NotificationScheduleType";

type ScheduleTab =
    | "overview"
    | "versions"
    | "preview"
    | "executions"
    | "history"
    | "statistics";

const tabs: {
    value: ScheduleTab;
    label: string;
}[] = [
    {
        value: "overview",
        label: "Overview",
    },
    {
        value: "versions",
        label: "Versions",
    },
    {
        value: "preview",
        label: "Recurrence preview",
    },
    {
        value: "executions",
        label: "Executions",
    },
    {
        value: "history",
        label: "Audit history",
    },
    {
        value: "statistics",
        label: "Statistics",
    },
];

function ScheduleDetails({
    scheduleId,
}: {
    scheduleId: string;
}) {
    const scheduleResource =
        useNotificationConfigurationResource<NotificationSchedule>();

    const versionResource =
        useNotificationConfigurationResource<NotificationScheduleVersionList>();

    const executionResource =
        useNotificationConfigurationResource<NotificationScheduleExecutionList>();

    const historyResource =
        useNotificationConfigurationResource<NotificationScheduleHistoryList>();

    const statisticsResource =
        useNotificationConfigurationResource<Statistics>();

    const loadSchedule = scheduleResource.load;
    const loadVersions = versionResource.load;
    const loadExecutions = executionResource.load;
    const loadHistory = historyResource.load;
    const loadStatistics = statisticsResource.load;

    const [tab, setTab] =
        useState<ScheduleTab>("overview");

    const [editing, setEditing] =
        useState(false);

    const [identity, setIdentity] =
        useState<NotificationScheduleIdentity>({
            name: "",
            code: "",
            description: "",
        });

    const [validationError, setValidationError] =
        useState<string | null>(null);

    const [versionFilters, setVersionFilters] =
        useState<NotificationScheduleVersionFilters>({
            page: 1,
            limit: 20,
        });

    const [executionFilters, setExecutionFilters] =
        useState<NotificationScheduleExecutionFilters>({
            page: 1,
            limit: 20,
        });

    const [historyFilters, setHistoryFilters] =
        useState<NotificationScheduleHistoryFilters>({
            page: 1,
            limit: 20,
        });

    useEffect(() => {
        void loadSchedule(() =>
            notificationScheduleService.getById(
                scheduleId,
            ),
        );
    }, [scheduleId, loadSchedule]);

    useEffect(() => {
        if (tab !== "versions") return;

        void loadVersions(() =>
            notificationScheduleService.getVersions(
                scheduleId,
                versionFilters,
            ),
        );
    }, [
        scheduleId,
        tab,
        versionFilters,
        loadVersions,
    ]);

    useEffect(() => {
        if (tab !== "executions") return;

        void loadExecutions(() =>
            notificationScheduleService.getExecutions(
                scheduleId,
                executionFilters,
            ),
        );
    }, [
        scheduleId,
        tab,
        executionFilters,
        loadExecutions,
    ]);

    useEffect(() => {
        if (tab !== "history") return;

        void loadHistory(() =>
            notificationScheduleService.getHistory(
                scheduleId,
                historyFilters,
            ),
        );
    }, [
        scheduleId,
        tab,
        historyFilters,
        loadHistory,
    ]);

    useEffect(() => {
        if (tab !== "statistics") return;

        void loadStatistics(() =>
            notificationScheduleService.getStatistics(
                scheduleId,
            ),
        );
    }, [
        scheduleId,
        tab,
        loadStatistics,
    ]);

    const schedule = scheduleResource.data;

    async function refreshSchedule() {
        return loadSchedule(() =>
            notificationScheduleService.getById(
                scheduleId,
            ),
        );
    }

    async function saveIdentity() {
        setValidationError(null);

        if (!identity.name.trim()) {
            setValidationError(
                "Schedule name is required.",
            );

            return;
        }

        const result = await scheduleResource.mutate(() =>
            notificationScheduleService.update(
                scheduleId,
                {
                    name: identity.name.trim(),

                    description:
                        identity.description.trim() || null,
                },
            ),
        );

        if (result == null) return;

        setEditing(false);

        await refreshSchedule();
    }

    async function handleLifecycleAction(
        action: NotificationScheduleLifecycleAction,
        reason?: string,
    ): Promise<boolean> {
        const result = await scheduleResource.mutate(() => {
            switch (action) {
                case "activate":
                    return notificationScheduleService.activate(
                        scheduleId,
                    );

                case "pause":
                    return notificationScheduleService.pause(
                        scheduleId,
                    );

                case "resume":
                    return notificationScheduleService.resume(
                        scheduleId,
                    );

                case "cancel":
                    return notificationScheduleService.cancel(
                        scheduleId,
                        {
                            reason: reason ?? "",
                        },
                    );

                case "archive":
                    return notificationScheduleService.archive(
                        scheduleId,
                    );
            }
        });

        if (result == null) {
            return false;
        }

        await refreshSchedule();

        return true;
    }

    if (!schedule) {
        return (
            <div className="space-y-4">
                <NotificationFeedback
                    error={scheduleResource.error}
                />

                <p className="text-sm text-gray-500">
                    {scheduleResource.loading
                        ? "Loading schedule..."
                        : "Schedule information is unavailable."}
                </p>

                <Link
                    to="/notification-schedules"
                    className="text-sm text-brand-500"
                >
                    Back to schedules
                </Link>
            </div>
        );
    }

    const terminal = [
        "COMPLETED",
        "CANCELLED",
        "FAILED",
        "ARCHIVED",
    ].includes(schedule.status);

    return (
        <>
            <PageMeta
                title={schedule.name}
                description="Manage notification schedule"
            />

            <PageBreadcrumb pageTitle="Schedule Details" />

            <div className="space-y-6">
                <Link
                    to="/notification-schedules"
                    className="text-sm font-medium text-brand-500"
                >
                    Back to schedules
                </Link>

                <NotificationFeedback
                    message={scheduleResource.message}
                    error={
                        validationError ||
                        scheduleResource.error
                    }
                />

                <ComponentCard title="Schedule information">
                    <div className="space-y-5">
                        <div className="flex flex-wrap items-start justify-between gap-4">
                            <div>
                                <h2 className="text-xl font-semibold dark:text-white">
                                    {schedule.name}
                                </h2>

                                <p className="mt-1 font-mono text-xs text-gray-500">
                                    {schedule.code}
                                </p>
                            </div>

                            <NotificationScheduleStatusBadge
                                status={schedule.status}
                            />
                        </div>

                        <NotificationScheduleLifecycleActions
                            schedule={schedule}
                            submitting={
                                scheduleResource.submitting
                            }
                            onAction={handleLifecycleAction}
                        />
                    </div>
                </ComponentCard>

                <div
                    role="tablist"
                    aria-label="Schedule management"
                    className="flex gap-2 overflow-x-auto border-b border-gray-200 dark:border-gray-800"
                >
                    {tabs.map((item) => (
                        <button
                            key={item.value}
                            type="button"
                            role="tab"
                            aria-selected={tab === item.value}
                            onClick={() =>
                                setTab(item.value)
                            }
                            className={`whitespace-nowrap border-b-2 px-4 py-3 text-sm font-medium ${
                                tab === item.value
                                    ? "border-brand-500 text-brand-500"
                                    : "border-transparent text-gray-500"
                            }`}
                        >
                            {item.label}
                        </button>
                    ))}
                </div>

                {tab === "overview" && (
                    <ComponentCard title="Schedule overview">
                        <div className="space-y-6">
                            {editing ? (
                                <>
                                    <NotificationScheduleForm
                                        value={identity}
                                        onChange={setIdentity}
                                        editing
                                        disabled={
                                            scheduleResource.submitting
                                        }
                                    />

                                    <div className="flex justify-end gap-3">
                                        <button
                                            type="button"
                                            className={notificationSecondaryButtonClass}
                                            disabled={
                                                scheduleResource.submitting
                                            }
                                            onClick={() =>
                                                setEditing(false)
                                            }
                                        >
                                            Cancel
                                        </button>

                                        <button
                                            type="button"
                                            className={notificationButtonClass}
                                            disabled={
                                                scheduleResource.submitting
                                            }
                                            onClick={() =>
                                                void saveIdentity()
                                            }
                                        >
                                            Save changes
                                        </button>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <div className="flex justify-end gap-3">
                                        <button
                                            type="button"
                                            className={notificationSecondaryButtonClass}
                                            onClick={() =>
                                                void refreshSchedule()
                                            }
                                            disabled={
                                                scheduleResource.loading
                                            }
                                        >
                                            Refresh
                                        </button>

                                        {!terminal && (
                                            <button
                                                type="button"
                                                className={notificationButtonClass}
                                                onClick={() => {
                                                    setIdentity({
                                                        name: schedule.name,
                                                        code: schedule.code,
                                                        description:
                                                            schedule.description ?? "",
                                                    });

                                                    setEditing(true);
                                                }}
                                            >
                                                Edit information
                                            </button>
                                        )}
                                    </div>

                                    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                                        <NotificationScheduleDetailField
                                            label="Description"
                                            value={schedule.description}
                                        />

                                        <NotificationScheduleDetailField
                                            label="Current version"
                                            value={
                                                schedule.currentVersion
                                                    ?.versionNumber
                                            }
                                        />

                                        <NotificationScheduleDetailField
                                            label="Frequency"
                                            value={formatScheduleEnum(
                                                schedule.currentVersion
                                                    ?.frequency,
                                            )}
                                        />

                                        <NotificationScheduleDetailField
                                            label="Next execution"
                                            value={formatScheduleDate(
                                                schedule.nextExecutionAt,
                                            )}
                                        />

                                        <NotificationScheduleDetailField
                                            label="Last scheduled"
                                            value={formatScheduleDate(
                                                schedule.lastScheduledAt,
                                            )}
                                        />

                                        <NotificationScheduleDetailField
                                            label="Total occurrences"
                                            value={schedule.occurrenceCount}
                                        />

                                        <NotificationScheduleDetailField
                                            label="Activated at"
                                            value={formatScheduleDate(
                                                schedule.activatedAt,
                                            )}
                                        />

                                        <NotificationScheduleDetailField
                                            label="Created at"
                                            value={formatScheduleDate(
                                                schedule.createdAt,
                                            )}
                                        />

                                        <NotificationScheduleDetailField
                                            label="Updated at"
                                            value={formatScheduleDate(
                                                schedule.updatedAt,
                                            )}
                                        />
                                    </div>
                                </>
                            )}
                        </div>
                    </ComponentCard>
                )}

                {tab === "versions" && (
                    <ComponentCard title="Schedule versions">
                        <div className="space-y-5">
                            <NotificationFeedback
                                error={versionResource.error}
                            />

                            <div className="flex flex-wrap justify-between gap-3">
                                <select
                                    aria-label="Version status"
                                    className={notificationInputClass}
                                    value={versionFilters.status ?? ""}
                                    onChange={(event) =>
                                        setVersionFilters((previous) => ({
                                            ...previous,

                                            status:
                                                event.target.value
                                                    ? event.target.value as
                                                        NotificationScheduleVersionStatus
                                                    : undefined,

                                            page: 1,
                                        }))
                                    }
                                >
                                    <option value="">
                                        All version statuses
                                    </option>

                                    {NOTIFICATION_SCHEDULE_VERSION_STATUSES.map(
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

                                {!terminal && (
                                    <Link
                                        to={`/notification-schedules/${scheduleId}/versions/create`}
                                        className={notificationButtonClass}
                                    >
                                        + Create version
                                    </Link>
                                )}
                            </div>

                            <NotificationScheduleVersionsTable
                                scheduleId={scheduleId}
                                versions={
                                    versionResource.data?.versions ?? []
                                }
                                currentVersionId={
                                    schedule.currentVersionId
                                }
                                loading={versionResource.loading}
                            />

                            <NotificationPaginationControls
                                pagination={
                                    versionResource.data?.pagination ??
                                    createNotificationPagination(
                                        versionFilters.limit ?? 20,
                                    )
                                }
                                loading={versionResource.loading}
                                onPageChange={(page) =>
                                    setVersionFilters((previous) => ({
                                        ...previous,
                                        page,
                                    }))
                                }
                                onLimitChange={(limit) =>
                                    setVersionFilters((previous) => ({
                                        ...previous,
                                        page: 1,
                                        limit,
                                    }))
                                }
                            />
                        </div>
                    </ComponentCard>
                )}

                {tab === "preview" && (
                    <ComponentCard title="Recurrence preview">
                        <NotificationSchedulePreview
                            key={
                                schedule.currentVersionId ??
                                scheduleId
                            }
                            scheduleId={scheduleId}
                            versionId={
                                schedule.currentVersionId ??
                                undefined
                            }
                        />
                    </ComponentCard>
                )}

                {tab === "executions" && (
                    <ComponentCard title="Schedule executions">
                        <div className="space-y-5">
                            <NotificationFeedback
                                error={executionResource.error}
                            />

                            <div className="grid gap-3 md:grid-cols-3">
                                <select
                                    aria-label="Execution status"
                                    className={notificationInputClass}
                                    value={
                                        executionFilters.status ?? ""
                                    }
                                    onChange={(event) =>
                                        setExecutionFilters((previous) => ({
                                            ...previous,

                                            status:
                                                event.target.value
                                                    ? event.target.value as
                                                        NotificationScheduleExecutionStatus
                                                    : undefined,

                                            page: 1,
                                        }))
                                    }
                                >
                                    <option value="">
                                        All execution statuses
                                    </option>

                                    {SCHEDULE_EXECUTION_STATUSES.map(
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
                                    aria-label="Catch-up executions"
                                    className={notificationInputClass}
                                    value={
                                        executionFilters.isCatchUp === undefined
                                            ? ""
                                            : String(
                                                executionFilters.isCatchUp,
                                            )
                                    }
                                    onChange={(event) =>
                                        setExecutionFilters((previous) => ({
                                            ...previous,

                                            isCatchUp:
                                                event.target.value === ""
                                                    ? undefined
                                                    : event.target.value === "true",

                                            page: 1,
                                        }))
                                    }
                                >
                                    <option value="">
                                        All executions
                                    </option>

                                    <option value="true">
                                        Catch-up only
                                    </option>

                                    <option value="false">
                                        Regular only
                                    </option>
                                </select>

                                <button
                                    type="button"
                                    disabled={executionResource.loading}
                                    className={notificationSecondaryButtonClass}
                                    onClick={() =>
                                        void loadExecutions(() =>
                                            notificationScheduleService
                                                .getExecutions(
                                                    scheduleId,
                                                    executionFilters,
                                                ),
                                        )
                                    }
                                >
                                    Refresh executions
                                </button>
                            </div>

                            <NotificationScheduleExecutionsTable
                                scheduleId={scheduleId}
                                executions={
                                    executionResource.data?.executions ?? []
                                }
                                loading={executionResource.loading}
                            />

                            <NotificationPaginationControls
                                pagination={
                                    executionResource.data?.pagination ??
                                    createNotificationPagination(
                                        executionFilters.limit ?? 20,
                                    )
                                }
                                loading={executionResource.loading}
                                onPageChange={(page) =>
                                    setExecutionFilters((previous) => ({
                                        ...previous,
                                        page,
                                    }))
                                }
                                onLimitChange={(limit) =>
                                    setExecutionFilters((previous) => ({
                                        ...previous,
                                        page: 1,
                                        limit,
                                    }))
                                }
                            />
                        </div>
                    </ComponentCard>
                )}

                {tab === "history" && (
                    <ComponentCard title="Schedule audit history">
                        <div className="space-y-5">
                            <NotificationFeedback
                                error={historyResource.error}
                            />

                            <div className="flex justify-end">
                                <button
                                    type="button"
                                    className={notificationSecondaryButtonClass}
                                    disabled={historyResource.loading}
                                    onClick={() =>
                                        void loadHistory(() =>
                                            notificationScheduleService
                                                .getHistory(
                                                    scheduleId,
                                                    historyFilters,
                                                ),
                                        )
                                    }
                                >
                                    Refresh history
                                </button>
                            </div>

                            <NotificationScheduleHistoryTable
                                history={
                                    historyResource.data?.history ?? []
                                }
                                loading={historyResource.loading}
                            />

                            <NotificationPaginationControls
                                pagination={
                                    historyResource.data?.pagination ??
                                    createNotificationPagination(
                                        historyFilters.limit ?? 20,
                                    )
                                }
                                loading={historyResource.loading}
                                onPageChange={(page) =>
                                    setHistoryFilters((previous) => ({
                                        ...previous,
                                        page,
                                    }))
                                }
                                onLimitChange={(limit) =>
                                    setHistoryFilters((previous) => ({
                                        ...previous,
                                        page: 1,
                                        limit,
                                    }))
                                }
                            />
                        </div>
                    </ComponentCard>
                )}

                {tab === "statistics" && (
                    <ComponentCard title="Schedule statistics">
                        <NotificationScheduleStatistics
                            statistics={statisticsResource.data}
                            loading={statisticsResource.loading}
                            error={statisticsResource.error}
                            onRefresh={() =>
                                void loadStatistics(() =>
                                    notificationScheduleService
                                        .getStatistics(scheduleId),
                                )
                            }
                        />
                    </ComponentCard>
                )}

                <NotificationFeedback
                    message={scheduleResource.message}
                    error={scheduleResource.error}
                />
            </div>
        </>
    );
}

export default function NotificationScheduleDetailsPage() {
    const { scheduleId } = useParams();

    if (!scheduleId) {
        return (
            <NotificationFeedback
                error="Schedule identifier is required."
            />
        );
    }

    return (
        <ScheduleDetails
            key={scheduleId}
            scheduleId={scheduleId}
        />
    );
}