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

import {
    canAccessRoute,
    isAuthenticatedBaseRoute,
    resolveRouteAccessPolicy,
} from "../../config/routePermissions";

import AccessDenied
    from "./AccessDenied";

// ======================================================
// LOADING STATE
// ======================================================

function LoadingAccess() {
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
                Verifying workspace access...
            </p>
        </div>
    );
}

// ======================================================
// CENTRAL ROUTE ACCESS GUARD
// ======================================================

export default function RouteAccessGuard() {
    const location =
        useLocation();

    const {
        user,
        authReady,
    } = useAuth();

    const {
        ready,
        loading,
        error,
        hasPermission,
        refreshPermissions,
    } = useAuthorization();

    const pathname =
        location.pathname;

    // ==================================================
    // AUTHENTICATION
    // ==================================================

    if (!authReady) {
        return <LoadingAccess />;
    }

    if (!user) {
        return (
            <Navigate
                to="/signin"
                replace
                state={{
                    from:
                        pathname +
                        location.search,
                }}
            />
        );
    }

    // ==================================================
    // AUTHENTICATED BASE WORKSPACE
    // ==================================================

    if (
        isAuthenticatedBaseRoute(pathname)
    ) {
        return <Outlet />;
    }

    // ==================================================
    // REQUIRE CONFIGURED POLICY
    // ==================================================

    const policy =
        resolveRouteAccessPolicy(pathname);

    if (!policy) {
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
    // WAIT FOR AUTHORIZATION
    // ==================================================

    if (loading) {
        return <LoadingAccess />;
    }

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
    // CHECK WORKSPACE PERMISSIONS
    // ==================================================

    if (
        !canAccessRoute(
            pathname,
            hasPermission,
        )
    ) {
        return (
            <AccessDenied
                message="
                    You do not have permission
                    to access this workspace.
                "
            />
        );
    }

    // ==================================================
    // AUTHORIZED ROUTE
    // ==================================================

    return <Outlet />;
}