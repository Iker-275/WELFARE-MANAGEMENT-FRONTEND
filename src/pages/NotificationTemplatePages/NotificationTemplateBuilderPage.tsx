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

import NotificationTemplateChannelsPanel from
    "../../components/customComponents/NotificationTemplateChannelsPanel";

import NotificationTemplateVariablesPanel from
    "../../components/customComponents/NotificationTemplateVariablesPanel";

import NotificationTemplatePreviewPanel from
    "../../components/customComponents/NotificationTemplatePreviewPanel";

import NotificationTemplateReadiness from
    "../../components/customComponents/NotificationTemplateReadiness";

import {
    NotificationFeedback,
    NotificationEmptyState,
    NotificationConfirmation,
    NotificationField,
    notificationInputClass,
    notificationButtonClass,
    notificationSecondaryButtonClass,
} from "../../components/customComponents/NotificationSharedComponents";

import {
    TemplateVersionBadge,
    TemplateDetailField,
    TemplateActiveBadge,
} from "../../components/customComponents/NotificationTemplateSharedComponents";

import {
    useNotificationTemplate,
} from "../../hooks/useNotificationTemplate";

import {
    useNotificationTemplateBuilder,
} from "../../hooks/useNotificationTemplateBuilder";

import {
    formatNotificationDate,
} from "../../utils/notificationUtils";

type BuilderTab =
    | "content"
    | "channels"
    | "variables"
    | "preview";

type LifecycleAction =
    | "publish"
    | "retire"
    | null;

