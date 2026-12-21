import type {
    ReactNode,
} from "react";

import {
    Navigate,
    Outlet,
    useLocation,
} from "react-router-dom";

import {
    useAuth,
} from "../../hooks/useAuth";

import {
    useAuthorization,
} from "../../hooks/useAuthorization";

import AccessDenied
    from "./AccessDenied";

// ======================================================
// PROPS
// ======================================================

interface Props {
    permissions?: readonly string[];

    mode?: "ALL" | "ANY";

    allOf?: readonly string[];

    anyOf?: readonly string[];

    children?: ReactNode;
}

// ======================================================
// COMPONENT
// ======================================================

export default function PermissionGuard({
    permissions = [],

    mode = "ALL",

    allOf = [],

    anyOf = [],

    children,
}: Props) {
    const {
        user,
        authReady,
    } = useAuth();

    const {
        loading,
        ready,
        error,
        hasAnyPermission,
        hasAllPermissions,
        refreshPermissions,
    } = useAuthorization();

    const location =
        useLocation();

    // ==================================================
    // AUTHENTICATION INITIALIZATION
    // ==================================================

    if (!authReady) {
        return (
            <LoadingAuthorization />
        );
    }

    // ==================================================
    // AUTHENTICATION REQUIRED
    // ==================================================

    if (!user) {
        return (
            <Navigate
                to="/signin"

                replace

                state={{
                    from:
                        location.pathname +
                        location.search,
                }}
            />
        );
    }

    // ==================================================
    // AUTHORIZATION INITIALIZATION
    // ==================================================

    if (loading) {
        return (
            <LoadingAuthorization />
        );
    }

    // ==================================================
    // AUTHORIZATION FAILURE
    // ==================================================

    if (error || !ready) {
        return (
            <AccessDenied
                title="Authorization unavailable"

                message={
                    error ||
                    "Your permissions could not be verified."
                }

                onRetry={
                    refreshPermissions
                }
            />
        );
    }

    // ==================================================
    // FAIL CLOSED FOR UNCONFIGURED GUARDS
    // ==================================================

    const hasRequirements =
        permissions.length > 0 ||
        allOf.length > 0 ||
        anyOf.length > 0;

    if (!hasRequirements) {
        return (
            <AccessDenied
                message="
                    This workspace does not have
                    a configured access policy.
                "
            />
        );
    }

    // ==================================================
    // PRIMARY REQUIREMENTS
    // ==================================================

    const primaryAllowed =
        permissions.length === 0 ||

        (
            mode === "ALL"

                ? hasAllPermissions(
                    permissions,
                )

                : hasAnyPermission(
                    permissions,
                )
        );

    const allAllowed =
        allOf.length === 0 ||
        hasAllPermissions(allOf);

    const anyAllowed =
        anyOf.length === 0 ||
        hasAnyPermission(anyOf);

    if (
        !primaryAllowed ||
        !allAllowed ||
        !anyAllowed
    ) {
        return (
            <AccessDenied />
        );
    }

    // ==================================================
    // AUTHORIZED CONTENT
    // ==================================================

    return (
        <>
            {children ?? <Outlet />}
        </>
    );
}

// ======================================================
// LOADING COMPONENT
// ======================================================

function LoadingAuthorization() {
    return (
        <div
            role="status"

            className="
                flex min-h-[50vh]
                flex-col items-center
                justify-center gap-3
            "
        >
            <div className="
                h-8 w-8 animate-spin
                rounded-full border-2
                border-gray-200
                border-t-brand-500
                dark:border-gray-700
                dark:border-t-brand-500
            " />

            <p className="
                text-sm text-gray-500
                dark:text-gray-400
            ">
                Verifying permissions...
            </p>
        </div>
    );
}