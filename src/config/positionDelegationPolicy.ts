const NON_DELEGABLE_MODULE_PREFIXES = [
    "module.access-control.",
    "module.users.",
    "module.organization.",
    "module.imports.",
    "module.self.",
] as const;

// Only add operation permissions after their
// backend scope enforcement has been verified.

export const SCOPED_OPERATION_PERMISSIONS:
    readonly string[] = [];

export function isPositionDelegablePermission(
    slug: string,
): boolean {

    if (
        typeof slug !== "string" ||
        !slug.trim()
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

export const POSITION_PERMISSION_ADMIN = {
    VIEW: "view-organization-position-permissions",

    MANAGE: "manage-organization-position-permissions",
} as const;