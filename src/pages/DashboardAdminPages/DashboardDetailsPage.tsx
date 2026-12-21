import {
    useCallback,
    useEffect,
    useState,
} from "react";

import {
    Link,
    useParams,
} from "react-router-dom";

import PageMeta
    from "../../components/common/PageMeta";

import dashboardAdminService
    from "../../api/DashboardAdminApi";

import DashboardWidgetBuilder
    from "../../components/dashboard/admin/DashboardWidgetBuilder";

import DashboardVersionEditor
    from "../../components/dashboard/admin/DashboardVersionEditor";

import DashboardAssignmentsPanel
    from "../../components/dashboard/admin/DashboardAssignmentsPanel";

import useDashboardPermissions
    from "../../hooks/useDashboardPermissions";

import useDashboardUnsavedChanges
    from "../../hooks/useDashboardUnsavedChanges";

import type {
    AdminDashboard,
    AdminDashboardVersion,
    DashboardDefinition,
    DashboardVersionPayload,
    DashboardWidgetPayload,
} from "../../types/DashboardAdminType";

import {
    toWidgetPayload,
    validateDashboardWidgets,
    DASHBOARD_INPUT_CLASS as inputClass,
    DASHBOARD_BUTTON_CLASS as buttonClass,
    DASHBOARD_PRIMARY_CLASS as primaryClass,
    DASHBOARD_PANEL_CLASS as panelClass,
} from "../../utils/dashboardAdminUtils";

import {
    getDashboardError,
} from "../../utils/dashboardRuntimeUtils";

type WorkspaceTab =
    | "OVERVIEW"
    | "VERSIONS"
    | "WIDGETS"
    | "ASSIGNMENTS";

type LifecycleAction =
    | "activate"
    | "deactivate"
    | "archive";

const WORKSPACE_TABS = [
    ["OVERVIEW", "Overview"],
    ["VERSIONS", "Versions"],
    ["WIDGETS", "Widget builder"],
    ["ASSIGNMENTS", "Assignments"],
] as const;

function getPreferredVersionId(
    versions: AdminDashboardVersion[],
): string | null {
    return (
        versions.find(
            (item) => item.status === "DRAFT",
        )?.id ??

        versions.find(
            (item) => item.status === "PUBLISHED",
        )?.id ??

        versions[0]?.id ??

        null
    );
}

