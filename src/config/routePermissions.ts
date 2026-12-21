import {
    ADMIN_MODULES as A,
    PERSONAL_MODULES as P,
} from "./modulePermissions";

// ======================================================
// TYPES
// ======================================================

export interface RouteAccessPolicy {
    prefix: string;
    permissions: readonly string[];
    mode: "ALL" | "ANY";
}

// ======================================================
// POLICY HELPERS
// ======================================================

function access(
    prefix: string,
    ...permissions: string[]
): RouteAccessPolicy {
    return {
        prefix,
        permissions,
        mode: "ALL",
    };
}

function accessAny(
    prefix: string,
    ...permissions: string[]
): RouteAccessPolicy {
    return {
        prefix,
        permissions,
        mode: "ANY",
    };
}

// ======================================================
// ROUTE ACCESS POLICIES
// ======================================================

export const ROUTE_ACCESS_POLICIES:
    readonly RouteAccessPolicy[] = [

    // ==================================================
    // IDENTITY AND MEMBERSHIP
    // ==================================================

    access("/users", A.USERS),

    access("/imports", A.IMPORTS),

    access("/members", A.MEMBERSHIP),

    access("/roles", A.ACCESS_CONTROL),

    access("/permissions", A.ACCESS_CONTROL),

    access("/regions", A.REGIONS),

    // ==================================================
    // CONTRIBUTION MANAGEMENT
    // ==================================================

    accessAny(
        "/contribution-plans",
        A.FINANCE,
        A.CONTRIBUTIONS,
    ),

    accessAny(
        "/contribution-rules",
        A.FINANCE,
        A.CONTRIBUTIONS,
    ),

    accessAny(
        "/contribution-periods",
        A.FINANCE,
        A.CONTRIBUTIONS,
    ),

    accessAny(
        "/member-contributions",
        A.FINANCE,
        A.CONTRIBUTIONS,
    ),

    // ==================================================
    // PAYMENT MANAGEMENT
    // ==================================================

    accessAny(
        "/payment-providers",
        A.FINANCE,
        A.PAYMENTS,
    ),

    accessAny(
        "/payments",
        A.FINANCE,
        A.PAYMENTS,
    ),

    // ==================================================
    // PENALTY MANAGEMENT
    // ==================================================

    accessAny(
        "/penalty-rules",
        A.FINANCE,
        A.PENALTIES,
    ),

    accessAny(
        "/penalties",
        A.FINANCE,
        A.PENALTIES,
    ),

    accessAny(
        "/penalty-adjustments",
        A.FINANCE,
        A.PENALTIES,
    ),

    // ==================================================
    // RECEIPTS AND STATEMENTS
    // ==================================================

    accessAny(
        "/receipts",
        A.FINANCE,
        A.RECEIPTS,
    ),

    accessAny(
        "/member-statements",
        A.FINANCE,
        A.STATEMENTS,
    ),

    // ==================================================
    // PERSONAL FINANCIAL WORKSPACE
    // ==================================================

    access(
        "/my-contributions",
        P.CONTRIBUTIONS,
    ),

    access(
        "/member-payments",
        P.PAYMENTS,
    ),

    access(
        "/my-penalties",
        P.PENALTIES,
    ),

    access(
        "/my-statement",
        P.STATEMENT,
    ),

    // ==================================================
    // ORGANIZATION MANAGEMENT
    // ==================================================

    access(
        "/organization-positions",
        A.ORGANIZATION,
    ),

    access(
        "/organization-assignments",
        A.ORGANIZATION,
    ),

    // ==================================================
    // WELFARE MANAGEMENT
    // ==================================================

    accessAny(
        "/welfare-workflows",
        A.WELFARE,
        A.WORKFLOWS,
    ),

    accessAny(
        "/welfare-workflow-versions",
        A.WELFARE,
        A.WORKFLOWS,
    ),

    accessAny(
        "/admin-claims",
        A.WELFARE,
        A.CLAIMS,
    ),

    accessAny(
        "/welfare-disbursements",
        A.WELFARE,
        A.DISBURSEMENTS,
    ),

    // ==================================================
    // PERSONAL WELFARE WORKSPACE
    // ==================================================

    access(
        "/my-claims",
        P.CLAIMS,
    ),

    access(
        "/my-claim-approvals",
        P.APPROVALS,
    ),

    // ==================================================
    // PERSONAL NOTIFICATIONS
    // ==================================================

    access(
        "/my-notifications",
        P.NOTIFICATIONS,
    ),

    // ==================================================
    // NOTIFICATION ADMINISTRATION
    // ==================================================

    access(
        "/admin-notifications",
        A.NOTIFICATIONS,
    ),

    access(
        "/notification-templates",
        A.NOTIFICATIONS,
    ),

    access(
        "/notification-event-definitions",
        A.NOTIFICATIONS,
    ),

    access(
        "/notification-triggers",
        A.NOTIFICATIONS,
    ),

    access(
        "/notification-schedules",
        A.NOTIFICATIONS,
    ),

    access(
        "/notification-operations",
        A.NOTIFICATIONS,
    ),

    access(
        "/notification-events",
        A.NOTIFICATIONS,
    ),

    // ==================================================
    // MEETINGS
    // ==================================================

    access(
        "/meetings",
        A.MEETINGS,
    ),

    access(
        "/my-meetings",
        P.MEETINGS,
    ),

    access(
        "/my-meeting-minutes",
        P.MINUTES,
    ),

    // ==================================================
    // ELECTIONS
    // ==================================================

    access(
        "/elections",
        A.ELECTIONS,
    ),

    access(
        "/my-elections",
        P.ELECTIONS,
    ),

    // ==================================================
    // DASHBOARD ADMINISTRATION
    // ==================================================

    access(
        "/admin/dashboards",
        A.DASHBOARDS,
        "view-dashboards",
    ),
];

