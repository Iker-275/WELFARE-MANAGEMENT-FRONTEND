import PermissionGuard from "./PermissionGuard";

import {
    ADMIN_MODULES,
} from "../../config/modulePermissions";

export default function ElectionAdminGuard() {
    return (
        <PermissionGuard
            permissions={[
                ADMIN_MODULES.ELECTIONS,
            ]}
        />
    );
}