export default function DashboardDetailsPage() {
    const { dashboardId = "" } = useParams();

    const permissions =
        useDashboardPermissions();

    // ==================================================
    // DASHBOARD STATE
    // ==================================================

    const [dashboard, setDashboard] =
        useState<AdminDashboard | null>(null);

    const [versions, setVersions] =
        useState<AdminDashboardVersion[]>([]);

    const [definitions, setDefinitions] =
        useState<DashboardDefinition[]>([]);

    const [selectedVersionId, setSelectedVersionId] =
        useState<string | null>(null);

    const [version, setVersion] =
        useState<AdminDashboardVersion | null>(null);

    const [widgets, setWidgets] =
        useState<DashboardWidgetPayload[]>([]);

    const [tab, setTab] =
        useState<WorkspaceTab>("OVERVIEW");

    // ==================================================
    // LOADING AND MUTATION STATE
    // ==================================================

    const [loading, setLoading] =
        useState(true);

    const [loadingVersion, setLoadingVersion] =
        useState(false);

    const [saving, setSaving] =
        useState(false);

    const [dirty, setDirty] =
        useState(false);

    const [versionDirty, setVersionDirty] =
        useState(false);

    const [error, setError] =
        useState<string | null>(null);

    const [success, setSuccess] =
        useState<string | null>(null);

    // ==================================================
    // DASHBOARD METADATA FORM
    // ==================================================

    const [name, setName] =
        useState("");

    const [description, setDescription] =
        useState("");

    // ==================================================
    // PERMISSION AND LIFECYCLE RESTRICTIONS
    // ==================================================

    const archived =
        dashboard?.status === "ARCHIVED";

    const readOnly =
        archived ||
        version?.status !== "DRAFT";

    const metadataReadOnly =
        archived ||
        !permissions.canUpdate;

    const versionReadOnly =
        readOnly ||
        !permissions.canManageVersions;

    const widgetReadOnly =
        readOnly ||
        !permissions.canManageWidgets ||
        !permissions.canViewDefinitions;

    const assignmentReadOnly =
        archived ||
        !permissions.canManageAssignments;

    const hasDraft =
        versions.some(
            (item) => item.status === "DRAFT",
        );

    const hasPublishedVersion =
        versions.some(
            (item) => item.status === "PUBLISHED",
        );

    const busy =
        saving ||
        loading ||
        loadingVersion ||
        permissions.loading;

    // ==================================================
    // UNSAVED CHANGES
    // ==================================================

    const metadataDirty =
        Boolean(
            dashboard &&
            (
                name !== dashboard.name ||

                description !==
                    (dashboard.description ?? "")
            ),
        );

    const hasUnsavedChanges =
        dirty ||
        versionDirty ||
        metadataDirty;

    const {
        confirmDiscard,
    } = useDashboardUnsavedChanges(
        hasUnsavedChanges,
    );

    // ==================================================
    // DASHBOARD RELOAD
    // ==================================================

    const loadDashboard = useCallback(
        async (
            resetMetadataForm = false,
        ) => {
            const [
                metadata,
                versionList,
            ] = await Promise.all([
                dashboardAdminService.getById(
                    dashboardId,
                ),

                dashboardAdminService.listVersions(
                    dashboardId,
                ),
            ]);

            setDashboard(metadata);
            setVersions(versionList);

            // Do not overwrite pending dashboard metadata
            // changes during widget or version operations.

            if (resetMetadataForm) {
                setName(metadata.name);

                setDescription(
                    metadata.description ?? "",
                );
            }

            setSelectedVersionId((current) => {
                if (
                    current &&
                    versionList.some(
                        (item) => item.id === current,
                    )
                ) {
                    return current;
                }

                return getPreferredVersionId(
                    versionList,
                );
            });

            return {
                metadata,
                versionList,
            };
        },

        [dashboardId],
    );

    // ==================================================
    // VERSION RELOAD
    // ==================================================

    const loadVersion = useCallback(
        async (
            versionId: string,
        ) => {
            const [
                metadata,
                records,
            ] = await Promise.all([
                dashboardAdminService.getVersion(
                    dashboardId,
                    versionId,
                ),

                dashboardAdminService.listWidgets(
                    dashboardId,
                    versionId,
                ),
            ]);

            const payloads = records
                .map((record) =>
                    toWidgetPayload(
                        record,
                        definitions,
                    ),
                )
                .sort(
                    (left, right) =>
                        left.displayOrder -
                        right.displayOrder,
                );

            setVersion(metadata);
            setWidgets(payloads);

            setDirty(false);
            setVersionDirty(false);

            return metadata;
        },

        [
            dashboardId,
            definitions,
        ],
    );

    // ==================================================
    // INITIALIZE DASHBOARD WORKSPACE
    // ==================================================

    useEffect(() => {
        if (permissions.loading) {
            return;
        }

        // if (
        //     !dashboardId ||
        //     !permissions.canRead
        // ) {
        //     setLoading(false);
        //     setDashboard(null);

        //     setError(
        //         !dashboardId
        //             ? "Dashboard identifier is missing."
        //             : "Dashboard access denied.",
        //     );

        //     return;
        // }

        let cancelled = false;

        setLoading(true);
        setError(null);
        setSuccess(null);

        setDashboard(null);
        setVersions([]);
        setDefinitions([]);

        setSelectedVersionId(null);
        setVersion(null);
        setWidgets([]);

        setDirty(false);
        setVersionDirty(false);

        async function initialize() {
            try {
                const [
                    metadata,
                    versionList,
                    catalogue,
                ] = await Promise.all([
                    dashboardAdminService.getById(
                        dashboardId,
                    ),

                    dashboardAdminService.listVersions(
                        dashboardId,
                    ),

                    permissions.canViewDefinitions
                        ? dashboardAdminService
                            .getExecutableDefinitions()

                        : Promise.resolve(
                            [] as DashboardDefinition[],
                        ),
                ]);

                if (cancelled) {
                    return;
                }

                setDashboard(metadata);
                setVersions(versionList);
                setDefinitions(catalogue);

                setName(metadata.name);

                setDescription(
                    metadata.description ?? "",
                );

                setSelectedVersionId(
                    getPreferredVersionId(
                        versionList,
                    ),
                );

            } catch (error) {
                if (!cancelled) {
                    setError(
                        getDashboardError(error),
                    );
                }

            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        void initialize();

        return () => {
            cancelled = true;
        };

    }, [
        dashboardId,
        permissions.loading,
        permissions.canRead,
        permissions.canViewDefinitions,
    ]);

    // ==================================================
    // LOAD SELECTED VERSION
    // ==================================================

    useEffect(() => {
        if (
            loading ||
            permissions.loading ||
            !permissions.canRead
        ) {
            return;
        }

        if (!selectedVersionId) {
            setVersion(null);
            setWidgets([]);

            setDirty(false);
            setVersionDirty(false);

            setLoadingVersion(false);

            return;
        }

        let cancelled = false;

        setLoadingVersion(true);

        setVersion(null);
        setWidgets([]);

        setDirty(false);
        setVersionDirty(false);

        async function initializeVersion(
            id: string,
        ) {
            try {
                const [
                    metadata,
                    records,
                ] = await Promise.all([
                    dashboardAdminService.getVersion(
                        dashboardId,
                        id,
                    ),

                    dashboardAdminService.listWidgets(
                        dashboardId,
                        id,
                    ),
                ]);

                if (cancelled) {
                    return;
                }

                const payloads = records
                    .map((record) =>
                        toWidgetPayload(
                            record,
                            definitions,
                        ),
                    )
                    .sort(
                        (left, right) =>
                            left.displayOrder -
                            right.displayOrder,
                    );

                setVersion(metadata);
                setWidgets(payloads);

                setDirty(false);
                setVersionDirty(false);

            } catch (error) {
                if (!cancelled) {
                    setError(
                        getDashboardError(error),
                    );
                }

            } finally {
                if (!cancelled) {
                    setLoadingVersion(false);
                }
            }
        }

        void initializeVersion(
            selectedVersionId,
        );

        return () => {
            cancelled = true;
        };

    }, [
        dashboardId,
        selectedVersionId,
        definitions,
        loading,
        permissions.loading,
        permissions.canRead,
    ]);

    // ==================================================
    // SHARED MUTATION HANDLER
    // ==================================================

    async function perform(
        operation: () => Promise<void>,
        message: string,
    ): Promise<void> {
        if (busy) {
            return;
        }

        setSaving(true);
        setError(null);
        setSuccess(null);

        try {
            await operation();

            setSuccess(message);

        } catch (error) {
            setError(
                getDashboardError(error),
            );

        } finally {
            setSaving(false);
        }
    }

    // ==================================================
    // WORKSPACE NAVIGATION
    // ==================================================

    function selectTab(
        nextTab: WorkspaceTab,
    ) {
        if (
            saving ||
            nextTab === tab
        ) {
            return;
        }

        // Version editor owns its local form state.
        // Leaving the tab would unmount that editor.

        if (
            tab === "VERSIONS" &&
            versionDirty
        ) {
            if (!window.confirm(
                "Discard unsaved version configuration changes?",
            )) {
                return;
            }

            setVersionDirty(false);
        }

        // Widget and dashboard metadata changes remain
        // in parent state when switching tabs.

        setTab(nextTab);
    }

    function selectVersion(
        id: string,
    ) {
        if (
            busy ||
            !id ||
            id === selectedVersionId
        ) {
            return;
        }

        if (
            (dirty || versionDirty) &&
            !window.confirm(
                "Discard unsaved changes to the current version?",
            )
        ) {
            return;
        }

        setDirty(false);
        setVersionDirty(false);

        setError(null);
        setSuccess(null);

        setSelectedVersionId(id);
    }

    // ==================================================
    // DASHBOARD METADATA
    // ==================================================

    async function saveMetadata() {
        if (
            !dashboard ||
            metadataReadOnly ||
            busy ||
            !metadataDirty
        ) {
            return;
        }

        const normalizedName =
            name.trim();

        const normalizedDescription =
            description.trim();

        if (!normalizedName) {
            setError(
                "Dashboard name is required.",
            );

            return;
        }

        if (normalizedName.length > 255) {
            setError(
                "Dashboard name cannot exceed 255 characters.",
            );

            return;
        }

        if (
            normalizedDescription.length > 5000
        ) {
            setError(
                "Description cannot exceed 5000 characters.",
            );

            return;
        }

        await perform(
            async () => {
                await dashboardAdminService.update(
                    dashboardId,
                    {
                        name: normalizedName,

                        description:
                            normalizedDescription,
                    },
                );

                await loadDashboard(true);
            },

            "Dashboard details updated.",
        );
    }

    function discardMetadataChanges() {
        if (
            !dashboard ||
            busy ||
            !metadataDirty
        ) {
            return;
        }

        if (!window.confirm(
            "Discard unsaved dashboard details?",
        )) {
            return;
        }

        setName(dashboard.name);

        setDescription(
            dashboard.description ?? "",
        );

        setError(null);
    }

    // ==================================================
    // CREATE DRAFT VERSION
    // ==================================================

    async function createDraft() {
        if (
            !dashboard ||
            archived ||
            busy ||
            !permissions.canManageVersions
        ) {
            return;
        }

        if (hasDraft) {
            setError(
                "This dashboard already has a draft.",
            );

            return;
        }

        if (hasUnsavedChanges) {
            setError(
                "Save or discard pending changes before creating a draft.",
            );

            return;
        }

        await perform(
            async () => {
                const draft =
                    await dashboardAdminService.createDraft(
                        dashboardId,
                        {
                            ...(selectedVersionId
                                ? {
                                    sourceVersionId:
                                        selectedVersionId,
                                }
                                : {}),

                            copyWidgets: true,
                        },
                    );

                await loadDashboard();

                setDirty(false);
                setVersionDirty(false);

                setSelectedVersionId(
                    draft.id,
                );

                setTab(
                    permissions.canManageWidgets &&
                    permissions.canViewDefinitions

                        ? "WIDGETS"
                        : "VERSIONS",
                );
            },

            "Draft version created.",
        );
    }

    // ==================================================
    // SAVE VERSION CONFIGURATION
    // ==================================================

    async function saveVersion(
        payload: DashboardVersionPayload,
    ): Promise<void> {
        if (
            !version ||
            versionReadOnly ||
            busy
        ) {
            return;
        }

        if (dirty) {
            setError(
                "Save pending widget changes before editing version configuration.",
            );

            return;
        }

        const versionId =
            version.id;

        await perform(
            async () => {
                await dashboardAdminService.updateDraft(
                    dashboardId,
                    versionId,
                    payload,
                );

                await loadVersion(versionId);
                await loadDashboard();

                setVersionDirty(false);
            },

            "Version configuration saved.",
        );
    }

    // ==================================================
    // SAVE WIDGET CONFIGURATION
    // ==================================================

    async function saveWidgets() {
        if (
            !version ||
            widgetReadOnly ||
            busy ||
            !dirty
        ) {
            return;
        }

        if (versionDirty) {
            setError(
                "Save pending version configuration changes before saving widgets.",
            );

            return;
        }

        const validationError =
            validateDashboardWidgets(
                widgets,
                definitions,
            );

        if (validationError) {
            setError(validationError);
            return;
        }

        const versionId =
            version.id;

        await perform(
            async () => {
                await dashboardAdminService.replaceWidgets(
                    dashboardId,

                    versionId,

                    widgets.map(
                        (widget, index) => ({
                            ...widget,

                            displayOrder:
                                index + 1,
                        }),
                    ),

                    version.updatedAt,
                );

                await loadVersion(versionId);
                await loadDashboard();

                setDirty(false);
            },

            "Dashboard widgets saved.",
        );
    }

    // ==================================================
    // PUBLISH VERSION
    // ==================================================

    async function publish() {
        if (
            !version ||
            readOnly ||
            busy ||
            !permissions.canPublish
        ) {
            return;
        }

        if (hasUnsavedChanges) {
            setError(
                "Save or discard all dashboard changes before publishing.",
            );

            return;
        }

        if (
            !widgets.some(
                (widget) => widget.isVisible,
            )
        ) {
            setError(
                "Configure at least one visible widget.",
            );

            return;
        }

        if (!window.confirm(
            `Publish version ${version.versionNumber}? ` +
            "The previous published version will be replaced.",
        )) {
            return;
        }

        const versionId =
            version.id;

        await perform(
            async () => {
                await dashboardAdminService.publish(
                    dashboardId,
                    versionId,
                );

                await loadVersion(versionId);
                await loadDashboard();

                setDirty(false);
                setVersionDirty(false);
            },

            "Dashboard version published.",
        );
    }

    // ==================================================
    // DELETE DRAFT VERSION
    // ==================================================

    async function removeDraft() {
        if (
            !version ||
            versionReadOnly ||
            busy
        ) {
            return;
        }

        const message =
            dirty || versionDirty

                ? "Permanently delete this draft, its widgets " +
                  "and all unsaved version changes?"

                : "Permanently delete this draft and its widgets?";

        if (!window.confirm(message)) {
            return;
        }

        const versionId =
            version.id;

        await perform(
            async () => {
                await dashboardAdminService.removeDraft(
                    dashboardId,
                    versionId,
                );

                setDirty(false);
                setVersionDirty(false);

                setVersion(null);
                setWidgets([]);

                setSelectedVersionId(null);

                await loadDashboard();
            },

            "Draft removed.",
        );
    }

    // ==================================================
    // DASHBOARD LIFECYCLE
    // ==================================================

    async function lifecycle(
        action: LifecycleAction,
    ) {
        if (
            !dashboard ||
            archived ||
            busy
        ) {
            return;
        }

        const allowed = {
            activate:
                permissions.canActivate,

            deactivate:
                permissions.canDeactivate,

            archive:
                permissions.canArchive,
        }[action];

        if (!allowed) {
            setError(
                `You do not have permission to ${action} this dashboard.`,
            );

            return;
        }

        if (
            action === "archive" &&
            dashboard.isSystem
        ) {
            setError(
                "System dashboards cannot be archived.",
            );

            return;
        }

        if (
            action === "activate" &&
            !hasPublishedVersion
        ) {
            setError(
                "Publish a dashboard version before activation.",
            );

            return;
        }

        if (
            action === "activate" &&
            dashboard.status === "ACTIVE"
        ) {
            return;
        }

        if (
            action === "deactivate" &&
            dashboard.status !== "ACTIVE"
        ) {
            return;
        }

        if (hasUnsavedChanges) {
            setError(
                "Save or discard pending dashboard changes before continuing.",
            );

            return;
        }

        if (!window.confirm(
            `Are you sure you want to ${action} this dashboard?`,
        )) {
            return;
        }

        await perform(
            async () => {
                await dashboardAdminService[action](
                    dashboardId,
                );

                await loadDashboard();
            },

            "Dashboard status updated.",
        );
    }

    // ==================================================
    // LOADING STATE
    // ==================================================

    if (
        loading ||
        permissions.loading
    ) {
        return (
            <div className="
                p-10 text-center text-gray-500
            ">
                Loading dashboard workspace...
            </div>
        );
    }

    // ==================================================
    // PERMISSION ERROR
    // ==================================================

    // if (
    //     !permissions.isAdmin ||
    //     !permissions.canRead
    // ) {
    //     return (
    //         <div className={panelClass}>
    //             <h2 className="
    //                 font-semibold text-gray-800
    //                 dark:text-white
    //             ">
    //                 Dashboard access denied
    //             </h2>

    //             <p className="
    //                 mt-2 text-sm text-gray-500
    //             ">
    //                 Your account does not have
    //                 permission to access this
    //                 dashboard workspace.
    //             </p>

    //             <Link
    //                 to="/"
    //                 className="
    //                     mt-4 inline-block
    //                     text-sm text-brand-500
    //                 "
    //             >
    //                 Return to home
    //             </Link>
    //         </div>
    //     );
    // }

    // ==================================================
    // DASHBOARD NOT FOUND
    // ==================================================

    if (!dashboard) {
        return (
            <div className={panelClass}>
                <p className="text-red-500">
                    {error ?? "Dashboard not found."}
                </p>

                <Link
                    to="/admin/dashboards"
                    className="
                        mt-3 inline-block
                        text-brand-500
                    "
                >
                    Return to dashboards
                </Link>
            </div>
        );
    }

    // ==================================================
    // MAIN WORKSPACE
    // ==================================================

    return (
        <>
            <PageMeta
                title={dashboard.name}
                description="Dashboard configuration workspace"
            />

            <div className="space-y-5">

                {/* BACK NAVIGATION */}

                <Link
                    to="/admin/dashboards"
                    className="
                        text-sm text-brand-500
                    "
                    onClick={(event) => {
                        if (
                            saving ||
                            !confirmDiscard()
                        ) {
                            event.preventDefault();
                        }
                    }}
                >
                    Back to dashboards
                </Link>

                {/* DASHBOARD HEADER */}

                <div className="
                    flex flex-wrap items-start
                    justify-between gap-4
                ">
                    <div>
                        <h1 className="
                            text-2xl font-semibold
                            text-gray-900 dark:text-white
                        ">
                            {dashboard.name}
                        </h1>

                        <p className="
                            mt-1 text-sm text-gray-500
                        ">
                            {dashboard.code}

                            {" · "}

                            {dashboard.status}

                            {" · "}

                            {dashboard.isSystem
                                ? "System dashboard"
                                : "Custom dashboard"}
                        </p>
                    </div>

                    {/* DASHBOARD LIFECYCLE ACTIONS */}

                    {!archived && (
                        <div className="
                            flex flex-wrap gap-2
                        ">
                            {dashboard.status ===
                                "ACTIVE" ? (
                                permissions.canDeactivate && (
                                    <button
                                        type="button"
                                        className={buttonClass}
                                        disabled={
                                            busy ||
                                            hasUnsavedChanges
                                        }
                                        onClick={() => {
                                            void lifecycle(
                                                "deactivate",
                                            );
                                        }}
                                    >
                                        Deactivate
                                    </button>
                                )
                            ) : (
                                permissions.canActivate && (
                                    <button
                                        type="button"
                                        className={primaryClass}
                                        disabled={
                                            busy ||
                                            hasUnsavedChanges ||
                                            !hasPublishedVersion
                                        }
                                        onClick={() => {
                                            void lifecycle(
                                                "activate",
                                            );
                                        }}
                                    >
                                        Activate
                                    </button>
                                )
                            )}

                            {!dashboard.isSystem &&
                                permissions.canArchive && (
                                    <button
                                        type="button"
                                        className="
                                            rounded-lg border
                                            border-red-200
                                            px-4 py-2 text-sm
                                            text-red-500
                                            disabled:opacity-50
                                        "
                                        disabled={
                                            busy ||
                                            hasUnsavedChanges
                                        }
                                        onClick={() => {
                                            void lifecycle(
                                                "archive",
                                            );
                                        }}
                                    >
                                        Archive
                                    </button>
                                )}
                        </div>
                    )}
                </div>

                {/* ERROR MESSAGE */}

                {error && (
                    <p
                        role="alert"
                        className="
                            rounded-lg bg-red-50 p-3
                            text-sm text-red-600
                            dark:bg-red-500/10
                        "
                    >
                        {error}
                    </p>
                )}

                {/* SUCCESS MESSAGE */}

                {success && (
                    <p
                        role="status"
                        className="
                            rounded-lg bg-green-50 p-3
                            text-sm text-green-700
                            dark:bg-green-500/10
                        "
                    >
                        {success}
                    </p>
                )}

                {/* UNSAVED CHANGE SUMMARY */}

                {hasUnsavedChanges && (
                    <div
                        role="status"
                        className="
                            rounded-lg bg-amber-50 p-3
                            text-sm text-amber-700
                            dark:bg-amber-500/10
                            dark:text-amber-400
                        "
                    >
                        <p className="font-medium">
                            You have unsaved changes.
                        </p>

                        <div className="
                            mt-1 flex flex-wrap
                            gap-x-4 gap-y-1 text-xs
                        ">
                            {metadataDirty && (
                                <span>
                                    Dashboard details
                                </span>
                            )}

                            {versionDirty && (
                                <span>
                                    Version configuration
                                </span>
                            )}

                            {dirty && (
                                <span>
                                    Widget configuration
                                </span>
                            )}
                        </div>
                    </div>
                )}

                {/* ARCHIVED DASHBOARD NOTICE */}

                {archived && (
                    <p className="
                        rounded-lg bg-gray-100 p-3
                        text-sm text-gray-600
                        dark:bg-gray-800
                        dark:text-gray-300
                    ">
                        This dashboard is archived.
                        Its configuration is read only.
                    </p>
                )}

                {/* WORKSPACE TABS */}

                <div className="
                    flex gap-5 overflow-x-auto
                    border-b border-gray-200
                    dark:border-gray-800
                ">
                    {WORKSPACE_TABS.map(
                        ([key, label]) => (
                            <button
                                key={key}
                                type="button"
                                disabled={saving}
                                className={[
                                    "whitespace-nowrap border-b-2",
                                    "px-1 py-3 text-sm font-medium",
                                    "disabled:opacity-50",

                                    tab === key
                                        ? "border-brand-500 text-brand-500"
                                        : "border-transparent text-gray-500",
                                ].join(" ")}
                                onClick={() =>
                                    selectTab(key)
                                }
                            >
                                {label}

                                {key === "OVERVIEW" &&
                                    metadataDirty && (
                                        <span className="
                                            ml-1 text-amber-500
                                        ">
                                            *
                                        </span>
                                    )}

                                {key === "VERSIONS" &&
                                    versionDirty && (
                                        <span className="
                                            ml-1 text-amber-500
                                        ">
                                            *
                                        </span>
                                    )}

                                {key === "WIDGETS" &&
                                    dirty && (
                                        <span className="
                                            ml-1 text-amber-500
                                        ">
                                            *
                                        </span>
                                    )}
                            </button>
                        ),
                    )}
                </div>

                {/* ======================================
                    OVERVIEW
                ======================================= */}

                {tab === "OVERVIEW" && (
                    <form
                        className={`${panelClass} space-y-4`}
                        onSubmit={(event) => {
                            event.preventDefault();

                            void saveMetadata();
                        }}
                    >
                        <div className="
                            flex items-center
                            justify-between gap-3
                        ">
                            <h2 className="font-semibold">
                                Dashboard details
                            </h2>

                            {metadataReadOnly && (
                                <span className="
                                    text-xs text-gray-500
                                ">
                                    Read only
                                </span>
                            )}
                        </div>

                        <label className="block text-sm">
                            Dashboard code

                            <input
                                className={`${inputClass} mt-1`}
                                value={dashboard.code}
                                disabled
                            />
                        </label>

                        <label className="block text-sm">
                            Name

                            <input
                                className={`${inputClass} mt-1`}
                                required
                                maxLength={255}
                                disabled={
                                    metadataReadOnly ||
                                    saving
                                }
                                value={name}
                                onChange={(event) =>
                                    setName(
                                        event.target.value,
                                    )
                                }
                            />
                        </label>

                        <label className="block text-sm">
                            Description

                            <textarea
                                className="
                                    mt-1 w-full rounded-lg border
                                    border-gray-300
                                    bg-transparent p-3
                                    dark:border-gray-700
                                "
                                rows={4}
                                maxLength={5000}
                                disabled={
                                    metadataReadOnly ||
                                    saving
                                }
                                value={description}
                                onChange={(event) =>
                                    setDescription(
                                        event.target.value,
                                    )
                                }
                            />
                        </label>

                        {!metadataReadOnly && (
                            <div className="
                                flex flex-wrap gap-3
                            ">
                                <button
                                    type="submit"
                                    className={primaryClass}
                                    disabled={
                                        busy ||
                                        !metadataDirty
                                    }
                                >
                                    {saving
                                        ? "Saving..."
                                        : "Save details"}
                                </button>

                                {metadataDirty && (
                                    <button
                                        type="button"
                                        className={buttonClass}
                                        disabled={busy}
                                        onClick={
                                            discardMetadataChanges
                                        }
                                    >
                                        Discard changes
                                    </button>
                                )}
                            </div>
                        )}
                    </form>
                )}

                {/* ======================================
                    VERSION TOOLBAR
                ======================================= */}

                {(tab === "VERSIONS" ||
                    tab === "WIDGETS") && (
                    <section className={panelClass}>
                        <div className="
                            flex flex-wrap items-center
                            justify-between gap-3
                        ">
                            <div className="min-w-52">
                                <label className="
                                    mb-1 block text-xs
                                    text-gray-500
                                ">
                                    Selected version
                                </label>

                                <select
                                    className={inputClass}
                                    value={
                                        selectedVersionId ??
                                        ""
                                    }
                                    disabled={busy}
                                    onChange={(event) =>
                                        selectVersion(
                                            event.target.value,
                                        )
                                    }
                                >
                                    {!versions.length && (
                                        <option value="">
                                            No versions
                                        </option>
                                    )}

                                    {versions.map(
                                        (item) => (
                                            <option
                                                key={item.id}
                                                value={item.id}
                                            >
                                                Version{" "}
                                                {item.versionNumber}

                                                {" — "}

                                                {item.status}
                                            </option>
                                        ),
                                    )}
                                </select>
                            </div>

                            <div className="
                                flex flex-wrap gap-2
                            ">
                                {!archived &&
                                    !hasDraft &&
                                    permissions.canManageVersions && (
                                        <button
                                            type="button"
                                            className={primaryClass}
                                            disabled={
                                                busy ||
                                                hasUnsavedChanges
                                            }
                                            onClick={() => {
                                                void createDraft();
                                            }}
                                        >
                                            Create draft
                                        </button>
                                    )}

                                {version && !readOnly && (
                                    <>
                                        {permissions.canPublish && (
                                            <button
                                                type="button"
                                                className={primaryClass}
                                                disabled={
                                                    busy ||
                                                    hasUnsavedChanges ||
                                                    !widgets.some(
                                                        (widget) =>
                                                            widget.isVisible,
                                                    )
                                                }
                                                onClick={() => {
                                                    void publish();
                                                }}
                                            >
                                                Publish version
                                            </button>
                                        )}

                                        {permissions.canManageVersions && (
                                            <button
                                                type="button"
                                                className="
                                                    rounded-lg border
                                                    border-red-200
                                                    px-4 py-2
                                                    text-sm text-red-500
                                                    disabled:opacity-50
                                                "
                                                disabled={busy}
                                                onClick={() => {
                                                    void removeDraft();
                                                }}
                                            >
                                                Delete draft
                                            </button>
                                        )}
                                    </>
                                )}
                            </div>
                        </div>

                        {version && (
                            <div className="
                                mt-4 flex flex-wrap gap-x-5
                                gap-y-2 border-t
                                border-gray-200 pt-3
                                text-xs text-gray-500
                                dark:border-gray-800
                            ">
                                <span>
                                    Status: {version.status}
                                </span>

                                <span>
                                    Widgets: {widgets.length}
                                </span>

                                <span>
                                    Visible:{" "}
                                    {
                                        widgets.filter(
                                            (widget) =>
                                                widget.isVisible,
                                        ).length
                                    }
                                </span>
                            </div>
                        )}
                    </section>
                )}

                {/* VERSION LOADING */}

                {(tab === "VERSIONS" ||
                    tab === "WIDGETS") &&
                    loadingVersion && (
                        <p className="
                            py-6 text-center
                            text-gray-500
                        ">
                            Loading version...
                        </p>
                    )}

                {/* NO VERSION SELECTED */}

                {(tab === "VERSIONS" ||
                    tab === "WIDGETS") &&
                    !loadingVersion &&
                    !version && (
                        <div className={panelClass}>
                            <p className="
                                text-sm text-gray-500
                            ">
                                {selectedVersionId
                                    ? "Unable to load the selected version."
                                    : "No dashboard version is currently selected."}
                            </p>
                        </div>
                    )}

                {/* ======================================
                    VERSION CONFIGURATION
                ======================================= */}

                {tab === "VERSIONS" &&
                    version &&
                    !loadingVersion && (
                        <DashboardVersionEditor
                            key={
                                `${version.id}-${version.updatedAt}`
                            }
                            version={version}
                            widgets={widgets}
                            definitions={definitions}
                            readOnly={versionReadOnly}
                            saving={saving}
                            onSave={saveVersion}
                            onDirtyChange={setVersionDirty}
                        />
                    )}

                {/* ======================================
                    WIDGET BUILDER
                ======================================= */}

                {tab === "WIDGETS" &&
                    version &&
                    !loadingVersion && (
                        <>
                            {!permissions.canViewDefinitions ? (
                                <section
                                    className={`${panelClass} space-y-3`}
                                >
                                    <h2 className="
                                        font-semibold
                                    ">
                                        Configured widgets
                                    </h2>

                                    <p className="
                                        text-sm text-gray-500
                                    ">
                                        Your account does not have
                                        access to the widget provider
                                        catalogue. Existing widget
                                        configuration is read only.
                                    </p>

                                    {!widgets.length && (
                                        <p className="
                                            text-sm text-gray-500
                                        ">
                                            No widgets configured.
                                        </p>
                                    )}

                                    {widgets.map((widget) => (
                                        <div
                                            key={widget.code}
                                            className="
                                                rounded-lg border
                                                border-gray-200 p-3
                                                dark:border-gray-700
                                            "
                                        >
                                            <p className="
                                                text-sm font-medium
                                            ">
                                                {widget.title}
                                            </p>

                                            <p className="
                                                mt-1 text-xs
                                                text-gray-500
                                            ">
                                                {widget.providerCode}

                                                {" · "}

                                                {widget.widgetType}

                                                {" · "}

                                                {widget.dataScope}
                                            </p>
                                        </div>
                                    ))}
                                </section>
                            ) : (
                                <DashboardWidgetBuilder
                                    key={version.id}
                                    definitions={definitions}
                                    widgets={widgets}
                                    onChange={(next) => {
                                        if (
                                            widgetReadOnly ||
                                            saving
                                        ) {
                                            return;
                                        }

                                        setWidgets(next);
                                        setDirty(true);
                                    }}
                                    onSave={() => {
                                        void saveWidgets();
                                    }}
                                    readOnly={widgetReadOnly}
                                    saving={saving}
                                    dirty={dirty}
                                />
                            )}
                        </>
                    )}

                {/* ======================================
                    AUDIENCE ASSIGNMENTS
                ======================================= */}

                {tab === "ASSIGNMENTS" && (
                    <DashboardAssignmentsPanel
                        key={dashboardId}
                        dashboardId={dashboardId}
                        readOnly={assignmentReadOnly}
                    />
                )}
            </div>
        </>
    );
}