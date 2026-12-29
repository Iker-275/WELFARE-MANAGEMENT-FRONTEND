import { useEffect, useState } from "react";

import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";

import notificationEventDefinitionService from
    "../../api/NotificationEventDefinitionApi";

import NotificationEventDefinitionForm from
    "../../components/customforms/NotificationEventDefinitionForm";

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
    NotificationEventDefinition,
    EventDefinitionFilters,
} from "../../types/NotificationTriggerType";

export default function NotificationEventDefinitionsPage() {
    const list =
        useNotificationConfigurationResource<
            ConfigurationList<NotificationEventDefinition>
        >();

    const detail =
        useNotificationConfigurationResource<
            NotificationEventDefinition
        >();

    const [filters, setFilters] =
        useState<EventDefinitionFilters>({
            page: 1,
            limit: 20,
        });

    const [selectedId, setSelectedId] =
        useState<string | null>(null);

    const [editor, setEditor] =
        useState<"create" | "edit" | null>(null);

    const [action, setAction] =
        useState<NotificationEventDefinition | null>(null);

    const loadList = list.load;
    const loadDetail = detail.load;

    useEffect(() => {
        const timer = window.setTimeout(() => {
            void loadList(() =>
                notificationEventDefinitionService.getAll({
                    ...filters,

                    search:
                        filters.search?.trim() || undefined,

                    module:
                        filters.module?.trim() || undefined,
                }),
            );
        }, 300);

        return () => window.clearTimeout(timer);
    }, [filters, loadList]);

    useEffect(() => {
        if (selectedId) {
            void loadDetail(() =>
                notificationEventDefinitionService.getById(
                    selectedId,
                ),
            );
        }
    }, [selectedId, loadDetail]);

    const selected =
        detail.data?.id === selectedId
            ? detail.data
            : null;

    async function refresh() {
        await loadList(() =>
            notificationEventDefinitionService.getAll({
                ...filters,
                search: filters.search?.trim() || undefined,
                module: filters.module?.trim() || undefined,
            }),
        );

        if (selectedId) {
            await loadDetail(() =>
                notificationEventDefinitionService.getById(
                    selectedId,
                ),
            );
        }
    }

    return (
        <>
            <PageMeta
                title="Notification Event Definitions"
                description="Manage business event definitions"
            />

            <PageBreadcrumb pageTitle="Event Definitions" />

            <div className="space-y-6">
                <NotificationFeedback
                    message={detail.message || list.message}
                    error={detail.error || list.error}
                    onDismiss={() => {
                        detail.clearMessage();
                        list.clearMessage();
                    }}
                    onDismissError={() => {
                        detail.clearMessage();
                        list.clearMessage();
                    }}
                />

                <div className="flex justify-end gap-3">
                    <button
                        type="button"
                        disabled={list.loading || detail.submitting}
                        className={notificationSecondaryButtonClass}
                        onClick={() => void refresh()}
                    >
                        Refresh
                    </button>

                    <button
                        type="button"
                        disabled={detail.submitting}
                        className={notificationButtonClass}
                        onClick={() => {
                            detail.clearMessage();
                            setEditor("create");
                        }}
                    >
                        + Create event definition
                    </button>
                </div>

                {editor && (
                    <ComponentCard
                        title={
                            editor === "create"
                                ? "Create event definition"
                                : "Update event definition"
                        }
                    >
                        <NotificationEventDefinitionForm
                            key={
                                editor === "create"
                                    ? "new"
                                    : selected?.id
                            }
                            initialData={
                                editor === "edit"
                                    ? selected ?? undefined
                                    : undefined
                            }
                            submitting={detail.submitting}
                            onCancel={() => setEditor(null)}
                            onSubmit={async (payload) => {
                                const result =
                                    await detail.mutate(() => {
                                        if ("code" in payload) {
                                            return notificationEventDefinitionService.create(
                                                payload,
                                            );
                                        }

                                        if (!selected) {
                                            throw new Error(
                                                "Select an event definition.",
                                            );
                                        }

                                        return notificationEventDefinitionService.update(
                                            selected.id,
                                            payload,
                                        );
                                    });

                                if (!result) return false;

                                setEditor(null);
                                setSelectedId(result.id);

                                await refresh();

                                return true;
                            }}
                        />
                    </ComponentCard>
                )}

                <ComponentCard title="Event definitions">
                    <div className="space-y-5">
                        <div className="grid gap-3 md:grid-cols-4">
                            <input
                                aria-label="Search events"
                                placeholder="Search events..."
                                className={notificationInputClass}
                                value={filters.search ?? ""}
                                onChange={(event) =>
                                    setFilters((previous) => ({
                                        ...previous,
                                        search: event.target.value,
                                        page: 1,
                                    }))
                                }
                            />

                            <input
                                aria-label="Event module"
                                placeholder="Module"
                                className={notificationInputClass}
                                value={filters.module ?? ""}
                                onChange={(event) =>
                                    setFilters((previous) => ({
                                        ...previous,
                                        module: event.target.value,
                                        page: 1,
                                    }))
                                }
                            />

                            <select
                                aria-label="Event status"
                                className={notificationInputClass}
                                value={
                                    filters.isActive === undefined
                                        ? ""
                                        : String(filters.isActive)
                                }
                                onChange={(event) =>
                                    setFilters((previous) => ({
                                        ...previous,

                                        isActive:
                                            event.target.value === ""
                                                ? undefined
                                                : event.target.value === "true",

                                        page: 1,
                                    }))
                                }
                            >
                                <option value="">All statuses</option>
                                <option value="true">Active</option>
                                <option value="false">Inactive</option>
                            </select>

                            <select
                                aria-label="Event origin"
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
                                <option value="">All origins</option>
                                <option value="true">System</option>
                                <option value="false">Custom</option>
                            </select>
                        </div>

                        {list.loading ? (
                            <p className="py-10 text-center text-sm text-gray-500">
                                Loading event definitions...
                            </p>
                        ) : !list.data?.items.length ? (
                            <NotificationEmptyState
                                title="No event definitions found"
                            />
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-gray-50 text-xs text-gray-500 dark:bg-gray-800">
                                        <tr>
                                            {[
                                                "Event",
                                                "Module",
                                                "Schema",
                                                "Origin",
                                                "Status",
                                                "Actions",
                                            ].map((heading) => (
                                                <th
                                                    key={heading}
                                                    className="p-3"
                                                >
                                                    {heading}
                                                </th>
                                            ))}
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-gray-100 dark:divide-gray-800 dark:text-gray-300">
                                        {list.data.items.map((item) => (
                                            <tr key={item.id}>
                                                <td className="p-3">
                                                    <p className="font-medium">
                                                        {item.name}
                                                    </p>

                                                    <p className="mt-1 font-mono text-xs text-gray-500">
                                                        {item.code}
                                                    </p>
                                                </td>

                                                <td className="p-3">
                                                    {item.module}
                                                </td>

                                                <td className="p-3">
                                                    V{item.schemaVersion}
                                                </td>

                                                <td className="p-3">
                                                    {item.isSystem
                                                        ? "System"
                                                        : "Custom"}
                                                </td>

                                                <td className="p-3">
                                                    <TemplateActiveBadge
                                                        isActive={item.isActive}
                                                    />
                                                </td>

                                                <td className="p-3">
                                                    <button
                                                        type="button"
                                                        disabled={detail.submitting}
                                                        className="font-medium text-brand-500"
                                                        onClick={() => {
                                                            setEditor(null);
                                                            setSelectedId(item.id);
                                                        }}
                                                    >
                                                        View
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        <NotificationPaginationControls
                            pagination={
                                list.data
                                    ? configurationPagination(
                                        list.data.pagination,
                                    )
                                    : emptyConfigurationPagination(
                                        filters.limit,
                                    )
                            }
                            loading={list.loading}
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

                {detail.loading && selectedId && (
                    <p className="text-sm text-gray-500">
                        Loading event details...
                    </p>
                )}

                {selected && (
                    <ComponentCard title={selected.name}>
                        <div className="space-y-5">
                            <div className="flex flex-wrap justify-between gap-3">
                                <div>
                                    <p className="font-mono text-sm text-brand-500">
                                        {selected.code}
                                    </p>

                                    <p className="mt-2 text-sm text-gray-500">
                                        {selected.description ||
                                            "No description."}
                                    </p>
                                </div>

                                <TemplateActiveBadge
                                    isActive={selected.isActive}
                                />
                            </div>

                            <NotificationConfigurationJsonEditor
                                label="Registered payload schema"
                                value={formatConfigurationJson(
                                    selected.payloadSchema,
                                )}
                                rows={12}
                            />

                            <p className="text-xs text-gray-500">
                                Updated:{" "}
                                {formatNotificationDate(
                                    selected.updatedAt,
                                )}
                            </p>

                            <div className="flex flex-wrap gap-3">
                                <button
                                    type="button"
                                    disabled={detail.submitting}
                                    className={notificationSecondaryButtonClass}
                                    onClick={() => {
                                        detail.clearMessage();
                                        setEditor("edit");
                                    }}
                                >
                                    Edit event
                                </button>

                                <button
                                    type="button"
                                    disabled={detail.submitting}
                                    className={notificationButtonClass}
                                    onClick={() => setAction(selected)}
                                >
                                    {selected.isActive
                                        ? "Deactivate"
                                        : "Activate"}
                                </button>

                                <button
                                    type="button"
                                    disabled={detail.submitting}
                                    className={notificationSecondaryButtonClass}
                                    onClick={() => {
                                        setSelectedId(null);
                                        setEditor(null);
                                    }}
                                >
                                    Close details
                                </button>
                            </div>
                        </div>
                    </ComponentCard>
                )}
            </div>

            {action && (
                <NotificationConfirmation
                    title={
                        action.isActive
                            ? "Deactivate event definition"
                            : "Activate event definition"
                    }
                    description={
                        action.isActive
                            ? "Deactivate this event definition? Event-driven notification processing that depends on this definition may be affected."
                            : "Activate this event definition?"
                    }
                    confirmLabel={
                        action.isActive
                            ? "Deactivate"
                            : "Activate"
                    }
                    onClose={() => setAction(null)}
                    onConfirm={async () => {
                        const result =
                            await detail.mutate(() =>
                                action.isActive
                                    ? notificationEventDefinitionService.deactivate(
                                        action.id,
                                    )
                                    : notificationEventDefinitionService.activate(
                                        action.id,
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