import api from "./api";

// ======================================================
// RESPONSE TYPES
// ======================================================

export interface CurrentUserPermissions {
    userId: string;
    roleId: string;
    permissions: string[];
}

export type OrganizationAuthorizationScope =
    | "GLOBAL"
    | "REGION"
    | "BRANCH"
    | "CHAPTER"
    | "GROUP";

export interface PositionAuthorizationGrant {
    assignmentId: string;
    positionId: string;
    positionCode: string;
    positionName: string;

    scopeType: OrganizationAuthorizationScope;
    scopeId: string | null;

    startsAt: string;
    endsAt: string | null;

    permissions: string[];
}

export interface CurrentUserAuthorization {
    userId: string;
    roleId: string;
    memberId: string | null;

    rolePermissions: string[];
    workspacePermissions: string[];

    positionGrants: PositionAuthorizationGrant[];

    resolvedAt: string;
}

interface AuthorizationResponse<T> {
    success: boolean;
    message: string;
    data: T;
}

const SCOPE_TYPES = new Set<string>([
    "GLOBAL",
    "REGION",
    "BRANCH",
    "CHAPTER",
    "GROUP",
]);

function isPermissionList(
    value: unknown,
): value is string[] {

    return (
        Array.isArray(value) &&
        value.every(
            (permission) =>
                typeof permission === "string" &&
                permission.trim().length > 0,
        )
    );
}

function isValidGrant(
    grant: PositionAuthorizationGrant,
): boolean {

    if (
        !grant ||
        typeof grant.assignmentId !== "string" ||
        typeof grant.positionId !== "string" ||
        typeof grant.positionCode !== "string" ||
        typeof grant.positionName !== "string" ||
        !SCOPE_TYPES.has(grant.scopeType) ||
        !isPermissionList(grant.permissions)
    ) {
        return false;
    }

    if (
        grant.scopeType === "GLOBAL"
            ? grant.scopeId !== null
            : typeof grant.scopeId !== "string" ||
              !grant.scopeId.trim()
    ) {
        return false;
    }

    if (
        typeof grant.startsAt !== "string" ||
        !Number.isFinite(Date.parse(grant.startsAt))
    ) {
        return false;
    }

    if (
        grant.endsAt !== null &&
        (
            typeof grant.endsAt !== "string" ||
            !Number.isFinite(Date.parse(grant.endsAt))
        )
    ) {
        return false;
    }

    return true;
}

// ======================================================
// AUTHORIZATION API
// ======================================================

export const authorizationService = {

    async getMyPermissions(
        signal?: AbortSignal,
    ): Promise<CurrentUserPermissions> {

        const response = await api.get<
            AuthorizationResponse<CurrentUserPermissions>
        >(
            "/auth/me/permissions",
            { signal },
        );

        const { success, message, data } =
            response.data;

        if (
            !success ||
            !data ||
            typeof data.userId !== "string" ||
            typeof data.roleId !== "string" ||
            !isPermissionList(data.permissions)
        ) {
            throw new Error(
                message ||
                "Invalid authorization response.",
            );
        }

        return data;
    },

    async getMyAuthorization(
        signal?: AbortSignal,
    ): Promise<CurrentUserAuthorization> {

        const response = await api.get<
            AuthorizationResponse<CurrentUserAuthorization>
        >(
            "/auth/me/authorization",
            { signal },
        );

        const { success, message, data } =
            response.data;

        if (
            !success ||
            !data ||
            typeof data.userId !== "string" ||
            typeof data.roleId !== "string" ||
            (
                data.memberId !== null &&
                typeof data.memberId !== "string"
            ) ||
            !isPermissionList(data.rolePermissions) ||
            !isPermissionList(data.workspacePermissions) ||
            !Array.isArray(data.positionGrants) ||
            !data.positionGrants.every(isValidGrant) ||
            typeof data.resolvedAt !== "string" ||
            !Number.isFinite(Date.parse(data.resolvedAt))
        ) {
            throw new Error(
                message ||
                "Invalid effective authorization response.",
            );
        }

        return data;
    },
};

export default authorizationService;