// ======================================================
// AUTHENTICATED BASE ROUTES
// ======================================================

// Do not lock users out of their account profile
// or dashboard because of missing module permissions.

export const AUTHENTICATED_BASE_ROUTES = [
    "/",
    "/profile",
] as const;

// ======================================================
// NORMALIZE PATH
// ======================================================

export function normalizeRoutePath(
    pathname: string,
): string {
    const path =
        pathname.split(/[?#]/)[0]
            .replace(/\/+$/, "");

    return path || "/";
}

// ======================================================
// MATCH ROUTE PREFIX
// ======================================================

export function matchesRoutePrefix(
    pathname: string,
    prefix: string,
): boolean {
    const normalized =
        normalizeRoutePath(pathname);

    if (prefix === "/") {
        return normalized === "/";
    }

    return (
        normalized === prefix ||
        normalized.startsWith(`${prefix}/`)
    );
}

// ======================================================
// AUTHENTICATED BASE ROUTE CHECK
// ======================================================

export function isAuthenticatedBaseRoute(
    pathname: string,
): boolean {
    return AUTHENTICATED_BASE_ROUTES.some(
        (prefix) =>
            matchesRoutePrefix(
                pathname,
                prefix,
            ),
    );
}

// ======================================================
// RESOLVE MOST SPECIFIC POLICY
// ======================================================

const SORTED_POLICIES = [
    ...ROUTE_ACCESS_POLICIES,
].sort(
    (first, second) =>
        second.prefix.length -
        first.prefix.length,
);

export function resolveRouteAccessPolicy(
    pathname: string,
): RouteAccessPolicy | undefined {
    return SORTED_POLICIES.find(
        (policy) =>
            matchesRoutePrefix(
                pathname,
                policy.prefix,
            ),
    );
}

// ======================================================
// CHECK ROUTE ACCESS
// ======================================================

export function canAccessRoute(
    pathname: string,

    hasPermission: (
        permission: string,
    ) => boolean,
): boolean {
    if (
        isAuthenticatedBaseRoute(pathname)
    ) {
        return true;
    }

    const policy =
        resolveRouteAccessPolicy(pathname);

    // Newly introduced routes must have an
    // explicit policy before becoming accessible.

    if (
        !policy ||
        policy.permissions.length === 0
    ) {
        return false;
    }

    return policy.mode === "ALL"

        ? policy.permissions.every(
            hasPermission,
        )

        : policy.permissions.some(
            hasPermission,
        );
}