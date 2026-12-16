import {
    useEffect,
    useState,
} from "react";

import {
    Link,
    useNavigate,
    useParams,
} from "react-router-dom";

import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";

import notificationScheduleService from
    "../../api/NotificationScheduleApi";

import NotificationScheduleVersionForm from
    "../../components/customforms/NotificationScheduleVersionForm";

import NotificationSchedulePreview from
    "../../components/customComponents/NotificationSchedulePreview";

import {
    useNotificationConfigurationResource,
} from "../../hooks/useNotificationConfigurationResource";

import {
    NotificationFeedback,
    NotificationConfirmation,
    notificationButtonClass,
    notificationSecondaryButtonClass,
} from "../../components/customComponents/NotificationSharedComponents";

import {
    formatScheduleDate,
    formatScheduleEnum,
} from "../../utils/notificationScheduleUtils";

import type {
    NotificationSchedule,
    NotificationScheduleVersion,
    NotificationScheduleVersionConfiguration,
} from "../../types/NotificationScheduleType";

interface Props {
    scheduleId: string;
    versionId?: string;
}

function ScheduleBuilder({
    scheduleId,
    versionId,
}: Props) {
    const navigate = useNavigate();

    const scheduleResource =
        useNotificationConfigurationResource<NotificationSchedule>();

    const versionResource =
        useNotificationConfigurationResource<NotificationScheduleVersion>();

    const loadSchedule = scheduleResource.load;

    const loadVersion = versionResource.load;

    const [formRevision, setFormRevision] =
        useState(0);

    const [confirmation, setConfirmation] =
        useState<"publish" | "clone" | null>(null);

    const [showPreview, setShowPreview] =
        useState(false);

    const [editing, setEditing] =
        useState(!versionId);

    const schedule = scheduleResource.data;

    const version = versionResource.data;

    const detailsPath =
        `/notification-schedules/${scheduleId}`;

    useEffect(() => {
        void loadSchedule(() =>
            notificationScheduleService.getById(
                scheduleId,
            ),
        );
    }, [
        scheduleId,
        loadSchedule,
    ]);

    useEffect(() => {
        if (!versionId) return;

        void loadVersion(() =>
            notificationScheduleService.getVersion(
                scheduleId,
                versionId,
            ),
        );
    }, [
        scheduleId,
        versionId,
        loadVersion,
    ]);

    const terminal = schedule
        ? [
            "COMPLETED",
            "CANCELLED",
            "FAILED",
            "ARCHIVED",
        ].includes(schedule.status)
        : true;

    const canEdit =
        !terminal &&
        (
            !versionId ||
            version?.status === "DRAFT"
        );

    async function refreshVersion() {
        if (!versionId) return;

        await Promise.all([
            loadVersion(() =>
                notificationScheduleService.getVersion(
                    scheduleId,
                    versionId,
                ),
            ),

            loadSchedule(() =>
                notificationScheduleService.getById(
                    scheduleId,
                ),
            ),
        ]);

        setFormRevision((previous) => previous + 1);
    }

    async function saveVersion(
        payload: NotificationScheduleVersionConfiguration,
    ): Promise<boolean> {
        if (!canEdit) return false;

        const result = await versionResource.mutate(() =>
            versionId
                ? notificationScheduleService.updateVersion(
                    scheduleId,
                    versionId,
                    payload,
                )
                : notificationScheduleService.createVersion(
                    scheduleId,
                    payload,
                ),
        );

        if (result == null) {
            return false;
        }

        if (!versionId) {
            navigate(detailsPath);

            return true;
        }

        setEditing(false);

        await refreshVersion();

        return true;
    }

    async function confirmOperation(): Promise<boolean> {
        if (
            !versionId ||
            !confirmation ||
            terminal ||
            editing
        ) {
            return false;
        }

        if (
            confirmation === "publish" &&
            version?.status !== "DRAFT"
        ) {
            return false;
        }

        const result = await versionResource.mutate(() =>
            confirmation === "publish"
                ? notificationScheduleService.publishVersion(
                    scheduleId,
                    versionId,
                )
                : notificationScheduleService.cloneVersion(
                    scheduleId,
                    versionId,
                    {},
                ),
        );

        if (result == null) {
            return false;
        }

        setConfirmation(null);

        if (confirmation === "clone") {
            navigate(detailsPath);

            return true;
        }

        await refreshVersion();

        return true;
    }

    if (
        !schedule ||
        (versionId && !version)
    ) {
        return (
            <div className="space-y-4">
                <NotificationFeedback
                    error={
                        scheduleResource.error ||
                        versionResource.error
                    }
                />

                <p className="text-sm text-gray-500">
                    {scheduleResource.loading ||
                    versionResource.loading
                        ? "Loading schedule configuration..."
                        : "Schedule configuration is unavailable."}
                </p>

                <Link
                    to={detailsPath}
                    className="text-brand-500"
                >
                    Back to schedule
                </Link>
            </div>
        );
    }

    const title = version
        ? `Schedule Version ${version.versionNumber}`
        : "Create Schedule Version";

    return (
        <>
            <PageMeta
                title={title}
                description="Configure notification schedule version"
            />

            <PageBreadcrumb pageTitle={title} />

            <div className="space-y-6">
                <Link
                    to={detailsPath}
                    className="text-sm font-medium text-brand-500"
                >
                    Back to schedule
                </Link>

                <NotificationFeedback
                    message={versionResource.message}
                    error={
                        versionResource.error ||
                        scheduleResource.error
                    }
                />

                <ComponentCard title="Version information">
                    <div className="space-y-4">
                        <h2 className="text-lg font-semibold dark:text-white">
                            {schedule.name}
                        </h2>

                        {version && (
                            <div className="grid gap-4 text-sm dark:text-gray-300 md:grid-cols-3">
                                <div>
                                    <p className="text-xs text-gray-500">
                                        Version
                                    </p>

                                    {version.versionNumber}
                                </div>

                                <div>
                                    <p className="text-xs text-gray-500">
                                        Status
                                    </p>

                                    {formatScheduleEnum(
                                        version.status,
                                    )}
                                </div>

                                <div>
                                    <p className="text-xs text-gray-500">
                                        Published at
                                    </p>

                                    {formatScheduleDate(
                                        version.publishedAt,
                                    )}
                                </div>
                            </div>
                        )}

                        {version && (
                            <div className="flex flex-wrap gap-3">
                                {canEdit && !editing && (
                                    <button
                                        type="button"
                                        className={notificationButtonClass}
                                        onClick={() =>
                                            setEditing(true)
                                        }
                                    >
                                        Edit draft
                                    </button>
                                )}

                                {!terminal && !editing && (
                                    <button
                                        type="button"
                                        disabled={
                                            versionResource.submitting
                                        }
                                        className={notificationSecondaryButtonClass}
                                        onClick={() =>
                                            setConfirmation("clone")
                                        }
                                    >
                                        Clone version
                                    </button>
                                )}

                                {canEdit && !editing && (
                                    <button
                                        type="button"
                                        disabled={
                                            versionResource.submitting
                                        }
                                        className={notificationButtonClass}
                                        onClick={() =>
                                            setConfirmation("publish")
                                        }
                                    >
                                        Publish version
                                    </button>
                                )}

                                {!editing && (
                                    <button
                                        type="button"
                                        className={notificationSecondaryButtonClass}
                                        onClick={() =>
                                            setShowPreview(
                                                (previous) => !previous,
                                            )
                                        }
                                    >
                                        {showPreview
                                            ? "Hide preview"
                                            : "Preview recurrence"}
                                    </button>
                                )}
                            </div>
                        )}

                        {editing && version && (
                            <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-700">
                                Save or discard your changes before
                                publishing or cloning this version.
                            </p>
                        )}
                    </div>
                </ComponentCard>

                <ComponentCard title="Version configuration">
                    <NotificationScheduleVersionForm
                        key={`${versionId ?? "new"}:${formRevision}:${editing}`}
                        initialData={version ?? undefined}
                        readOnly={!canEdit || !editing}
                        submitting={versionResource.submitting}
                        onSubmit={saveVersion}
                        onCancel={() => {
                            if (version && editing) {
                                setEditing(false);

                                setFormRevision(
                                    (previous) => previous + 1,
                                );

                                return;
                            }

                            navigate(detailsPath);
                        }}
                    />
                </ComponentCard>

                {version &&
                    showPreview &&
                    !editing && (
                        <ComponentCard title="Saved version recurrence preview">
                            <NotificationSchedulePreview
                                key={`${version.id}:${formRevision}`}
                                scheduleId={scheduleId}
                                versionId={version.id}
                            />
                        </ComponentCard>
                    )}

                <NotificationFeedback
                    message={versionResource.message}
                    error={versionResource.error}
                />

                {confirmation && (
                    <NotificationConfirmation
                        title={
                            confirmation === "publish"
                                ? "Publish schedule version"
                                : "Clone schedule version"
                        }
                        description={
                            confirmation === "publish"
                                ? "Publish the saved configuration. The backend will validate publication eligibility and manage version transitions."
                                : "Create a new draft from this saved version without modifying the original configuration."
                        }
                        confirmLabel={
                            confirmation === "publish"
                                ? "Publish version"
                                : "Clone version"
                        }
                        onConfirm={confirmOperation}
                        onClose={() =>
                            setConfirmation(null)
                        }
                    />
                )}
            </div>
        </>
    );
}

export default function NotificationScheduleBuilderPage() {
    const {
        scheduleId,
        versionId,
    } = useParams();

    if (!scheduleId) {
        return (
            <NotificationFeedback
                error="Schedule identifier is required."
            />
        );
    }

    return (
        <ScheduleBuilder
            key={`${scheduleId}:${versionId ?? "new"}`}
            scheduleId={scheduleId}
            versionId={versionId}
        />
    );
}