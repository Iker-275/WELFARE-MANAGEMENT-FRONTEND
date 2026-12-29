import { useEffect, useState } from "react";

import {
    Link,
    useNavigate,
    useParams,
} from "react-router-dom";

import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";

import notificationTriggerService from
    "../../api/NotificationTriggerApi";

import notificationTriggerVersionService from
    "../../api/NotificationTriggerVersionApi";

import NotificationTriggerForm from
    "../../components/customforms/NotificationTriggerForm";

import NotificationTriggerVersionsTable from
    "../../components/tables/BasicTables/NotificationTriggerVersionsTable";

import NotificationTriggerHistoryTable from
    "../../components/tables/BasicTables/NotificationTriggerHistoryTable";

import NotificationConfigurationJsonEditor from
    "../../components/customComponents/NotificationConfigurationJsonEditor";

import {
    NotificationFeedback,
    NotificationConfirmation,
    NotificationEmptyState,
    NotificationPaginationControls,
    notificationInputClass,
    notificationButtonClass,
    notificationSecondaryButtonClass,
} from "../../components/customComponents/NotificationSharedComponents";

import {
    TemplateActiveBadge,
    TemplateDetailField,
} from "../../components/customComponents/NotificationTemplateSharedComponents";

import {
    useNotificationConfigurationResource,
} from "../../hooks/useNotificationConfigurationResource";

import {
    configurationPagination,
    emptyConfigurationPagination,
    formatConfigurationJson,
} from "../../utils/notificationTriggerUtils";

import {
    formatNotificationDate,
} from "../../utils/notificationUtils";

import type {
    ConfigurationList,
    NotificationTrigger,
    NotificationTriggerVersion,
    NotificationTriggerHistory,
    TriggerVersionFilters,
    TriggerVersionStatus,
} from "../../types/NotificationTriggerType";

type DetailTab =
    | "versions"
    | "history"
    | "schema";

