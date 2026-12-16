import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";

import notificationTriggerService from
    "../../api/NotificationTriggerApi";

import NotificationTriggerForm from
    "../../components/customforms/NotificationTriggerForm";

import NotificationEventDefinitionDropdown from
    "../../components/customDropdowns/NotificationEventDefinitionDropdown";

import {
    NotificationFeedback,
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
} from "../../utils/notificationTriggerUtils";

import type {
    ConfigurationList,
    NotificationTrigger,
    NotificationTriggerFilters,
} from "../../types/NotificationTriggerType";

export default function NotificationTriggersPage() {
    const navigate = useNavigate();

    const {
        data,
        loading,
        submitting,
        message,
        error,
        load,
        mutate,
        clearMessage,
    } = useNotificationConfigurationResource<
        ConfigurationList<NotificationTrigger>
    >();

    const [filters, setFilters] =
        useState<NotificationTriggerFilters>({
            page: 1,
            limit: 20,
        });

    const [creating, setCreating] =
        useState(false);

    useEffect(() => {
        const timer = window.setTimeout(() => {
            void load(() =>
                notificationTriggerService.getAll({
                    ...filters,

                    search:
                        filters.search?.trim() || undefined,
                }),
            );
        }, 300);

        return () => window.clearTimeout(timer);
    }, [filters, load]);

    return (
        <>
            <PageMeta
                title="Notification Triggers"
                description="Manage automated notification triggers"
            />

            <PageBreadcrumb pageTitle="Notification Triggers" />

            <div className="space-y-6">
                <NotificationFeedback
                    message={message}
                    error={error}
                />

                <div className="flex justify-end gap-3">
                    <button
                        type="button"
                        disabled={loading || submitting}
                        className={notificationSecondaryButtonClass}
                        onClick={() =>
                            void load(() =>
                                notificationTriggerService.getAll({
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

                    <button
                        type="button"
                        disabled={submitting}
                        className={notificationButtonClass}
                        onClick={() => {
                            clearMessage();

                            setCreating(
                                (previous) => !previous,
                            );
                        }}
                    >
                        {creating
                            ? "Close form"
                            : "+ Create trigger"}
                    </button>
                </div>

                {creating && (
                    <ComponentCard title="Create notification trigger">
                        <NotificationTriggerForm
                            submitting={submitting}
                            onCancel={() => setCreating(false)}
                            onSubmit={async (payload) => {
                                if (!("code" in payload)) {
                                    return false;
                                }

                                const result =
                                    await mutate(() =>
                                        notificationTriggerService.create(
                                            payload,
                                        ),
                                    );

                                if (!result) return false;

                                navigate(
                                    `/notification-triggers/${result.id}`,
                                );

                                return true;
                            }}
                        />
                    </ComponentCard>
                )}

                <ComponentCard title="Notification triggers">
                    <div className="space-y-5">
                        <div className="grid gap-3 md:grid-cols-4">
                            <input
                                aria-label="Search triggers"
                                placeholder="Search triggers..."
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

                            <NotificationEventDefinitionDropdown
                                value={filters.eventDefinitionId ?? ""}
                                activeOnly={false}
                                includeAllOption
                                onChange={(value) =>
                                    setFilters((previous) => ({
                                        ...previous,

                                        eventDefinitionId:
                                            value || undefined,

                                        page: 1,
                                    }))
                                }
                            />

                            <select
                                aria-label="Trigger status"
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
                                aria-label="Trigger origin"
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

                        {loading ? (
                            <p className="py-10 text-center text-sm text-gray-500">
                                Loading triggers...
                            </p>
                        ) : !data?.items.length ? (
                            <NotificationEmptyState
                                title="No triggers found"
                            />
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-gray-50 text-xs text-gray-500 dark:bg-gray-800">
                                        <tr>
                                            {[
                                                "Trigger",
                                                "Event",
                                                "Published version",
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
                                        {data.items.map((trigger) => {
                                            const published =
                                                trigger.versions?.find(
                                                    (version) =>
                                                        version.status ===
                                                        "PUBLISHED",
                                                );

                                            return (
                                                <tr key={trigger.id}>
                                                    <td className="p-3">
                                                        <p className="font-medium">
                                                            {trigger.name}
                                                        </p>

                                                        <p className="mt-1 font-mono text-xs text-gray-500">
                                                            {trigger.code}
                                                        </p>
                                                    </td>

                                                    <td className="p-3">
                                                        {trigger.eventDefinition?.code ??
                                                            trigger.eventDefinitionId}
                                                    </td>

                                                    <td className="p-3">
                                                        {published
                                                            ? `V${published.versionNumber}`
                                                            : "Not published"}
                                                    </td>

                                                    <td className="p-3">
                                                        {trigger.isSystem
                                                            ? "System"
                                                            : "Custom"}
                                                    </td>

                                                    <td className="p-3">
                                                        <TemplateActiveBadge
                                                            isActive={trigger.isActive}
                                                        />
                                                    </td>

                                                    <td className="p-3">
                                                        <Link
                                                            to={`/notification-triggers/${trigger.id}`}
                                                            className="font-medium text-brand-500"
                                                        >
                                                            Manage
                                                        </Link>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        <NotificationPaginationControls
                            pagination={
                                data
                                    ? configurationPagination(
                                        data.pagination,
                                    )
                                    : emptyConfigurationPagination(
                                        filters.limit,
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