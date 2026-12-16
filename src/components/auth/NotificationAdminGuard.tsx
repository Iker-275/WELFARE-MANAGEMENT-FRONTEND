import { Navigate, Outlet } from "react-router-dom";

import { useAuth } from "../../hooks/useAuth";

// ======================================================
// AUTHORIZED ADMINISTRATIVE ROLES
// ======================================================

const NOTIFICATION_ADMIN_ROLES = new Set([
    "admin",
    "super_admin",
]);

// ======================================================
// ROLE-BASED ACCESS CHECK
// ======================================================

export function canAccessNotificationAdministration(
    roleSlug?: string | null,
): boolean {
    if (!roleSlug) {
        return false;
    }

    return NOTIFICATION_ADMIN_ROLES.has(
        roleSlug.trim().toLowerCase(),
    );
}

// ======================================================
// NOTIFICATION ADMINISTRATION GUARD
// ======================================================

export default function NotificationAdminGuard() {
    const { user, authReady } = useAuth();

    // ==================================================
    // AUTHENTICATION INITIALIZATION
    // ==================================================

    if (!authReady) {
        return (
            <p className="py-10 text-center text-sm text-gray-500">
                Checking authorization...
            </p>
        );
    }

    // ==================================================
    // AUTHENTICATION CHECK
    // ==================================================

    if (!user) {
        return <Navigate to="/signin" replace />;
    }

    // ==================================================
    // ROLE AUTHORIZATION
    // ==================================================

    // if (
    //     !canAccessNotificationAdministration(
    //         user.role?.slug,
    //     )
    // ) {
    //     return (
    //         <div className="rounded-xl border border-gray-200 bg-white p-8 text-center dark:border-gray-800 dark:bg-gray-900">
    //             <h2 className="text-lg font-semibold text-gray-800 dark:text-white">
    //                 Access denied
    //             </h2>

    //             <p className="mt-2 text-sm text-gray-500">
    //                 You do not have access to notification
    //                 administration.
    //             </p>
    //         </div>
    //     );
    // }

    // ==================================================
    // AUTHORIZED ACCESS
    // ==================================================

    return <Outlet />;
}