import PermissionGuard from "./PermissionGuard";

import {
    PERSONAL_MODULES,
} from "../../config/modulePermissions";

export default function ElectionMemberGuard() {
    return (
        <PermissionGuard
            permissions={[
                PERSONAL_MODULES.ELECTIONS,
            ]}
        />
    );
}