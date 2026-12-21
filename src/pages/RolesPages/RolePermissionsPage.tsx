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

import Button
    from "../../components/ui/button/Button";

import {
    usePermissions,
} from "../../hooks/usePermission";

import {
    useRoles,
} from "../../hooks/useRoles";

import {
    useAuthorization,
} from "../../hooks/useAuthorization";

import RolePermissionGrid
    from "../../components/customComponents/RolePermissionGrid";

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
    ] = useState<string | null>(
        null,
    );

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

                setLoadedRoleId(
                    roleId,
                );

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
        new Set(
            originalPermissions,
        );

    const selectedSet =
        new Set(
            selectedPermissions,
        );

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
        if (!dirty || saving) {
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

        setSaving(true);

        setError("");

        try {
            const success =
                await syncPermissions(
                    id,

                    [...selectedSet],
                );

            if (!success) {
                setError(
                    "Permission synchronization failed. " +
                    "Your changes have not been confirmed.",
                );

                return;
            }

            setOriginalPermissions(
                [...selectedSet],
            );

            // Refresh shared effective permissions.
            // The sidebar and route guards will update.

            refreshPermissions();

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
            saving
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

        setError("");
    }

    // ==================================================
    // CANCEL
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

        navigate("/roles");
    }

    // ==================================================
    // LOADING
    // ==================================================

    if (pageLoading) {
        return (
            <div className="
                flex min-h-[40vh]
                items-center justify-center
                text-sm text-gray-500
                dark:text-gray-400
            ">
                Loading permissions...
            </div>
        );
    }

    // ==================================================
    // FAILED INITIALIZATION
    // ==================================================

    if (!ready) {
        return (
            <ComponentCard
                title="Role Permissions"
            >
                <div className="space-y-4">
                    <div
                        role="alert"

                        className="
                            rounded-lg bg-red-50
                            p-4 text-sm text-red-600
                            dark:bg-red-500/10
                            dark:text-red-400
                        "
                    >
                        {error ||
                            "Unable to load role permissions."}
                    </div>

                    <div className="
                        flex flex-wrap gap-3
                    ">
                        <Button
                            onClick={() =>
                                setRevision(
                                    (previous) =>
                                        previous + 1,
                                )
                            }
                        >
                            Retry
                        </Button>

                        <button
                            type="button"

                            onClick={handleCancel}

                            className="
                                rounded-lg border
                                border-gray-300
                                px-4 py-2 text-sm
                                dark:border-gray-700
                                dark:text-gray-200
                            "
                        >
                            Back to roles
                        </button>
                    </div>
                </div>
            </ComponentCard>
        );
    }

    // ==================================================
    // RENDER
    // ==================================================

    return (
        <ComponentCard
            title="Role Permissions"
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

                {/* ERROR */}

                {error && (
                    <div
                        role="alert"

                        className="
                            rounded-lg bg-red-50
                            p-3 text-sm text-red-600
                            dark:bg-red-500/10
                            dark:text-red-400
                        "
                    >
                        {error}
                    </div>
                )}

                {/* API FEEDBACK */}

                {message && !error && (
                    <p className="
                        text-sm text-gray-500
                        dark:text-gray-400
                    ">
                        {message}
                    </p>
                )}

                {/* UNSAVED CHANGES */}

                {dirty && (
                    <div className="
                        flex flex-wrap
                        items-center
                        justify-between gap-3
                        rounded-lg
                        border border-amber-200
                        bg-amber-50 p-3
                        dark:border-amber-500/20
                        dark:bg-amber-500/10
                    ">
                        <div className="
                            text-sm
                            text-amber-700
                            dark:text-amber-400
                        ">
                            Unsaved changes:

                            <span className="
                                ml-2 font-medium
                            ">
                                +{addedCount} granted
                            </span>

                            <span className="
                                ml-2 font-medium
                            ">
                                -{removedCount} revoked
                            </span>
                        </div>

                        <button
                            type="button"

                            disabled={saving}

                            onClick={discardChanges}

                            className="
                                text-xs font-medium
                                text-amber-700
                                hover:underline
                                disabled:opacity-50
                                dark:text-amber-400
                            "
                        >
                            Discard changes
                        </button>
                    </div>
                )}

                {/* PERMISSION GRID */}

                <RolePermissionGrid
                    permissions={
                        permissions
                    }

                    selectedPermissions={
                        selectedPermissions
                    }

                    onChange={
                        setSelectedPermissions
                    }

                    disabled={
                        saving || loading
                    }
                />

                {/* ACTIONS */}

                <div className="
                    flex flex-wrap
                    justify-end gap-3
                    border-t border-gray-200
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
                            px-4 py-2 text-sm
                            font-medium
                            text-gray-700
                            disabled:opacity-50
                            dark:border-gray-700
                            dark:text-gray-200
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
    );
}