export default function NotificationTemplateBuilderPage() {
    const { templateId, versionId } = useParams<{
        templateId: string;
        versionId: string;
    }>();

    const navigate = useNavigate();

    const {
        selectedTemplate,
        fetchTemplate,
        fetchVersions,
        detailLoading,
        error: templateError,
    } = useNotificationTemplate();

    const {
        version,
        loading,
        submitting,
        previewLoading,
        canEdit,
        message,
        error,
        fetchVersion,
        updateVersion,
        cloneVersion,
        publishVersion,
        retireVersion,
        clearMessage,
        clearPreview,
        resetBuilder,
    } = useNotificationTemplateBuilder();

    const [tab, setTab] =
        useState<BuilderTab>("content");

    const [editingContent, setEditingContent] =
        useState(false);

    const [action, setAction] =
        useState<LifecycleAction>(null);

    const [showClone, setShowClone] =
        useState(false);

    const [cloneNotes, setCloneNotes] =
        useState("");

    useEffect(() => {
        setTab("content");
        setEditingContent(false);
        setAction(null);
        setShowClone(false);
        setCloneNotes("");

        if (templateId && versionId) {
            void Promise.all([
                fetchTemplate(templateId),
                fetchVersion(templateId, versionId),
            ]);
        }

        return () => {
            resetBuilder();
        };
    }, [
        templateId,
        versionId,
        fetchTemplate,
        fetchVersion,
        resetBuilder,
    ]);

    const template =
        selectedTemplate?.id === templateId
            ? selectedTemplate
            : null;

    const selectedVersion =
        version?.id === versionId &&
        version?.templateId === templateId
            ? version
            : null;

    async function refresh() {
        if (!templateId || !versionId) return;

        await Promise.all([
            fetchTemplate(templateId),
            fetchVersion(templateId, versionId),
        ]);
    }

    async function handleLifecycleAction() {
        if (!action || !templateId) return false;

        const success =
            action === "publish"
                ? await publishVersion()
                : await retireVersion();

        if (success) {
            setAction(null);
            setEditingContent(false);

            await Promise.all([
                fetchTemplate(templateId),
                fetchVersions(templateId),
            ]);
        }

        return success;
    }

    const busy =
        submitting ||
        loading ||
        previewLoading;

    return (
        <>
            <PageMeta
                title="Notification Template Builder"
                description="Configure notification template versions"
            />

            <PageBreadcrumb pageTitle="Notification Template Builder" />

            <div className="space-y-6">
                <NotificationFeedback
                    message={message}
                    error={error || templateError}
                />

                <div className="flex flex-wrap items-center justify-between gap-3">
                    <Link
                        to={
                            templateId
                                ? `/notification-templates/${templateId}`
                                : "/notification-templates"
                        }
                        className="text-sm font-medium text-brand-500"
                    >
                        Back to template
                    </Link>

                    <button
                        type="button"
                        disabled={busy || detailLoading}
                        className={notificationSecondaryButtonClass}
                        onClick={() => void refresh()}
                    >
                        Refresh
                    </button>
                </div>

                {loading && !selectedVersion ? (
                    <ComponentCard title="Template version">
                        <p className="py-10 text-center text-sm text-gray-500">
                            Loading template version...
                        </p>
                    </ComponentCard>
                ) : !selectedVersion ? (
                    <ComponentCard title="Template version">
                        <NotificationEmptyState
                            title="Template version unavailable"
                        />
                    </ComponentCard>
                ) : (
                    <>
                        <ComponentCard title="Version overview">
                            <div className="space-y-5">
                                <div className="flex flex-wrap items-start justify-between gap-4">
                                    <div>
                                        <h2 className="text-xl font-semibold text-gray-800 dark:text-white">
                                            {template?.name ??
                                                "Notification template"}

                                            {" — Version "}

                                            {selectedVersion.versionNumber}
                                        </h2>

                                        {template && (
                                            <p className="mt-1 font-mono text-xs text-gray-500">
                                                {template.code}
                                            </p>
                                        )}
                                    </div>

                                    <div className="flex gap-2">
                                        <TemplateVersionBadge
                                            status={selectedVersion.status}
                                        />

                                        {template && (
                                            <TemplateActiveBadge
                                                isActive={template.isActive}
                                            />
                                        )}
                                    </div>
                                </div>

                                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                                    <TemplateDetailField
                                        label="Configured channels"
                                        value={selectedVersion.channels.length}
                                    />

                                    <TemplateDetailField
                                        label="Configured variables"
                                        value={selectedVersion.variables.length}
                                    />

                                    <TemplateDetailField
                                        label="Created"
                                        value={formatNotificationDate(
                                            selectedVersion.createdAt,
                                        )}
                                    />

                                    <TemplateDetailField
                                        label="Published"
                                        value={formatNotificationDate(
                                            selectedVersion.publishedAt,
                                        )}
                                    />

                                    {selectedVersion.retiredAt && (
                                        <TemplateDetailField
                                            label="Retired"
                                            value={formatNotificationDate(
                                                selectedVersion.retiredAt,
                                            )}
                                        />
                                    )}
                                </div>

                                <div className="flex flex-wrap gap-3 border-t border-gray-100 pt-5 dark:border-gray-800">
                                    <button
                                        type="button"
                                        disabled={busy}
                                        className={notificationSecondaryButtonClass}
                                        onClick={() => {
                                            clearMessage();
                                            setCloneNotes("");
                                            setShowClone(true);
                                        }}
                                    >
                                        Clone version
                                    </button>

                                    {canEdit && (
                                        <button
                                            type="button"
                                            disabled={busy}
                                            className={notificationButtonClass}
                                            onClick={() => {
                                                clearMessage();
                                                setAction("publish");
                                            }}
                                        >
                                            Publish version
                                        </button>
                                    )}

                                    {selectedVersion.status === "PUBLISHED" && (
                                        <button
                                            type="button"
                                            disabled={
                                                busy ||
                                                detailLoading ||
                                                !template ||
                                                template.isActive
                                            }
                                            className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 disabled:opacity-40 dark:border-red-500/30"
                                            onClick={() => {
                                                clearMessage();
                                                setAction("retire");
                                            }}
                                        >
                                            Retire version
                                        </button>
                                    )}
                                </div>

                                {selectedVersion.status === "PUBLISHED" &&
                                    template?.isActive && (
                                    <p className="text-xs text-gray-500">
                                        Deactivate the template before explicitly retiring its published version.
                                    </p>
                                )}

                                {!canEdit && (
                                    <p className="rounded-lg bg-gray-50 p-3 text-sm text-gray-500 dark:bg-white/[0.03]">
                                        This version is read only.
                                        Clone it to create a new editable draft.
                                    </p>
                                )}
                            </div>
                        </ComponentCard>

                        {canEdit && (
                            <NotificationTemplateReadiness
                                version={selectedVersion}
                            />
                        )}

                        <div className="flex flex-wrap gap-2 border-b border-gray-200 dark:border-gray-800">
                            {([
                                ["content", "Default content"],
                                ["channels", "Channels"],
                                ["variables", "Variables"],
                                ["preview", "Preview"],
                            ] as const).map(([value, label]) => (
                                <button
                                    key={value}
                                    type="button"
                                    disabled={submitting}
                                    onClick={() => {
                                        if (value !== tab) {
                                            clearPreview();
                                        }

                                        setTab(value);
                                    }}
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

                        {tab === "content" && (
                            <ComponentCard title="Default notification content">
                                <div className="space-y-5">
                                    {canEdit && !editingContent && (
                                        <div className="flex justify-end">
                                            <button
                                                type="button"
                                                disabled={busy}
                                                className={notificationSecondaryButtonClass}
                                                onClick={() => {
                                                    clearMessage();
                                                    setEditingContent(true);
                                                }}
                                            >
                                                Edit content
                                            </button>
                                        </div>
                                    )}

                                    {canEdit && editingContent ? (
                                        <NotificationTemplateVersionForm
                                            key={selectedVersion.id}
                                            initialData={selectedVersion}
                                            submitting={submitting}
                                            onSubmit={async (payload) => {
                                                const success =
                                                    await updateVersion(payload);

                                                if (success) {
                                                    setEditingContent(false);
                                                }

                                                return success;
                                            }}
                                            onCancel={() =>
                                                setEditingContent(false)
                                            }
                                        />
                                    ) : (
                                        <>
                                            <div>
                                                <p className="mb-2 text-xs text-gray-500">
                                                    Default title
                                                </p>

                                                <div className="rounded-lg bg-gray-50 p-4 font-medium text-gray-800 dark:bg-white/[0.03] dark:text-white">
                                                    {selectedVersion.title}
                                                </div>
                                            </div>

                                            <div>
                                                <p className="mb-2 text-xs text-gray-500">
                                                    Default message
                                                </p>

                                                <div className="whitespace-pre-wrap break-words rounded-lg bg-gray-50 p-5 text-sm leading-7 text-gray-700 dark:bg-white/[0.03] dark:text-gray-300">
                                                    {selectedVersion.message}
                                                </div>
                                            </div>

                                            <div>
                                                <p className="mb-2 text-xs text-gray-500">
                                                    Change notes
                                                </p>

                                                <p className="whitespace-pre-wrap text-sm dark:text-gray-300">
                                                    {selectedVersion.changeNotes ||
                                                        "No change notes."}
                                                </p>
                                            </div>
                                        </>
                                    )}
                                </div>
                            </ComponentCard>
                        )}

                        {tab === "channels" && (
                            <ComponentCard title="Channel configuration">
                                <NotificationTemplateChannelsPanel
                                    key={selectedVersion.id}
                                    version={selectedVersion}
                                />
                            </ComponentCard>
                        )}

                        {tab === "variables" && (
                            <ComponentCard title="Variable configuration">
                                <NotificationTemplateVariablesPanel
                                    key={selectedVersion.id}
                                    version={selectedVersion}
                                />
                            </ComponentCard>
                        )}

                        {tab === "preview" && (
                            <ComponentCard title="Template rendering preview">
                                <NotificationTemplatePreviewPanel
                                    key={`${selectedVersion.id}-${selectedVersion.updatedAt}`}
                                    version={selectedVersion}
                                />
                            </ComponentCard>
                        )}
                    </>
                )}
            </div>

            {selectedVersion && action && (
                <NotificationConfirmation
                    title={
                        action === "publish"
                            ? "Publish template version"
                            : "Retire template version"
                    }
                    description={
                        action === "publish"
                            ? "Publish this draft version? Published content becomes immutable. Any previously published version will be retired according to the backend lifecycle."
                            : "Retire this published version? It will no longer be the published version of this template."
                    }
                    confirmLabel={
                        action === "publish"
                            ? "Publish version"
                            : "Retire version"
                    }
                    onConfirm={handleLifecycleAction}
                    onClose={() => setAction(null)}
                />
            )}

            {selectedVersion && showClone && (
                <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/50 p-4">
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="clone-template-title"
                        className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl dark:bg-gray-900"
                    >
                        <h3
                            id="clone-template-title"
                            className="text-lg font-semibold text-gray-800 dark:text-white"
                        >
                            Clone template version
                        </h3>

                        <p className="mt-2 text-sm text-gray-500">
                            Create a new draft from version{" "}
                            {selectedVersion.versionNumber}.
                        </p>

                        <form
                            className="mt-5 space-y-4"
                            onSubmit={async (event) => {
                                event.preventDefault();

                                if (submitting || !templateId) {
                                    return;
                                }

                                const cloned = await cloneVersion({
                                    changeNotes:
                                        cloneNotes.trim() || null,
                                });

                                if (cloned) {
                                    setShowClone(false);

                                    navigate(
                                        `/notification-templates/${templateId}/versions/${cloned.id}`,
                                    );
                                }
                            }}
                        >
                            <NotificationFeedback error={error} />

                            <NotificationField label="Change notes">
                                <textarea
                                    rows={4}
                                    maxLength={2000}
                                    disabled={submitting}
                                    className={notificationInputClass}
                                    value={cloneNotes}
                                    onChange={(event) =>
                                        setCloneNotes(
                                            event.target.value,
                                        )
                                    }
                                />
                            </NotificationField>

                            <div className="flex justify-end gap-3">
                                <button
                                    type="button"
                                    disabled={submitting}
                                    className={notificationSecondaryButtonClass}
                                    onClick={() => setShowClone(false)}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className={notificationButtonClass}
                                >
                                    {submitting
                                        ? "Cloning..."
                                        : "Create draft clone"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
}