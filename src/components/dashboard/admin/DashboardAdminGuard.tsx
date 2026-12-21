import PermissionGuard
    from "../../auth/PermissionGuard";

import {
    ADMIN_MODULES,
} from "../../../config/modulePermissions";

import {
    DASHBOARD_PERMISSIONS,
} from "../../../hooks/useDashboardPermissions";

export default function DashboardAdminGuard() {
    return (
        <PermissionGuard
            permissions={[
                ADMIN_MODULES.DASHBOARDS,

                DASHBOARD_PERMISSIONS.VIEW,
            ]}
        />
    );
}