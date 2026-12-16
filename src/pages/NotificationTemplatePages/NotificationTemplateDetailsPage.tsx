import { useEffect, useState } from "react";

import {
    Link,
    useNavigate,
    useParams,
} from "react-router-dom";

import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";

import NotificationTemplateVersionForm from
    "../../components/customforms/NotificationTemplateVersionForm";

import NotificationTemplateVersionsTable from
    "../../components/tables/BasicTables/NotificationTemplateVersionsTable";

import NotificationTemplateHistoryTable from
    "../../components/tables/BasicTables/NotificationTemplateHistoryTable";

import {
    NotificationFeedback,
    NotificationEmptyState,
    NotificationConfirmation,
    NotificationPriorityBadge,
    notificationButtonClass,
    notificationSecondaryButtonClass,
} from "../../components/customComponents/NotificationSharedComponents";

import {
    TemplateActiveBadge,
    TemplateDetailField,
    TemplatePaginationControls,
} from "../../components/customComponents/NotificationTemplateSharedComponents";

import {
    formatNotificationDate,
    formatNotificationEnum,
} from "../../utils/notificationUtils";

import {
    useNotificationTemplate,
} from "../../hooks/useNotificationTemplate";

type DetailTab = "versions" | "history";

export default function NotificationTemplateDetailsPage() {
    const { templateId } = useParams<{
        templateId: string;
    }>();

    const navigate = useNavigate();

    const {
        selectedTemplate,
        versions,
        history,
        detailLoading,
        versionsLoading,
        versionsError,
        submitting,
        message,
        error,
        fetchTemplate,
        fetchVersions,
        fetchHistory,
        createVersion,
        activateTemplate,
        deactivateTemplate,
        clearMessage,
    } = useNotificationTemplate();

    const [tab, setTab] =
        useState<DetailTab>("versions");

    const [showVersionForm, setShowVersionForm] =
        useState(false);

    const [action, setAction] =
        useState<"activate" | "deactivate" | null>(null);

    const [historyFilters, setHistoryFilters] =
        useState({
            page: 1,
            limit: 20,
        });

    useEffect(() => {
        setTab("versions");
        setShowVersionForm(false);
        setAction(null);

        setHistoryFilters({
            page: 1,
            limit: 20,
        });

        if (templateId) {
            void Promise.all([
                fetchTemplate(templateId),
                fetchVersions(templateId),
            ]);
        }
    }, [
        templateId,
        fetchTemplate,
        fetchVersions,
    ]);

    useEffect(() => {
        if (templateId && tab === "history") {
            void fetchHistory(
                templateId,
                historyFilters,
            );
        }
    }, [
        templateId,
        tab,
        historyFilters,
        fetchHistory,
    ]);

    const template =
        selectedTemplate?.id === templateId
            ? selectedTemplate
            : null;

    const templateVersions = versions.filter(
        (version) => version.templateId === templateId,
    );

    const hasPublishedVersion =
        templateVersions.some(
            (version) => version.status === "PUBLISHED",
        );

    async function refresh() {
        if (!templateId) return;

        const requests: Promise<unknown>[] = [
            fetchTemplate(templateId),
            fetchVersions(templateId),
        ];

        if (tab === "history") {
            requests.push(
                fetchHistory(
                    templateId,
                    historyFilters,
                ),
            );
        }

        await Promise.all(requests);
    }

    return (
        <>
            <PageMeta
                title="Notification Template Details"
                description="Manage template versions and lifecycle"
            />

            <PageBreadcrumb pageTitle="Notification Template Details" />

            <div className="space-y-6">
                <NotificationFeedback
                    message={message}
                    error={error}
                />

                <div className="flex items-center justify-between gap-3">
                    <Link
                        to="/notification-templates"
                        className="text-sm font-medium text-brand-500"
                    >
                        Back to templates
                    </Link>

                    <button
                        type="button"
                        disabled={
                            detailLoading ||
                            versionsLoading ||
                            submitting
                        }
                        className={notificationSecondaryButtonClass}
                        onClick={() => void refresh()}
                    >
                        Refresh
                    </button>
                </div>

                {detailLoading && !template ? (
                    <ComponentCard title="Template">
                        <p className="py-10 text-center text-sm text-gray-500">
                            Loading template...
                        </p>
                    </ComponentCard>
                ) : !template ? (
                    <ComponentCard title="Template">
                        <NotificationEmptyState
                            title="Template unavailable"
                        />
                    </ComponentCard>
                ) : (
                    <>
                        <ComponentCard title="Template overview">
                            <div className="space-y-5">
                                <div className="flex flex-wrap items-start justify-between gap-3">
                                    <div>
                                        <h2 className="text-xl font-semibold text-gray-800 dark:text-white">
                                            {template.name}
                                        </h2>

                                        <p className="mt-1 font-mono text-xs text-gray-500">
                                            {template.code}
                                        </p>
                                    </div>

                                    <div className="flex gap-2">
                                        <TemplateActiveBadge
                                            isActive={template.isActive}
                                        />

                                        <NotificationPriorityBadge
                                            priority={template.defaultPriority}
                                        />
                                    </div>
                                </div>

                                <p className="whitespace-pre-wrap text-sm text-gray-600 dark:text-gray-300">
                                    {template.description ||
                                        "No description provided."}
                                </p>

                                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                                    <TemplateDetailField
                                        label="Notification type"
                                        value={formatNotificationEnum(
                                            template.type,
                                        )}
                                    />

                                    <TemplateDetailField
                                        label="Template origin"
                                        value={
                                            template.isSystem
                                                ? "System"
                                                : "Custom"
                                        }
                                    />

                                    <TemplateDetailField
                                        label="Created"
                                        value={formatNotificationDate(
                                            template.createdAt,
                                        )}
                                    />

                                    <TemplateDetailField
                                        label="Updated"
                                        value={formatNotificationDate(
                                            template.updatedAt,
                                        )}
                                    />

                                    <TemplateDetailField
                                        label="Activated at"
                                        value={formatNotificationDate(
                                            template.activatedAt,
                                        )}
                                    />

                                    <TemplateDetailField
                                        label="Deactivated at"
                                        value={formatNotificationDate(
                                            template.deactivatedAt,
                                        )}
                                    />
                                </div>

                                <div className="flex flex-wrap gap-3 border-t border-gray-100 pt-5 dark:border-gray-800">
                                    <Link
                                        to={`/notification-templates/${template.id}/edit`}
                                        className={notificationSecondaryButtonClass}
                                    >
                                        Edit template
                                    </Link>

                                    {template.isActive ? (
                                        <button
                                            type="button"
                                            disabled={submitting}
                                            className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 dark:border-red-500/30"
                                            onClick={() => {
                                                clearMessage();
                                                setAction("deactivate");
                                            }}
                                        >
                                            Deactivate template
                                        </button>
                                    ) : (
                                        <button
                                            type="button"
                                            disabled={
                                                submitting ||
                                                versionsLoading ||
                                                !hasPublishedVersion
                                            }
                                            className={notificationButtonClass}
                                            onClick={() => {
                                                clearMessage();
                                                setAction("activate");
                                            }}
                                        >
                                            Activate template
                                        </button>
                                    )}
                                </div>

                                {!template.isActive &&
                                    !versionsLoading &&
                                    !hasPublishedVersion && (
                                    <p className="text-xs text-amber-600 dark:text-amber-400">
                                        Publish a template version before activating this template.
                                    </p>
                                )}
                            </div>
                        </ComponentCard>

                        <div className="flex gap-2 border-b border-gray-200 dark:border-gray-800">
                            {([
                                ["versions", "Versions"],
                                ["history", "Audit history"],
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
                            <ComponentCard title="Template versions">
                                <div className="space-y-5">
                                    <NotificationFeedback
                                        error={versionsError}
                                    />

                                    <div className="flex justify-end">
                                        <button
                                            type="button"
                                            disabled={submitting}
                                            className={notificationButtonClass}
                                            onClick={() => {
                                                clearMessage();

                                                setShowVersionForm(
                                                    (previous) => !previous,
                                                );
                                            }}
                                        >
                                            {showVersionForm
                                                ? "Close form"
                                                : "+ Create version"}
                                        </button>
                                    </div>

                                    {showVersionForm && (
                                        <div className="rounded-xl border border-gray-200 p-5 dark:border-gray-800">
                                            <NotificationTemplateVersionForm
                                                submitting={submitting}
                                                onSubmit={async (payload) => {
                                                    const version =
                                                        await createVersion(
                                                            template.id,
                                                            payload,
                                                        );

                                                    if (!version) {
                                                        return false;
                                                    }

                                                    setShowVersionForm(false);

                                                    navigate(
                                                        `/notification-templates/${template.id}/versions/${version.id}`,
                                                    );

                                                    return true;
                                                }}
                                                onCancel={() =>
                                                    setShowVersionForm(false)
                                                }
                                            />
                                        </div>
                                    )}

                                    <NotificationTemplateVersionsTable
                                        templateId={template.id}
                                        versions={templateVersions}
                                        loading={versionsLoading}
                                    />
                                </div>
                            </ComponentCard>
                        )}

                        {tab === "history" && (
                            <ComponentCard title="Template audit history">
                                <div className="space-y-4">
                                    <NotificationFeedback
                                        error={history.error}
                                    />

                                    <NotificationTemplateHistoryTable
                                        history={history.data.filter(
                                            (record) =>
                                                record.templateId === template.id,
                                        )}
                                        loading={history.loading}
                                    />

                                    <TemplatePaginationControls
                                        pagination={history.pagination}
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
                    </>
                )}
            </div>

            {template && action && (
                <NotificationConfirmation
                    title={
                        action === "activate"
                            ? "Activate template"
                            : "Deactivate template"
                    }
                    description={
                        action === "activate"
                            ? "Make the published template available for notification processing?"
                            : "Deactivate this template? It will no longer be available for new notification processing that requires an active template."
                    }
                    confirmLabel={
                        action === "activate"
                            ? "Activate"
                            : "Deactivate"
                    }
                    onConfirm={async () => {
                        const success =
                            action === "activate"
                                ? await activateTemplate(template.id)
                                : await deactivateTemplate(template.id);

                        if (success) {
                            setAction(null);
                            await refresh();
                        }

                        return success;
                    }}
                    onClose={() => setAction(null)}
                />
            )}
        </>
    );
}