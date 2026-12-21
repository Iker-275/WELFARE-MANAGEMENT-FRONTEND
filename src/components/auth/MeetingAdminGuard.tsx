import PermissionGuard from "./PermissionGuard";

import {
    ADMIN_MODULES,
} from "../../config/modulePermissions";

export default function MeetingAdminGuard() {
    return (
        <PermissionGuard
            permissions={[
                ADMIN_MODULES.MEETINGS,
            ]}
        />
    );
}