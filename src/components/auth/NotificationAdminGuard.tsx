import PermissionGuard from "./PermissionGuard";

import {
    ADMIN_MODULES,
} from "../../config/modulePermissions";

export function canAccessNotificationAdministration(
    permissions: ReadonlySet<string>,
): boolean {
    return permissions.has(
        ADMIN_MODULES.NOTIFICATIONS,
    );
}

export default function NotificationAdminGuard() {
    return (
        <PermissionGuard
            permissions={[
                ADMIN_MODULES.NOTIFICATIONS,
            ]}
        />
    );
}