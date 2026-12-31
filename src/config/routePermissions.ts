import {
    ADMIN_MODULES as A,

    PERSONAL_MODULES as P,

    SUBMODULE_PERMISSIONS as S,

    getModuleRequirements,

    type ModulePermission,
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
// HIERARCHICAL POLICY BUILDER
// ======================================================

function access(
    prefix: string,

    modulePermission: ModulePermission,

    ...operationPermissions: string[]
): RouteAccessPolicy {
    return {
        prefix,

        permissions: [
            ...new Set([
                ...getModuleRequirements(
                    modulePermission,
                ),

                ...operationPermissions,
            ]),
        ],

        mode: "ALL",
    };
}

// ======================================================
// ROUTE POLICIES
// ======================================================

export const ROUTE_ACCESS_POLICIES:
    readonly RouteAccessPolicy[] = [

    // IDENTITY

    access("/users", A.USERS),

    access("/imports", A.IMPORTS),

    access("/members", A.MEMBERSHIP),

    access("/regions", A.REGIONS),

    // ACCESS CONTROL

    access("/roles", S.ROLES),

    access("/permissions", S.PERMISSIONS),

    // CONTRIBUTIONS

    access(
        "/contribution-plans",
        S.CONTRIBUTION_PLANS,
    ),

    access(
        "/contribution-rules",
        S.CONTRIBUTION_RULES,
    ),

    access(
        "/contribution-periods",
        S.CONTRIBUTION_PERIODS,
    ),

    access(
        "/member-contributions",
        S.MEMBER_CONTRIBUTIONS,
    ),

    // PAYMENTS

    access(
        "/payment-providers",
        S.PAYMENT_PROVIDERS,
    ),

    access(
        "/payments",
        S.PAYMENT_RECORDS,
    ),

    // PENALTIES

    access(
        "/penalty-rules",
        S.PENALTY_RULES,
    ),

    access(
        "/penalties",
        S.PENALTY_RECORDS,
    ),

    access(
        "/penalty-adjustments",
        S.PENALTY_ADJUSTMENTS,
    ),

    // RECEIPTS AND STATEMENTS

    access(
        "/receipts",
        A.RECEIPTS,
    ),

    access(
        "/member-statements",
        A.STATEMENTS,
    ),

    // PERSONAL FINANCE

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

    // ORGANIZATION

    access(
        "/organization-positions",
        S.ORGANIZATION_POSITIONS,
    ),

    access(
        "/organization-assignments",
        S.ORGANIZATION_ASSIGNMENTS,
    ),

    access(
        "/organization-assignments/resolve",
        S.RESOLVE_APPROVERS,
    ),

    // WELFARE

    access(
        "/welfare-workflows",
        A.WORKFLOWS,
    ),

    access(
        "/welfare-workflow-versions",
        A.WORKFLOWS,
    ),

    access(
        "/admin-claims",
        A.CLAIMS,
    ),

    access(
        "/welfare-disbursements",
        A.DISBURSEMENTS,
    ),

    // PERSONAL WELFARE

    access(
        "/my-claims",
        P.CLAIMS,
    ),

    access(
        "/my-claim-approvals",
        P.APPROVALS,
    ),

    // PERSONAL NOTIFICATIONS

    access(
        "/my-notifications",
        P.NOTIFICATIONS,
    ),

    // NOTIFICATION MANAGEMENT

    access(
        "/admin-notifications",
        S.NOTIFICATION_RECORDS,
    ),

    access(
        "/notification-templates",
        S.NOTIFICATION_TEMPLATES,
    ),

    access(
        "/notification-event-definitions",
        S.NOTIFICATION_EVENT_DEFINITIONS,
    ),

    access(
        "/notification-triggers",
        S.NOTIFICATION_TRIGGERS,
    ),

    access(
        "/notification-schedules",
        S.NOTIFICATION_SCHEDULES,
    ),

    access(
        "/notification-operations",
        S.NOTIFICATION_OPERATIONS,
    ),

    access(
        "/notification-events",
        S.NOTIFICATION_EVENTS,
    ),

    // MEETINGS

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

    // ELECTIONS

    access(
        "/elections",
        A.ELECTIONS,
    ),

    access(
        "/my-elections",
        P.ELECTIONS,
    ),

    // DASHBOARDS

    access(
        "/admin/dashboards",
        A.DASHBOARDS,

        "view-dashboards",
    ),
    // REPORTS

access(
    "/reports",
    A.REPORTS,
    
),
];

// ======================================================
// AUTHENTICATED BASE ROUTES
// ======================================================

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
    const normalized = pathname
        .split(/[?#]/)[0]
        .replace(/\/+$/, "")
        .toLowerCase();

    return normalized || "/";
}

// ======================================================
// PREFIX MATCHING
// ======================================================

export function matchesRoutePrefix(
    pathname: string,

    prefix: string,
): boolean {
    const normalized = normalizeRoutePath(
        pathname,
    );

    const normalizedPrefix = normalizeRoutePath(
        prefix,
    );

    if (normalizedPrefix === "/") {
        return normalized === "/";
    }

    return (
        normalized === normalizedPrefix ||

        normalized.startsWith(
            `${normalizedPrefix}/`,
        )
    );
}

// ======================================================
// BASE ROUTE CHECK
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
// MOST SPECIFIC ROUTE POLICY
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
// EFFECTIVE ROUTE ACCESS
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

    const policy = resolveRouteAccessPolicy(
        pathname,
    );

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