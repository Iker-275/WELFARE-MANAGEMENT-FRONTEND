import {
    useAuthorization,
} from "./useAuthorization";

import {
    ADMIN_MODULES,
} from "../config/modulePermissions";

// ======================================================
// EXISTING DASHBOARD OPERATION PERMISSIONS
// ======================================================

export const DASHBOARD_PERMISSIONS =
    Object.freeze({
        VIEW: "view-dashboards",

        CREATE: "create-dashboards",

        UPDATE: "update-dashboards",

        DUPLICATE: "duplicate-dashboards",

        ACTIVATE: "activate-dashboards",

        DEACTIVATE: "deactivate-dashboards",

        ARCHIVE: "archive-dashboards",

        MANAGE_VERSIONS:
            "manage-dashboard-versions",

        MANAGE_WIDGETS:
            "manage-dashboard-widgets",

        MANAGE_ASSIGNMENTS:
            "manage-dashboard-assignments",

        PUBLISH:
            "publish-dashboards",

        PREVIEW:
            "preview-dashboards",

        VIEW_DEFINITIONS:
            "view-dashboard-widget-definitions",
    });

// ======================================================
// DASHBOARD PERMISSIONS HOOK
// ======================================================

export default function useDashboardPermissions() {
    const {
        ready,
        loading,
        error,
        hasPermission,
        refreshPermissions,
    } = useAuthorization();

    const canAccessManagement =
        ready &&
        hasPermission(
            ADMIN_MODULES.DASHBOARDS,
        );

    function has(
        permission: string,
    ): boolean {
        return (
            canAccessManagement &&
            hasPermission(permission)
        );
    }

    return {
        canAccessManagement,

        // Compatibility with existing consumers.
        // This now represents dashboard workspace
        // access, not the user's account type.

        isAdmin:
            canAccessManagement,

        loading,

        error,

        refreshPermissions,

        canRead:
            has(
                DASHBOARD_PERMISSIONS.VIEW,
            ),

        canCreate:
            has(
                DASHBOARD_PERMISSIONS.CREATE,
            ),

        canUpdate:
            has(
                DASHBOARD_PERMISSIONS.UPDATE,
            ),

        canDuplicate:
            has(
                DASHBOARD_PERMISSIONS.DUPLICATE,
            ),

        canActivate:
            has(
                DASHBOARD_PERMISSIONS.ACTIVATE,
            ),

        canDeactivate:
            has(
                DASHBOARD_PERMISSIONS.DEACTIVATE,
            ),

        canArchive:
            has(
                DASHBOARD_PERMISSIONS.ARCHIVE,
            ),

        canManageVersions:
            has(
                DASHBOARD_PERMISSIONS.MANAGE_VERSIONS,
            ),

        canManageWidgets:
            has(
                DASHBOARD_PERMISSIONS.MANAGE_WIDGETS,
            ),

        canManageAssignments:
            has(
                DASHBOARD_PERMISSIONS.MANAGE_ASSIGNMENTS,
            ),

        canPublish:
            has(
                DASHBOARD_PERMISSIONS.PUBLISH,
            ),

        canPreview:
            has(
                DASHBOARD_PERMISSIONS.PREVIEW,
            ),

        canViewDefinitions:
            has(
                DASHBOARD_PERMISSIONS.VIEW_DEFINITIONS,
            ),
    };
}