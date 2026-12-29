import type {
    PositionAuthorizationGrant,
    CurrentUserAuthorization,
} from "../api/AuthorizationApi";

import {
    hasEffectiveModuleAccess,
    type ModulePermission,
} from "./modulePermissions";

import {
    isPositionDelegablePermission,
} from "./positionDelegationPolicy";

// ======================================================
// APPOINTMENT VALIDITY
// ======================================================

export function isActivePositionGrant(
    grant: PositionAuthorizationGrant,
    now = Date.now(),
): boolean {

    const startsAt = Date.parse(grant.startsAt);

    if (
        !Number.isFinite(startsAt) ||
        startsAt > now
    ) {
        return false;
    }

    if (grant.endsAt !== null) {

        const endsAt = Date.parse(grant.endsAt);

        if (
            !Number.isFinite(endsAt) ||
            endsAt <= now
        ) {
            return false;
        }
    }

    return true;
}

// ======================================================
// EFFECTIVE AUTHORIZATION
// ======================================================

export function createEffectiveAuthorizationPolicy(
    authorization: CurrentUserAuthorization | null,
    now = Date.now(),
) {

    const rolePermissions = new Set<string>(
        authorization?.rolePermissions ?? [],
    );

    const activePositionGrants =
        (authorization?.positionGrants ?? [])
            .filter(
                (grant) =>
                    isActivePositionGrant(grant, now),
            )
            .map((grant) => ({
                ...grant,

                permissions: grant.permissions.filter(
                    isPositionDelegablePermission,
                ),
            }));

    const workspacePermissions = new Set<string>();

    const advertisedWorkspaces = new Set(
        authorization?.workspacePermissions ?? [],
    );

    function isWorkspacePermission(
        permission: string,
    ): boolean {

        return (
            permission.startsWith("module.") &&
            permission.endsWith(".access")
        );
    }

    for (const permission of rolePermissions) {

        if (isWorkspacePermission(permission)) {
            workspacePermissions.add(permission);
        }
    }

    for (const grant of activePositionGrants) {

        for (const permission of grant.permissions) {

            if (
                isWorkspacePermission(permission) &&
                advertisedWorkspaces.has(permission)
            ) {
                workspacePermissions.add(permission);
            }
        }
    }

    function hasRolePermission(
        permission: string,
    ): boolean {

        return rolePermissions.has(permission);
    }

    function hasWorkspacePermission(
        permission: string,
    ): boolean {

        return workspacePermissions.has(permission);
    }

    function hasNavigationPermission(
        permission: string,
    ): boolean {

        return isWorkspacePermission(permission)
            ? hasWorkspacePermission(permission)
            : hasRolePermission(permission);
    }

    function canAccessModule(
        permission: ModulePermission,
    ): boolean {

        return hasEffectiveModuleAccess(
            permission,
            hasWorkspacePermission,
        );
    }

    function getPositionGrantsForPermission(
        permission: string,
    ): PositionAuthorizationGrant[] {

        return activePositionGrants.filter(
            (grant) =>
                grant.permissions.includes(permission),
        );
    }

    return {
        rolePermissions,
        workspacePermissions,
        activePositionGrants,

        hasRolePermission,
        hasWorkspacePermission,
        hasNavigationPermission,
        canAccessModule,
        getPositionGrantsForPermission,
    };
}