import {
    REPORT_PERMISSIONS,
    DELEGABLE_REPORT_PERMISSIONS,
} from "./reportPermissions";

// ======================================================
// NON-DELEGABLE WORKSPACES
// ======================================================

const NON_DELEGABLE_MODULE_PREFIXES = [
    "module.access-control.",
    "module.users.",
    "module.organization.",
    "module.imports.",
    "module.self.",
] as const;

// ======================================================
// SUPPORTED SCOPED OPERATIONS
// ======================================================

export const SCOPED_OPERATION_PERMISSIONS:
    readonly string[] = [
        ...DELEGABLE_REPORT_PERMISSIONS,
    ];

// ======================================================
// POSITION PERMISSION ELIGIBILITY
// ======================================================

export function isPositionDelegablePermission(
    slug: string,
): boolean {
    if (
        typeof slug !== "string" ||
        !slug.trim()
    ) {
        return false;
    }

    // Global reporting access must never be
    // inherited from an organization position.

    if (
        slug === REPORT_PERMISSIONS.GLOBAL_SCOPE
    ) {
        return false;
    }

    if (
        NON_DELEGABLE_MODULE_PREFIXES.some(
            (prefix) => slug.startsWith(prefix),
        )
    ) {
        return false;
    }

    if (
        slug.startsWith("module.") &&
        slug.endsWith(".access")
    ) {
        return true;
    }

    return SCOPED_OPERATION_PERMISSIONS.includes(
        slug,
    );
}

// ======================================================
// POSITION PERMISSION ADMINISTRATION
// ======================================================

export const POSITION_PERMISSION_ADMIN = {
    VIEW: "view-organization-position-permissions",

    MANAGE: "manage-organization-position-permissions",
} as const;