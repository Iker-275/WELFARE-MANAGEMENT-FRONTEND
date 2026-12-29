import {
    useEffect,
    useState,
} from "react";

import {
    useNavigate,
    useParams,
} from "react-router-dom";

import ComponentCard
    from "../../components/common/ComponentCard";

import PageMeta
    from "../../components/common/PageMeta";

import Button
    from "../../components/ui/button/Button";

import AlertMessage
    from "../../components/customComponents/AlertMessage";

import RolePermissionGrid
    from "../../components/customComponents/RolePermissionGrid";

import {
    usePermissions,
} from "../../hooks/usePermission";

import {
    useRoles,
} from "../../hooks/useRoles";

import {
    useAuthorization,
} from "../../hooks/useAuthorization";

// ======================================================
// PAGE
// ======================================================

export default function RolePermissionsPage() {

    const { id } =
        useParams<{ id: string }>();

    const navigate =
        useNavigate();

    const {
        permissions,
        fetchPermissions,
    } = usePermissions();

    const {
        fetchRolePermissions,

        permissions: rolePermissions,

        syncPermissions,

        loading,

        message,
        messageType,
        clearMessage,
    } = useRoles();

    const {
        refreshPermissions,
    } = useAuthorization();

    // ==================================================
    // STATE
    // ==================================================

    const [
        selectedPermissions,
        setSelectedPermissions,
    ] = useState<string[]>([]);

    const [
        originalPermissions,
        setOriginalPermissions,
    ] = useState<string[]>([]);

    const [
        pageLoading,
        setPageLoading,
    ] = useState(true);

    const [
        loadedRoleId,
        setLoadedRoleId,
    ] = useState<string | null>(null);

    const [
        saving,
        setSaving,
    ] = useState(false);

    const [
        error,
        setError,
    ] = useState("");

    const [
        revision,
        setRevision,
    ] = useState(0);

    // ==================================================
    // LOAD PERMISSION CATALOGUE AND ROLE GRANTS
    // ==================================================

    useEffect(() => {

        if (!id) {

            navigate("/roles");

            return;
        }

        let active = true;

        const roleId = id;

        async function loadData() {

            setPageLoading(true);

            setLoadedRoleId(null);

            setSelectedPermissions([]);

            setOriginalPermissions([]);

            setError("");

            clearMessage();

            try {

                const [
                    catalogueLoaded,
                    roleLoaded,
                ] = await Promise.all([
                    fetchPermissions(),

                    fetchRolePermissions(
                        roleId,
                    ),
                ]);

                if (!active) {
                    return;
                }

                if (
                    !catalogueLoaded ||
                    !roleLoaded
                ) {

                    throw new Error(
                        "Unable to load the complete " +
                        "permission configuration.",
                    );
                }

                setLoadedRoleId(roleId);

            } catch (error) {

                if (!active) {
                    return;
                }

                setError(
                    error instanceof Error
                        ? error.message
                        : "Unable to load permissions.",
                );

            } finally {

                if (active) {
                    setPageLoading(false);
                }
            }
        }

        void loadData();

        return () => {
            active = false;
        };

    }, [
        id,
        revision,
        fetchPermissions,
        fetchRolePermissions,
        clearMessage,
        navigate,
    ]);

    // ==================================================
    // INITIAL ROLE PERMISSIONS
    // ==================================================

    useEffect(() => {

        if (
            pageLoading ||
            !id ||
            loadedRoleId !== id
        ) {
            return;
        }

        const existingIds = [
            ...new Set(
                rolePermissions.map(
                    (permission) =>
                        permission.permissionId,
                ),
            ),
        ];

        setOriginalPermissions(
            existingIds,
        );

        setSelectedPermissions(
            existingIds,
        );

    }, [
        rolePermissions,
        loadedRoleId,
        pageLoading,
        id,
    ]);

    // ==================================================
    // CHANGE DETECTION
    // ==================================================

    const originalSet =
        new Set(originalPermissions);

    const selectedSet =
        new Set(selectedPermissions);

    const addedCount =
        [...selectedSet].filter(
            (permissionId) =>
                !originalSet.has(
                    permissionId,
                ),
        ).length;

    const removedCount =
        [...originalSet].filter(
            (permissionId) =>
                !selectedSet.has(
                    permissionId,
                ),
        ).length;

    const dirty =
        addedCount > 0 ||
        removedCount > 0;

    const ready =
        Boolean(
            id &&
            loadedRoleId === id &&
            !pageLoading,
        );

    // ==================================================
    // UNSAVED CHANGES PROTECTION
    // ==================================================

    useEffect(() => {

        if (!dirty && !saving) {
            return;
        }

        function beforeUnload(
            event: BeforeUnloadEvent,
        ) {

            event.preventDefault();

            event.returnValue = "";
        }

        window.addEventListener(
            "beforeunload",
            beforeUnload,
        );

        return () => {

            window.removeEventListener(
                "beforeunload",
                beforeUnload,
            );
        };

    }, [
        dirty,
        saving,
    ]);

    // ==================================================
    // CLEAR FEEDBACK
    // ==================================================

    function clearFeedback() {

        setError("");

        clearMessage();
    }

    // ==================================================
    // PERMISSION SELECTION
    // ==================================================

    function handlePermissionChange(
        permissionIds: string[],
    ) {

        if (saving || loading || !ready) {
            return;
        }

        clearFeedback();

        setSelectedPermissions(
            [...new Set(permissionIds)],
        );
    }

    // ==================================================
    // SAVE
    // ==================================================

    async function handleSync() {

        if (
            !id ||
            !ready ||
            !dirty ||
            saving ||
            loading
        ) {
            return;
        }

        if (
            removedCount > 0 &&
            !window.confirm(
                `This update will revoke ${removedCount} ` +
                `permission(s) and grant ${addedCount} ` +
                `permission(s). Continue?`,
            )
        ) {
            return;
        }

        const permissionIds =
            [...selectedSet];

        setSaving(true);

        clearFeedback();

        try {

            const success =
                await syncPermissions(
                    id,
                    permissionIds,
                );

            if (!success) {

                setError(
                    "Permission synchronization failed. " +
                    "Your changes have not been confirmed.",
                );

                return;
            }

            setOriginalPermissions(
                permissionIds,
            );

            setSelectedPermissions(
                permissionIds,
            );

            // Refresh shared effective permissions.
            // The sidebar and route guards will update.

            refreshPermissions();

            // Preserve the successful context message.
            // RolesTable will display the operation feedback.

            navigate("/roles");

        } catch (error) {

            setError(
                error instanceof Error
                    ? error.message
                    : "Unable to save permissions.",
            );

        } finally {

            setSaving(false);
        }
    }

    // ==================================================
    // DISCARD CHANGES
    // ==================================================

    function discardChanges() {

        if (
            !dirty ||
            saving ||
            loading
        ) {
            return;
        }

        if (
            !window.confirm(
                "Discard unsaved permission changes?",
            )
        ) {
            return;
        }

        setSelectedPermissions([
            ...originalPermissions,
        ]);

        clearFeedback();
    }

    // ==================================================
    // CANCEL / BACK NAVIGATION
    // ==================================================

    function handleCancel() {

        if (saving) {
            return;
        }

        if (
            dirty &&
            !window.confirm(
                "Leave without saving permission changes?",
            )
        ) {
            return;
        }

        clearFeedback();

        navigate("/roles");
    }

    // ==================================================
    // RETRY
    // ==================================================

    function handleRetry() {

        if (pageLoading || saving) {
            return;
        }

        clearFeedback();

        setRevision(
            (previous) => previous + 1,
        );
    }

    // ==================================================
    // PAGE HEADER
    // ==================================================

    const pageHeader = (

        <div className="
            flex flex-wrap items-center
            justify-between gap-3
        ">

            <div>

                <h1 className="
                    text-xl font-semibold
                    text-gray-800
                    dark:text-white/90
                ">
                    Role Permissions
                </h1>

                <p className="
                    mt-1 text-sm
                    text-gray-500
                    dark:text-gray-400
                ">
                    Manage access permissions assigned
                    to this role.
                </p>

            </div>

            <button
                type="button"

                disabled={saving}

                onClick={handleCancel}

                className="
                    inline-flex items-center
                    justify-center gap-2
                    rounded-lg border
                    border-gray-300
                    bg-white px-4 py-2.5
                    text-sm font-medium
                    text-gray-700
                    transition-colors
                    hover:bg-gray-50
                    disabled:cursor-not-allowed
                    disabled:opacity-50
                    dark:border-gray-700
                    dark:bg-gray-900
                    dark:text-gray-300
                    dark:hover:bg-gray-800
                "
            >

                <svg
                    className="h-4 w-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                >
                    <path d="M19 12H5" />

                    <path d="m12 19-7-7 7-7" />
                </svg>

                Back to Roles

            </button>

        </div>
    );

    // ==================================================
    // RENDER
    // ==================================================

    return (

        <>

            <PageMeta
                title="Role Permissions"
                description="Manage role permissions and workspace access."
            />

            <div className="space-y-6">

                {pageHeader}

                {/* =====================================
                    LOADING
                ====================================== */}

                {pageLoading ? (

                    <ComponentCard title="Permissions">

                        <div
                            role="status"
                            aria-live="polite"

                            className="
                                flex min-h-[30vh]
                                items-center
                                justify-center
                                text-sm text-gray-500
                                dark:text-gray-400
                            "
                        >
                            Loading permissions...
                        </div>

                    </ComponentCard>

                ) : !ready ? (

                    /* =================================
                       FAILED INITIALIZATION
                    ================================== */

                    <ComponentCard
                        title="Unable to Load Permissions"
                    >

                        <div className="space-y-4">

                            <AlertMessage
                                message={
                                    error ||
                                    (
                                        messageType === "error"
                                            ? message
                                            : ""
                                    ) ||
                                    "Unable to load role permissions."
                                }

                                type="error"
                            />

                            <div className="
                                flex flex-wrap gap-3
                            ">

                                <Button
                                    onClick={handleRetry}

                                    disabled={
                                        pageLoading ||
                                        saving
                                    }
                                >
                                    Retry
                                </Button>

                            </div>

                        </div>

                    </ComponentCard>

                ) : (

                    /* =================================
                       PERMISSION CONFIGURATION
                    ================================== */

                    <ComponentCard
                        title="Configure Permissions"
                    >

                        <div className="space-y-6">

                            {/* INFORMATION */}

                            <div className="
                                rounded-xl border
                                border-gray-200 p-4
                                dark:border-gray-800
                            ">

                                <h3 className="
                                    text-sm font-semibold
                                    text-gray-800
                                    dark:text-white
                                ">
                                    Configure role access
                                </h3>

                                <p className="
                                    mt-2 text-sm leading-6
                                    text-gray-500
                                    dark:text-gray-400
                                ">
                                    Module permissions determine
                                    which workspaces are available.

                                    Operation permissions determine
                                    which actions users can perform
                                    within those workspaces.
                                </p>

                            </div>

                            {/* =========================
                                OPERATION FEEDBACK
                            ========================== */}

                            {error ? (

                                <AlertMessage

                                    message={
                                        messageType === "error" &&
                                        message
                                            ? message
                                            : error
                                    }

                                    type="error"

                                    onDismiss={clearFeedback}
                                />

                            ) : (

                                <AlertMessage
                                    message={message}

                                    type={messageType}

                                    onDismiss={clearMessage}
                                />

                            )}

                            {/* =========================
                                UNSAVED CHANGES
                            ========================== */}

                            {dirty && (

                                <div className="space-y-2">

                                    <AlertMessage

                                        message={
                                            `Unsaved changes: ` +
                                            `${addedCount} permission(s) to grant ` +
                                            `and ${removedCount} permission(s) to revoke.`
                                        }

                                        type="warning"
                                    />

                                    <div className="
                                        flex justify-end
                                    ">

                                        <button
                                            type="button"

                                            disabled={
                                                saving ||
                                                loading
                                            }

                                            onClick={
                                                discardChanges
                                            }

                                            className="
                                                text-sm
                                                font-medium
                                                text-amber-700
                                                hover:underline
                                                disabled:cursor-not-allowed
                                                disabled:opacity-50
                                                dark:text-amber-400
                                            "
                                        >
                                            Discard changes
                                        </button>

                                    </div>

                                </div>

                            )}

                            {/* =========================
                                PERMISSION GRID
                            ========================== */}

                            <RolePermissionGrid

                                permissions={
                                    permissions
                                }

                                selectedPermissions={
                                    selectedPermissions
                                }

                                onChange={
                                    handlePermissionChange
                                }

                                disabled={
                                    saving ||
                                    loading
                                }
                            />

                            {/* =========================
                                ACTIONS
                            ========================== */}

                            <div className="
                                flex flex-wrap
                                justify-end gap-3
                                border-t
                                border-gray-200
                                pt-6
                                dark:border-gray-800
                            ">

                                <button
                                    type="button"

                                    disabled={saving}

                                    onClick={handleCancel}

                                    className="
                                        rounded-lg border
                                        border-gray-300
                                        px-4 py-2
                                        text-sm font-medium
                                        text-gray-700
                                        transition-colors
                                        hover:bg-gray-50
                                        disabled:cursor-not-allowed
                                        disabled:opacity-50
                                        dark:border-gray-700
                                        dark:text-gray-200
                                        dark:hover:bg-gray-800
                                    "
                                >
                                    Cancel
                                </button>

                                <Button

                                    onClick={handleSync}

                                    disabled={
                                        saving ||
                                        loading ||
                                        !ready ||
                                        !dirty
                                    }
                                >
                                    {saving
                                        ? "Saving..."
                                        : "Save Permissions"}
                                </Button>

                            </div>

                        </div>

                    </ComponentCard>

                )}

            </div>

        </>

    );
}