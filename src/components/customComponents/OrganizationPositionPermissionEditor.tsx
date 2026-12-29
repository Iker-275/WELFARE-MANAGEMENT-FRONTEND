import {
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";

import ComponentCard
    from "../common/ComponentCard";

import RolePermissionGrid
    from "./RolePermissionGrid";

import {
    OrganizationFeedback,
    organizationButtonClass,
    organizationSecondaryButtonClass,
} from "./OrganizationSharedComponents";

import {
    useAuthorization,
} from "../../hooks/useAuthorization";

import permissionService
    from "../../api/PermissionApi";

import organizationPositionPermissionService
    from "../../api/OrganizationPositionPermissionApi";

import {
    isPositionDelegablePermission,
    POSITION_PERMISSION_ADMIN,
} from "../../config/positionDelegationPolicy";

import {
    getApiError,
} from "../../utils/apiError";

import type {
    Permission,
} from "../../types/RoleType";

// ======================================================
// TYPES
// ======================================================

interface Props {
    positionId: string;
    positionName: string;
}

function samePermissions(
    first: readonly string[],
    second: readonly string[],
): boolean {

    const firstSet = new Set(first);

    const secondSet = new Set(second);

    return (
        firstSet.size === secondSet.size &&
        [...firstSet].every(
            (id) => secondSet.has(id),
        )
    );
}

// ======================================================
// COMPONENT
// ======================================================

export default function OrganizationPositionPermissionEditor({
    positionId,
    positionName,
}: Props) {

    const {
        ready,
        hasPermission,
        refreshPermissions,
    } = useAuthorization();

    const canManage =
        ready &&
        hasPermission(
            POSITION_PERMISSION_ADMIN.MANAGE,
        );

    const canView =
        ready &&
        (
            canManage ||
            hasPermission(
                POSITION_PERMISSION_ADMIN.VIEW,
            )
        );

    const [catalogue, setCatalogue] =
        useState<Permission[]>([]);

    const [original, setOriginal] =
        useState<string[]>([]);

    const [selected, setSelected] =
        useState<string[]>([]);

    const [loading, setLoading] =
        useState(false);

    const [saving, setSaving] =
        useState(false);

    const [loaded, setLoaded] =
        useState(false);

    const [error, setError] =
        useState("");

    const [message, setMessage] =
        useState("");

    const [revision, setRevision] =
        useState(0);

    const mounted = useRef(false);

    const currentPositionId =
        useRef(positionId);

    useEffect(() => {

        mounted.current = true;

        return () => {
            mounted.current = false;
        };

    }, []);

    useEffect(() => {

        currentPositionId.current = positionId;

    }, [positionId]);

    // ==================================================
    // LOAD PERMISSIONS
    // ==================================================

    useEffect(() => {

        if (!canView || !positionId) {

            setCatalogue([]);
            setOriginal([]);
            setSelected([]);
            setLoaded(false);

            return;
        }

        const controller =
            new AbortController();

        let active = true;

        async function load() {

            setLoading(true);
            setLoaded(false);
            setError("");
            setMessage("");

            try {

                const assignments =
                    await organizationPositionPermissionService
                        .getPermissions(
                            positionId,
                            controller.signal,
                        );

                const assignedPermissions =
                    assignments.map(
                        (assignment) =>
                            assignment.permission,
                    );

                // View-only administrators do not need
                // the entire permission catalogue.

                let availablePermissions =
                    assignedPermissions;

                if (canManage) {

                    const response =
                        await permissionService.getAll();

                    if (
                        !response.success ||
                        !Array.isArray(response.data)
                    ) {
                        throw new Error(
                            "Unable to load permission catalogue.",
                        );
                    }

                    availablePermissions =
                        response.data;
                }

                if (!active) {
                    return;
                }

                const merged = new Map<
                    string,
                    Permission
                >();

                for (
                    const permission of [
                        ...availablePermissions,
                        ...assignedPermissions,
                    ]
                ) {

                    merged.set(
                        permission.id,
                        permission,
                    );
                }

                const assignedIds =
                    assignments.map(
                        (assignment) =>
                            assignment.permissionId,
                    );

                setCatalogue(
                    [...merged.values()],
                );

                setOriginal(assignedIds);

                setSelected(assignedIds);

                setLoaded(true);

            } catch (error) {

                if (!active) {
                    return;
                }

                setCatalogue([]);
                setOriginal([]);
                setSelected([]);

                setError(
                    getApiError(error).message ||
                    "Unable to load position permissions.",
                );

            } finally {

                if (active) {
                    setLoading(false);
                }
            }
        }

        void load();

        return () => {

            active = false;

            controller.abort();
        };

    }, [
        positionId,
        canView,
        canManage,
        revision,
    ]);

    // ==================================================
    // AVAILABLE PERMISSIONS
    // ==================================================

    const originalIds = useMemo(
        () => new Set(original),

        [original],
    );

    const availablePermissions = useMemo(
        () =>
            catalogue.filter(
                (permission) =>
                    originalIds.has(permission.id) ||
                    (
                        canManage &&
                        isPositionDelegablePermission(
                            permission.slug,
                        ) &&
                        hasPermission(permission.slug)
                    ),
            ),

        [
            catalogue,
            originalIds,
            canManage,
            hasPermission,
        ],
    );

    const unsupportedAssignments = useMemo(
        () =>
            catalogue.filter(
                (permission) =>
                    selected.includes(permission.id) &&
                    !isPositionDelegablePermission(
                        permission.slug,
                    ),
            ),

        [catalogue, selected],
    );

    const dirty =
        !samePermissions(
            original,
            selected,
        );

    // ==================================================
    // UNSAVED CHANGE PROTECTION
    // ==================================================

    useEffect(() => {

        if (!dirty || !canManage) {
            return;
        }

        function handleBeforeUnload(
            event: BeforeUnloadEvent,
        ) {

            event.preventDefault();

            event.returnValue = "";
        }

        window.addEventListener(
            "beforeunload",
            handleBeforeUnload,
        );

        return () => {

            window.removeEventListener(
                "beforeunload",
                handleBeforeUnload,
            );
        };

    }, [dirty, canManage]);

    // ==================================================
    // UPDATE SELECTION
    // ==================================================

    function handleSelectionChange(
        permissionIds: string[],
    ) {

        if (
            !canManage ||
            saving ||
            !loaded
        ) {
            return;
        }

        const allowedIds = new Set(
            availablePermissions.map(
                ({ id }) => id,
            ),
        );

        setSelected(
            [...new Set(permissionIds)]
                .filter(
                    (id) => allowedIds.has(id),
                ),
        );

        setMessage("");
        setError("");
    }

    // ==================================================
    // SAVE
    // ==================================================

    async function handleSave() {

        if (
            !canManage ||
            !loaded ||
            !dirty ||
            saving ||
            unsupportedAssignments.length > 0
        ) {
            return;
        }

        const removedCount =
            original.filter(
                (id) => !selected.includes(id),
            ).length;

        if (
            removedCount > 0 &&
            !window.confirm(
                `Revoke ${removedCount} permission(s) from ${positionName}? ` +
                "This affects all users appointed to this position.",
            )
        ) {
            return;
        }

        setSaving(true);
        setError("");
        setMessage("");

        try {

            const result =
                await organizationPositionPermissionService
                    .syncPermissions(
                        positionId,
                        selected,
                    );

            if (
                !mounted.current ||
                currentPositionId.current !== positionId
            ) {
                return;
            }

            const assignedIds =
                result.permissions.map(
                    ({ permissionId }) =>
                        permissionId,
                );

            setOriginal(assignedIds);

            setSelected(assignedIds);

            setMessage(
                `Permissions saved successfully. ` +
                `${result.addedCount} added, ` +
                `${result.removedCount} removed.`,
            );

            refreshPermissions();

        } catch (error) {

            if (
                mounted.current &&
                currentPositionId.current === positionId
            ) {

                setError(
                    getApiError(error).message ||
                    "Unable to save position permissions.",
                );
            }

        } finally {

            if (
                mounted.current &&
                currentPositionId.current === positionId
            ) {

                setSaving(false);
            }
        }
    }

    // ==================================================
    // RENDER
    // ==================================================

    if (!canView) {
        return null;
    }

    return (
        <ComponentCard title="Position Permissions">

            <div className="space-y-5">

                <p className="text-sm text-gray-500 dark:text-gray-400">
                    Permissions allocated to {positionName}
                    apply to eligible users holding an active
                    appointment to this position.
                    Each appointment retains its own
                    organizational scope.
                </p>

                <OrganizationFeedback
                    message={message}
                    error={error}
                />

                {!canManage && (
                    <p className="text-sm text-gray-500">
                        You have read-only access to these permissions.
                    </p>
                )}

                {loading ? (

                    <p className="text-sm text-gray-500">
                        Loading position permissions...
                    </p>

                ) : !loaded ? (

                    <button
                        type="button"
                        className={
                            organizationSecondaryButtonClass
                        }
                        onClick={() =>
                            setRevision(
                                (previous) => previous + 1,
                            )
                        }
                    >
                        Retry
                    </button>

                ) : (

                    <>

                        {unsupportedAssignments.length > 0 && (

                            <div className="space-y-2 text-sm text-amber-700 dark:text-amber-400">

                                <p>
                                    Remove unsupported permissions
                                    before saving this position.
                                </p>

                                {unsupportedAssignments.map(
                                    (permission) => (

                                        <div
                                            key={permission.id}
                                            className="flex items-center justify-between gap-3"
                                        >

                                            <span>
                                                {permission.name}
                                            </span>

                                            {canManage && (

                                                <button
                                                    type="button"
                                                    disabled={saving}
                                                    onClick={() =>
                                                        handleSelectionChange(
                                                            selected.filter(
                                                                (id) =>
                                                                    id !== permission.id,
                                                            ),
                                                        )
                                                    }
                                                >
                                                    Remove
                                                </button>
                                            )}
                                        </div>
                                    ),
                                )}
                            </div>
                        )}

                        <RolePermissionGrid
                            permissions={
                                availablePermissions
                            }

                            selectedPermissions={
                                selected
                            }

                            onChange={
                                handleSelectionChange
                            }

                            disabled={
                                !canManage || saving
                            }
                        />

                        {canManage && (

                            <div className="flex flex-wrap items-center justify-end gap-3">

                                <button
                                    type="button"

                                    disabled={
                                        saving || !dirty
                                    }

                                    className={
                                        organizationSecondaryButtonClass
                                    }

                                    onClick={() => {

                                        setSelected(
                                            [...original],
                                        );

                                        setError("");
                                        setMessage("");
                                    }}
                                >
                                    Reset Changes
                                </button>

                                <button
                                    type="button"

                                    disabled={
                                        saving ||
                                        !dirty ||
                                        unsupportedAssignments.length > 0
                                    }

                                    className={
                                        organizationButtonClass
                                    }

                                    onClick={() =>
                                        void handleSave()
                                    }
                                >
                                    {saving
                                        ? "Saving..."
                                        : "Save Permissions"}
                                </button>
                            </div>
                        )}
                    </>
                )}
            </div>
        </ComponentCard>
    );
}