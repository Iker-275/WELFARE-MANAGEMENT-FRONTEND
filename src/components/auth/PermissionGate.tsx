import type {
    ReactNode,
} from "react";

import {
    useAuthorization,
} from "../../hooks/useAuthorization";

interface Props {
    permission?: string;

    permissions?: readonly string[];

    mode?: "ALL" | "ANY";

    children: ReactNode;

    fallback?: ReactNode;
}

export default function PermissionGate({
    permission,

    permissions = [],

    mode = "ALL",

    children,

    fallback = null,
}: Props) {
    const {
        ready,
        hasAnyPermission,
        hasAllPermissions,
    } = useAuthorization();

    const required = [
        ...new Set([
            ...permissions,

            ...(permission
                ? [permission]
                : []),
        ]),
    ];

    if (
        !ready ||
        required.length === 0
    ) {
        return (
            <>{fallback}</>
        );
    }

    const allowed =
        mode === "ALL"

            ? hasAllPermissions(
                required,
            )

            : hasAnyPermission(
                required,
            );

    return (
        <>
            {allowed
                ? children
                : fallback}
        </>
    );
}