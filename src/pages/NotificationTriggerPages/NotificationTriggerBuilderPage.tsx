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

import NotificationTriggerVersionForm from
    "../../components/customforms/NotificationTriggerVersionForm";

import NotificationConfigurationJsonEditor from
    "../../components/customComponents/NotificationConfigurationJsonEditor";

import {
    NotificationFeedback,
    NotificationEmptyState,
    NotificationConfirmation,
    notificationButtonClass,
    notificationSecondaryButtonClass,
} from "../../components/customComponents/NotificationSharedComponents";

import {
    TemplateVersionBadge,
    TemplateActiveBadge,
    TemplateDetailField,
} from "../../components/customComponents/NotificationTemplateSharedComponents";

import {
    useNotificationConfigurationResource,
} from "../../hooks/useNotificationConfigurationResource";

import {
    formatConfigurationJson,
} from "../../utils/notificationTriggerUtils";

import {
    formatNotificationDate,
} from "../../utils/notificationUtils";

import type {
    NotificationTrigger,
    NotificationTriggerVersion,
} from "../../types/NotificationTriggerType";

type LifecycleAction =
    | "clone"
    | "publish"
    | "retire"
    | null;

export default function NotificationTriggerBuilderPage() {
    const {
        triggerId,
        versionId,
    } = useParams<{
        triggerId: string;
        versionId: string;
    }>();

    const navigate = useNavigate();

    const creating =
        !versionId || versionId === "create";

    const triggerResource =
        useNotificationConfigurationResource<
            NotificationTrigger
        >();

    const versionResource =
        useNotificationConfigurationResource<
            NotificationTriggerVersion
        >();

    const [action, setAction] =
        useState<LifecycleAction>(null);

    const [showSchema, setShowSchema] =
        useState(false);

    const [formRevision, setFormRevision] =
        useState(0);

    const loadTrigger = triggerResource.load;

    const loadVersion = versionResource.load;

    const resetVersion = versionResource.reset;

    useEffect(() => {
        setAction(null);
        setShowSchema(false);
        setFormRevision(0);

        if (!triggerId) return;

        void loadTrigger(() =>
            notificationTriggerService.getById(
                triggerId,
            ),
        );

        if (!creating && versionId) {
            void loadVersion(() =>
                notificationTriggerVersionService.getById(
                    triggerId,
                    versionId,
                ),
            );
        } else {
            resetVersion();
        }
    }, [
        triggerId,
        versionId,
        creating,
        loadTrigger,
        loadVersion,
        resetVersion,
    ]);

    const trigger =
        triggerResource.data?.id === triggerId
            ? triggerResource.data
            : null;

    const version =
        versionResource.data?.id === versionId &&
        versionResource.data?.triggerId === triggerId
            ? versionResource.data
            : null;

    const readOnly =
        !creating && version?.status !== "DRAFT";

    const busy =
        versionResource.submitting ||
        versionResource.loading ||
        triggerResource.loading;

    const parentPath =
        triggerId
            ? `/notification-triggers/${triggerId}`
            : "/notification-triggers";

    async function refresh() {
        if (!triggerId) return;

        const requests: Promise<unknown>[] = [
            loadTrigger(() =>
                notificationTriggerService.getById(
                    triggerId,
                ),
            ),
        ];

        if (!creating && versionId) {
            requests.push(
                loadVersion(() =>
                    notificationTriggerVersionService.getById(
                        triggerId,
                        versionId,
                    ),
                ),
            );
        }

        await Promise.all(requests);

        setFormRevision(
            (previous) => previous + 1,
        );
    }

    async function executeLifecycleAction() {
        if (!triggerId || !versionId || !action) {
            return false;
        }

        const result =
            await versionResource.mutate(() => {
                switch (action) {
                    case "clone":
                        return notificationTriggerVersionService.clone(
                            triggerId,
                            versionId,
                            {},
                        );

                    case "publish":
                        return notificationTriggerVersionService.publish(
                            triggerId,
                            versionId,
                        );

                    case "retire":
                        return notificationTriggerVersionService.retire(
                            triggerId,
                            versionId,
                        );
                }
            });

        if (!result) return false;

        setAction(null);

        if (action === "clone") {
            navigate(
                `/notification-triggers/${triggerId}/versions/${result.id}`,
            );

            return true;
        }

        await refresh();

        return true;
    }

    return (
        <>
            <PageMeta
                title="Notification Trigger Builder"
                description="Configure automated notification execution"
            />

            <PageBreadcrumb pageTitle="Trigger Version Builder" />

            <div className="space-y-6">
               <NotificationFeedback
    message={versionResource.message}
    error={
        versionResource.error ||
        triggerResource.error
    }
    onDismiss={versionResource.clearMessage}
    onDismissError={() => {
        versionResource.clearMessage();
        triggerResource.clearMessage();
    }}
/>

                <div className="flex flex-wrap justify-between gap-3">
                    <Link
                        to={parentPath}
                        className="text-sm font-medium text-brand-500"
                    >
                        Back to trigger
                    </Link>

                    <button
                        type="button"
                        disabled={busy}
                        className={notificationSecondaryButtonClass}
                        onClick={() => {
                            if (
                                window.confirm(
                                    "Refresh configuration? Unsaved form changes may be lost.",
                                )
                            ) {
                                void refresh();
                            }
                        }}
                    >
                        Refresh
                    </button>
                </div>

                {triggerResource.loading && !trigger ? (
                    <p className="py-10 text-center text-sm text-gray-500">
                        Loading trigger...
                    </p>
                ) : !trigger ? (
                    <NotificationEmptyState
                        title="Trigger unavailable"
                    />
                ) : (
                    <>
                        <ComponentCard title="Version overview">
                            <div className="space-y-5">
                                <div className="flex flex-wrap justify-between gap-3">
                                    <div>
                                        <h2 className="text-xl font-semibold dark:text-white">
                                            {trigger.name}

                                            {creating
                                                ? " — New draft"
                                                : version
                                                    ? ` — Version ${version.versionNumber}`
                                                    : ""}
                                        </h2>

                                        <p className="mt-1 font-mono text-xs text-gray-500">
                                            {trigger.code}
                                        </p>
                                    </div>

                                    <div className="flex gap-2">
                                        <TemplateActiveBadge
                                            isActive={trigger.isActive}
                                        />

                                        {version && (
                                            <TemplateVersionBadge
                                                status={version.status}
                                            />
                                        )}
                                    </div>
                                </div>

                                <div className="grid gap-5 md:grid-cols-3">
                                    <TemplateDetailField
                                        label="Associated event"
                                        value={
                                            trigger.eventDefinition?.code ??
                                            trigger.eventDefinitionId
                                        }
                                    />

                                    {version && (
                                        <>
                                            <TemplateDetailField
                                                label="Created"
                                                value={formatNotificationDate(
                                                    version.createdAt,
                                                )}
                                            />

                                            <TemplateDetailField
                                                label="Published"
                                                value={formatNotificationDate(
                                                    version.publishedAt,
                                                )}
                                            />
                                        </>
                                    )}
                                </div>

                                {version && (
                                    <div className="flex flex-wrap gap-3">
                                        <button
                                            type="button"
                                            disabled={busy}
                                            className={notificationSecondaryButtonClass}
                                            onClick={() => {
                                                versionResource.clearMessage();
                                                setAction("clone");
                                            }}
                                        >
                                            Clone version
                                        </button>

                                        {version.status === "DRAFT" && (
                                            <button
                                                type="button"
                                                disabled={
                                                    busy ||
                                                    !trigger.eventDefinition?.isActive
                                                }
                                                className={notificationButtonClass}
                                                onClick={() => {
                                                    versionResource.clearMessage();
                                                    setAction("publish");
                                                }}
                                            >
                                                Publish saved version
                                            </button>
                                        )}

                                        {version.status === "PUBLISHED" && (
                                            <button
                                                type="button"
                                                disabled={busy}
                                                className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-500"
                                                onClick={() => {
                                                    versionResource.clearMessage();
                                                    setAction("retire");
                                                }}
                                            >
                                                Retire version
                                            </button>
                                        )}
                                    </div>
                                )}

                                {version?.status === "DRAFT" && (
                                    <p className="text-xs text-amber-600 dark:text-amber-400">
                                        Save all configuration changes before
                                        publishing. Publication uses the saved
                                        backend version, not unsaved form values.
                                    </p>
                                )}

                                {readOnly && version && (
                                    <p className="text-sm text-gray-500">
                                        This version is immutable. Clone it
                                        to create an editable draft.
                                    </p>
                                )}

                                <button
                                    type="button"
                                    className={notificationSecondaryButtonClass}
                                    onClick={() =>
                                        setShowSchema(
                                            (previous) => !previous,
                                        )
                                    }
                                >
                                    {showSchema
                                        ? "Hide event payload schema"
                                        : "View event payload schema"}
                                </button>

                                {showSchema &&
                                    trigger.eventDefinition && (
                                    <NotificationConfigurationJsonEditor
                                        label="Registered event schema"
                                        value={formatConfigurationJson(
                                            trigger.eventDefinition.payloadSchema,
                                        )}
                                        rows={12}
                                    />
                                )}
                            </div>
                        </ComponentCard>

                        <ComponentCard title="Trigger configuration">
                            {!creating &&
                            versionResource.loading &&
                            !version ? (
                                <p className="py-10 text-center text-sm text-gray-500">
                                    Loading version...
                                </p>
                            ) : !creating && !version ? (
                                <NotificationEmptyState
                                    title="Version unavailable"
                                />
                            ) : (
                                <NotificationTriggerVersionForm
                                    key={`${trigger.id}-${version?.id ?? "new"}-${formRevision}`}
                                    initialData={
                                        creating
                                            ? undefined
                                            : version ?? undefined
                                    }
                                    submitting={
                                        versionResource.submitting
                                    }
                                    readOnly={readOnly}
                                    onCancel={() =>
                                        navigate(parentPath)
                                    }
                                    onSubmit={async (payload) => {
                                        if (
                                            !triggerId ||
                                            readOnly
                                        ) {
                                            return false;
                                        }

                                        const result =
                                            await versionResource.mutate(() =>
                                                creating
                                                    ? notificationTriggerVersionService.create(
                                                        triggerId,
                                                        payload,
                                                    )
                                                    : notificationTriggerVersionService.update(
                                                        triggerId,
                                                        versionId!,
                                                        payload,
                                                    ),
                                            );

                                        if (!result) return false;

                                        if (creating) {
                                            navigate(
                                                `/notification-triggers/${triggerId}/versions/${result.id}`,
                                            );
                                        } else {
                                            await refresh();
                                        }

                                        return true;
                                    }}
                                />
                            )}
                        </ComponentCard>
                    </>
                )}
            </div>

            {version && action && (
                <NotificationConfirmation
                    title={
                        action === "clone"
                            ? "Clone trigger version"
                            : action === "publish"
                                ? "Publish trigger version"
                                : "Retire trigger version"
                    }
                    description={
                        action === "clone"
                            ? "Create a new draft from the saved version configuration?"
                            : action === "publish"
                                ? "Publish the saved version? The backend will validate its configuration and retire the previous published version where applicable. Unsaved form changes will not be included."
                                : "Retire this published version? The parent trigger may be deactivated by the backend."
                    }
                    confirmLabel={
                        action === "clone"
                            ? "Create clone"
                            : action === "publish"
                                ? "Publish version"
                                : "Retire version"
                    }
                    onConfirm={executeLifecycleAction}
                    onClose={() => setAction(null)}
                />
            )}
        </>
    );
}