export default function NotificationTriggerDetailsPage() {
    const { triggerId } = useParams<{
        triggerId: string;
    }>();

    const navigate = useNavigate();

    const detail =
        useNotificationConfigurationResource<NotificationTrigger>();

    const versions =
        useNotificationConfigurationResource<
            ConfigurationList<NotificationTriggerVersion>
        >();

    const history =
        useNotificationConfigurationResource<
            ConfigurationList<NotificationTriggerHistory>
        >();

    const [tab, setTab] =
        useState<DetailTab>("versions");

    const [editing, setEditing] =
        useState(false);

    const [action, setAction] =
        useState<"activate" | "deactivate" | null>(null);

    const [versionFilters, setVersionFilters] =
        useState<TriggerVersionFilters>({
            page: 1,
            limit: 20,
        });

    const [historyFilters, setHistoryFilters] =
        useState({
            page: 1,
            limit: 20,
        });

    const loadDetail = detail.load;
    const loadVersions = versions.load;
    const loadHistory = history.load;

    useEffect(() => {
        setTab("versions");
        setEditing(false);
        setAction(null);

        setVersionFilters({
            page: 1,
            limit: 20,
        });

        setHistoryFilters({
            page: 1,
            limit: 20,
        });

        if (triggerId) {
            void loadDetail(() =>
                notificationTriggerService.getById(
                    triggerId,
                ),
            );
        }
    }, [triggerId, loadDetail]);

    useEffect(() => {
        if (triggerId && tab === "versions") {
            void loadVersions(() =>
                notificationTriggerVersionService.getAll(
                    triggerId,
                    versionFilters,
                ),
            );
        }
    }, [
        triggerId,
        tab,
        versionFilters,
        loadVersions,
    ]);

    useEffect(() => {
        if (triggerId && tab === "history") {
            void loadHistory(() =>
                notificationTriggerService.getHistory(
                    triggerId,
                    historyFilters,
                ),
            );
        }
    }, [
        triggerId,
        tab,
        historyFilters,
        loadHistory,
    ]);

    const trigger =
        detail.data?.id === triggerId
            ? detail.data
            : null;

    const publishedVersion =
        trigger?.versions?.find(
            (version) =>
                version.status === "PUBLISHED",
        );

    const canActivate =
        Boolean(
            trigger &&
            !trigger.isActive &&
            trigger.eventDefinition?.isActive &&
            publishedVersion,
        );

    async function refresh() {
        if (!triggerId) return;

        await loadDetail(() =>
            notificationTriggerService.getById(triggerId),
        );

        if (tab === "versions") {
            await loadVersions(() =>
                notificationTriggerVersionService.getAll(
                    triggerId,
                    versionFilters,
                ),
            );
        }

        if (tab === "history") {
            await loadHistory(() =>
                notificationTriggerService.getHistory(
                    triggerId,
                    historyFilters,
                ),
            );
        }
    }

    return (
        <>
            <PageMeta
                title="Notification Trigger Details"
                description="Manage notification trigger configuration"
            />

            <PageBreadcrumb pageTitle="Trigger Details" />

            <div className="space-y-6">
                <NotificationFeedback
    message={detail.message}
    error={detail.error}
    onDismiss={detail.clearMessage}
    onDismissError={detail.clearMessage}
/>

                <div className="flex justify-between gap-3">
                    <Link
                        to="/notification-triggers"
                        className="text-sm font-medium text-brand-500"
                    >
                        Back to triggers
                    </Link>
<Link
    to={`/notification-triggers/${triggerId}/executions`}
    className={notificationSecondaryButtonClass}
>
    View executions
</Link>
                    <button
                        type="button"
                        disabled={
                            detail.loading ||
                            detail.submitting
                        }
                        className={notificationSecondaryButtonClass}
                        onClick={() => void refresh()}
                    >
                        Refresh
                    </button>
                </div>

                {detail.loading && !trigger ? (
                    <p className="py-10 text-center text-sm text-gray-500">
                        Loading trigger...
                    </p>
                ) : !trigger ? (
                    <NotificationEmptyState
                        title="Trigger unavailable"
                    />
                ) : (
                    <>
                        <ComponentCard title="Trigger overview">
                            <div className="space-y-5">
                                <div className="flex flex-wrap justify-between gap-3">
                                    <div>
                                        <h2 className="text-xl font-semibold dark:text-white">
                                            {trigger.name}
                                        </h2>

                                        <p className="mt-1 font-mono text-xs text-gray-500">
                                            {trigger.code}
                                        </p>
                                    </div>

                                    <TemplateActiveBadge
                                        isActive={trigger.isActive}
                                    />
                                </div>

                                <p className="text-sm text-gray-600 dark:text-gray-300">
                                    {trigger.description ??
                                        "No description provided."}
                                </p>

                                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                                    <TemplateDetailField
                                        label="Associated event"
                                        value={
                                            trigger.eventDefinition?.code ??
                                            trigger.eventDefinitionId
                                        }
                                    />

                                    <TemplateDetailField
                                        label="Published version"
                                        value={
                                            publishedVersion
                                                ? `V${publishedVersion.versionNumber}`
                                                : "Not published"
                                        }
                                    />

                                    <TemplateDetailField
                                        label="Origin"
                                        value={
                                            trigger.isSystem
                                                ? "System"
                                                : "Custom"
                                        }
                                    />

                                    <TemplateDetailField
                                        label="Created"
                                        value={formatNotificationDate(
                                            trigger.createdAt,
                                        )}
                                    />

                                    <TemplateDetailField
                                        label="Activated"
                                        value={formatNotificationDate(
                                            trigger.activatedAt,
                                        )}
                                    />

                                    <TemplateDetailField
                                        label="Deactivated"
                                        value={formatNotificationDate(
                                            trigger.deactivatedAt,
                                        )}
                                    />
                                </div>

                                <div className="flex flex-wrap gap-3">
                                    <button
                                        type="button"
                                        disabled={detail.submitting}
                                        className={notificationSecondaryButtonClass}
                                        onClick={() =>
                                            setEditing(
                                                (previous) => !previous,
                                            )
                                        }
                                    >
                                        Edit trigger
                                    </button>

                                    <button
                                        type="button"
                                        disabled={
                                            detail.submitting ||
                                            (
                                                !trigger.isActive &&
                                                !canActivate
                                            )
                                        }
                                        className={notificationButtonClass}
                                        onClick={() =>
                                            setAction(
                                                trigger.isActive
                                                    ? "deactivate"
                                                    : "activate",
                                            )
                                        }
                                    >
                                        {trigger.isActive
                                            ? "Deactivate trigger"
                                            : "Activate trigger"}
                                    </button>
                                </div>

                                {!trigger.isActive && !canActivate && (
                                    <p className="text-xs text-amber-600 dark:text-amber-400">
                                        Activation requires an active event
                                        definition and a published trigger
                                        version.
                                    </p>
                                )}
                            </div>
                        </ComponentCard>

                        {editing && (
                            <ComponentCard title="Edit trigger">
                                <NotificationTriggerForm
                                    key={trigger.id}
                                    initialData={trigger}
                                    submitting={detail.submitting}
                                    onCancel={() => setEditing(false)}
                                    onSubmit={async (payload) => {
                                        if ("code" in payload) {
                                            return false;
                                        }

                                        const result =
                                            await detail.mutate(() =>
                                                notificationTriggerService.update(
                                                    trigger.id,
                                                    payload,
                                                ),
                                            );

                                        if (!result) return false;

                                        setEditing(false);

                                        await refresh();

                                        return true;
                                    }}
                                />
                            </ComponentCard>
                        )}

                        <div className="flex flex-wrap gap-2 border-b border-gray-200 dark:border-gray-800">
                            {([
                                ["versions", "Versions"],
                                ["history", "Audit history"],
                                ["schema", "Event payload schema"],
                            ] as const).map(([value, label]) => (
                                <button
                                    key={value}
                                    type="button"
                                    onClick={() => setTab(value)}
                                    className={`border-b-2 px-4 py-3 text-sm font-medium ${
                                        tab === value
                                            ? "border-brand-500 text-brand-500"
                                            : "border-transparent text-gray-500"
                                    }`}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>

                        {tab === "versions" && (
                            <ComponentCard title="Trigger versions">
                                <div className="space-y-5">
                                    <NotificationFeedback
                                        error={versions.error}
                                    />

                                    <div className="flex flex-wrap justify-between gap-3">
                                        <div className="w-full sm:w-56">
                                            <select
                                                aria-label="Version status"
                                                className={notificationInputClass}
                                                value={
                                                    versionFilters.status ?? ""
                                                }
                                                onChange={(event) =>
                                                    setVersionFilters(
                                                        (previous) => ({
                                                            ...previous,

                                                            status:
                                                                event.target.value
                                                                    ? event.target.value as TriggerVersionStatus
                                                                    : undefined,

                                                            page: 1,
                                                        }),
                                                    )
                                                }
                                            >
                                                <option value="">
                                                    All versions
                                                </option>
                                                <option value="DRAFT">
                                                    Draft
                                                </option>
                                                <option value="PUBLISHED">
                                                    Published
                                                </option>
                                                <option value="RETIRED">
                                                    Retired
                                                </option>
                                            </select>
                                        </div>

                                        <button
                                            type="button"
                                            className={notificationButtonClass}
                                            onClick={() =>
                                                navigate(
                                                    `/notification-triggers/${trigger.id}/versions/create`,
                                                )
                                            }
                                        >
                                            + Create version
                                        </button>
                                    </div>

                                    <NotificationTriggerVersionsTable
                                        triggerId={trigger.id}
                                        versions={
                                            versions.data?.items.filter(
                                                (version) =>
                                                    version.triggerId === trigger.id,
                                            ) ?? []
                                        }
                                        loading={versions.loading}
                                    />

                                    <NotificationPaginationControls
                                        pagination={
                                            versions.data
                                                ? configurationPagination(
                                                    versions.data.pagination,
                                                )
                                                : emptyConfigurationPagination()
                                        }
                                        loading={versions.loading}
                                        onPageChange={(page) =>
                                            setVersionFilters(
                                                (previous) => ({
                                                    ...previous,
                                                    page,
                                                }),
                                            )
                                        }
                                        onLimitChange={(limit) =>
                                            setVersionFilters(
                                                (previous) => ({
                                                    ...previous,
                                                    page: 1,
                                                    limit,
                                                }),
                                            )
                                        }
                                    />
                                </div>
                            </ComponentCard>
                        )}

                        {tab === "history" && (
                            <ComponentCard title="Trigger audit history">
                                <div className="space-y-5">
                                    <NotificationFeedback
                                        error={history.error}
                                    />

                                    <NotificationTriggerHistoryTable
                                        history={
                                            history.data?.items.filter(
                                                (item) =>
                                                    item.triggerId === trigger.id,
                                            ) ?? []
                                        }
                                        loading={history.loading}
                                    />

                                    <NotificationPaginationControls
                                        pagination={
                                            history.data
                                                ? configurationPagination(
                                                    history.data.pagination,
                                                )
                                                : emptyConfigurationPagination()
                                        }
                                        loading={history.loading}
                                        onPageChange={(page) =>
                                            setHistoryFilters(
                                                (previous) => ({
                                                    ...previous,
                                                    page,
                                                }),
                                            )
                                        }
                                        onLimitChange={(limit) =>
                                            setHistoryFilters(
                                                (previous) => ({
                                                    ...previous,
                                                    page: 1,
                                                    limit,
                                                }),
                                            )
                                        }
                                    />
                                </div>
                            </ComponentCard>
                        )}

                        {tab === "schema" && (
                            <ComponentCard title="Associated event schema">
                                {trigger.eventDefinition ? (
                                    <NotificationConfigurationJsonEditor
                                        label={
                                            trigger.eventDefinition.code
                                        }
                                        value={formatConfigurationJson(
                                            trigger.eventDefinition.payloadSchema,
                                        )}
                                        rows={16}
                                    />
                                ) : (
                                    <NotificationEmptyState
                                        title="Event schema unavailable"
                                    />
                                )}
                            </ComponentCard>
                        )}
                    </>
                )}
            </div>

            {trigger && action && (
                <NotificationConfirmation
                    title={
                        action === "activate"
                            ? "Activate trigger"
                            : "Deactivate trigger"
                    }
                    description={
                        action === "activate"
                            ? "Enable this trigger for matching business events?"
                            : "Disable this trigger for future matching business events? Existing executions are governed by the backend lifecycle."
                    }
                    confirmLabel={
                        action === "activate"
                            ? "Activate"
                            : "Deactivate"
                    }
                    onClose={() => setAction(null)}
                    onConfirm={async () => {
                        const result =
                            await detail.mutate(() =>
                                action === "activate"
                                    ? notificationTriggerService.activate(
                                        trigger.id,
                                    )
                                    : notificationTriggerService.deactivate(
                                        trigger.id,
                                    ),
                            );

                        if (!result) return false;

                        setAction(null);

                        await refresh();

                        return true;
                    }}
                />
            )}
        </>
    );
}