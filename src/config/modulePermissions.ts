import {
    REPORT_PERMISSION_ITEMS,
    REPORT_OPERATION_PERMISSIONS,
} from "./reportPermissions";

import type {
    ReportOperationPermission,
} from "./reportPermissions";
// ======================================================
// ADMINISTRATIVE MODULES
// ======================================================

export const ADMIN_MODULES = {
    USERS: "module.users.access",

    IMPORTS: "module.imports.access",

    MEMBERSHIP: "module.membership.access",

    ACCESS_CONTROL: "module.access-control.access",

    REGIONS: "module.regions.access",

    FINANCE: "module.finance.access",

    CONTRIBUTIONS: "module.contributions.access",

    PAYMENTS: "module.payments.access",

    PENALTIES: "module.penalties.access",

    RECEIPTS: "module.receipts.access",

    STATEMENTS: "module.statements.access",

    ORGANIZATION: "module.organization.access",

    WELFARE: "module.welfare.access",

    WORKFLOWS: "module.workflows.access",

    CLAIMS: "module.claims.access",

    DISBURSEMENTS: "module.disbursements.access",

    NOTIFICATIONS: "module.notifications.access",

    MEETINGS: "module.meetings.access",

    ELECTIONS: "module.elections.access",

    DASHBOARDS: "module.dashboards.access",
    REPORTS: "module.reports.access",
} as const;

// ======================================================
// PERSONAL MODULES
// ======================================================

export const PERSONAL_MODULES = {
    PROFILE: "module.self.profile.access",

    CONTRIBUTIONS: "module.self.contributions.access",

    PAYMENTS: "module.self.payments.access",

    PENALTIES: "module.self.penalties.access",

    RECEIPTS: "module.self.receipts.access",

    STATEMENT: "module.self.statement.access",

    CLAIMS: "module.self.claims.access",

    NOTIFICATIONS: "module.self.notifications.access",

    MEETINGS: "module.self.meetings.access",

    MINUTES: "module.self.minutes.access",

    ELECTIONS: "module.self.elections.access",

    APPROVALS: "module.self.approvals.access",
} as const;

// ======================================================
// GRANULAR SUBMODULES
// ======================================================

export const SUBMODULE_PERMISSIONS = {
    ROLES: "module.access-control.roles.access",

    PERMISSIONS: "module.access-control.permissions.access",

    CONTRIBUTION_PLANS: "module.contributions.plans.access",

    CONTRIBUTION_RULES: "module.contributions.rules.access",

    CONTRIBUTION_PERIODS: "module.contributions.periods.access",

    MEMBER_CONTRIBUTIONS: "module.contributions.members.access",

    PAYMENT_PROVIDERS: "module.payments.providers.access",

    PAYMENT_RECORDS: "module.payments.records.access",

    PENALTY_RULES: "module.penalties.rules.access",

    PENALTY_RECORDS: "module.penalties.records.access",

    PENALTY_ADJUSTMENTS: "module.penalties.adjustments.access",

    ORGANIZATION_POSITIONS: "module.organization.positions.access",

    ORGANIZATION_ASSIGNMENTS: "module.organization.assignments.access",

    RESOLVE_APPROVERS: "module.organization.resolve-approvers.access",

    NOTIFICATION_RECORDS: "module.notifications.records.access",

    NOTIFICATION_TEMPLATES: "module.notifications.templates.access",

    NOTIFICATION_EVENT_DEFINITIONS: "module.notifications.event-definitions.access",

    NOTIFICATION_TRIGGERS: "module.notifications.triggers.access",

    NOTIFICATION_SCHEDULES: "module.notifications.schedules.access",

    NOTIFICATION_OPERATIONS: "module.notifications.operations.access",

    NOTIFICATION_EVENTS: "module.notifications.events.access",
} as const;

// ======================================================
// TYPES
// ======================================================

export type AdminModulePermission =
    typeof ADMIN_MODULES[keyof typeof ADMIN_MODULES];

export type PersonalModulePermission =
    typeof PERSONAL_MODULES[keyof typeof PERSONAL_MODULES];

export type SubmodulePermission =
    typeof SUBMODULE_PERMISSIONS[keyof typeof SUBMODULE_PERMISSIONS];

export type ModulePermission =
    | AdminModulePermission
    | PersonalModulePermission
    | SubmodulePermission
     | ReportOperationPermission;

export interface ModulePermissionNode {
    permission: ModulePermission;

    label: string;

    children?: readonly ModulePermissionNode[];
}

// ======================================================
// ALIASES
// ======================================================

const A = ADMIN_MODULES;

const P = PERSONAL_MODULES;

const S = SUBMODULE_PERMISSIONS;

// ======================================================
// ADMINISTRATIVE PERMISSION HIERARCHY
// ======================================================

export const ADMIN_MODULE_TREE: readonly ModulePermissionNode[] = [
    {
        permission: A.USERS,
        label: "User Management",
    },

    {
        permission: A.IMPORTS,
        label: "Import Management",
    },

    {
        permission: A.MEMBERSHIP,
        label: "Membership Management",
    },

    {
        permission: A.REGIONS,
        label: "Region Management",
    },

    {
        permission: A.ACCESS_CONTROL,

        label: "Access Control",

        children: [
            {
                permission: S.ROLES,
                label: "Roles",
            },
            {
                permission: S.PERMISSIONS,
                label: "Permissions",
            },
        ],
    },

    {
        permission: A.FINANCE,

        label: "Financial Management",

        children: [
            {
                permission: A.CONTRIBUTIONS,

                label: "Contributions",

                children: [
                    {
                        permission: S.CONTRIBUTION_PLANS,
                        label: "Contribution Plans",
                    },
                    {
                        permission: S.CONTRIBUTION_RULES,
                        label: "Contribution Rules",
                    },
                    {
                        permission: S.CONTRIBUTION_PERIODS,
                        label: "Contribution Periods",
                    },
                    {
                        permission: S.MEMBER_CONTRIBUTIONS,
                        label: "Member Contributions",
                    },
                ],
            },

            {
                permission: A.PAYMENTS,

                label: "Payments",

                children: [
                    {
                        permission: S.PAYMENT_PROVIDERS,
                        label: "Payment Providers",
                    },
                    {
                        permission: S.PAYMENT_RECORDS,
                        label: "Payment Records",
                    },
                ],
            },

            {
                permission: A.PENALTIES,

                label: "Penalties",

                children: [
                    {
                        permission: S.PENALTY_RULES,
                        label: "Penalty Rules",
                    },
                    {
                        permission: S.PENALTY_RECORDS,
                        label: "Penalty Records",
                    },
                    {
                        permission: S.PENALTY_ADJUSTMENTS,
                        label: "Penalty Adjustments",
                    },
                ],
            },

            {
                permission: A.RECEIPTS,
                label: "Receipts",
            },

            {
                permission: A.STATEMENTS,
                label: "Member Statements",
            },
        ],
    },

    {
        permission: A.ORGANIZATION,

        label: "Organization Management",

        children: [
            {
                permission: S.ORGANIZATION_POSITIONS,
                label: "Organization Positions",
            },
            {
                permission: S.ORGANIZATION_ASSIGNMENTS,
                label: "Organization Assignments",
            },
            {
                permission: S.RESOLVE_APPROVERS,
                label: "Resolve Approvers",
            },
        ],
    },

    {
        permission: A.WELFARE,

        label: "Welfare Management",

        children: [
            {
                permission: A.WORKFLOWS,
                label: "Approval Workflows",
            },
            {
                permission: A.CLAIMS,
                label: "Manage Claims",
            },
            {
                permission: A.DISBURSEMENTS,
                label: "Claim Disbursements",
            },
        ],
    },

    {
        permission: A.NOTIFICATIONS,

        label: "Notification Management",

        children: [
            {
                permission: S.NOTIFICATION_RECORDS,
                label: "Notifications",
            },
            {
                permission: S.NOTIFICATION_TEMPLATES,
                label: "Notification Templates",
            },
            {
                permission: S.NOTIFICATION_EVENT_DEFINITIONS,
                label: "Event Definitions",
            },
            {
                permission: S.NOTIFICATION_TRIGGERS,
                label: "Notification Triggers",
            },
            {
                permission: S.NOTIFICATION_SCHEDULES,
                label: "Notification Schedules",
            },
            {
                permission: S.NOTIFICATION_OPERATIONS,
                label: "Notification Operations",
            },
            {
                permission: S.NOTIFICATION_EVENTS,
                label: "Notification Events",
            },
        ],
    },

    {
        permission: A.MEETINGS,
        label: "Meeting Management",
    },

    {
        permission: A.ELECTIONS,
        label: "Election Management",
    },

    {
        permission: A.DASHBOARDS,
        label: "Dashboard Management",
    },
    // ======================================================
// REPORT MANAGEMENT
// ======================================================

{
    permission: A.REPORTS,

    label: "Report Management",

    children: REPORT_PERMISSION_ITEMS,
},
];

// ======================================================
// PERSONAL PERMISSION HIERARCHY
// ======================================================

export const PERSONAL_MODULE_TREE: readonly ModulePermissionNode[] = [
    {
        permission: P.PROFILE,
        label: "My Profile",
    },
    {
        permission: P.CONTRIBUTIONS,
        label: "My Contributions",
    },
    {
        permission: P.PAYMENTS,
        label: "My Payments",
    },
    {
        permission: P.PENALTIES,
        label: "My Penalties",
    },
    {
        permission: P.RECEIPTS,
        label: "My Receipts",
    },
    {
        permission: P.STATEMENT,
        label: "My Statement",
    },
    {
        permission: P.CLAIMS,
        label: "My Claims",
    },
    {
        permission: P.NOTIFICATIONS,
        label: "My Notifications",
    },
    {
        permission: P.MEETINGS,
        label: "My Meetings",
    },
    {
        permission: P.MINUTES,
        label: "Meeting Minutes",
    },
    {
        permission: P.ELECTIONS,
        label: "My Elections",
    },
    {
        permission: P.APPROVALS,
        label: "My Pending Approvals",
    },
];

// ======================================================
// PARENT RELATIONSHIP INDEX
// ======================================================

const parentMap = new Map<
    ModulePermission,
    ModulePermission
>();

function indexParents(
    nodes: readonly ModulePermissionNode[],

    parent?: ModulePermission,
) {
    for (const node of nodes) {
        if (parent) {
            parentMap.set(
                node.permission,
                parent,
            );
        }

        if (node.children) {
            indexParents(
                node.children,
                node.permission,
            );
        }
    }
}

indexParents(ADMIN_MODULE_TREE);

indexParents(PERSONAL_MODULE_TREE);

// ======================================================
// RESOLVE REQUIRED ANCESTORS
// ======================================================

export function getModuleAncestors(
    permission: ModulePermission,
): ModulePermission[] {
    const ancestors: ModulePermission[] = [];

    const visited = new Set<ModulePermission>();

    let current = parentMap.get(permission);

    while (current) {
        if (visited.has(current)) {
            throw new Error(
                "Circular module permission hierarchy.",
            );
        }

        visited.add(current);

        ancestors.unshift(current);

        current = parentMap.get(current);
    }

    return ancestors;
}

// ======================================================
// RESOLVE EFFECTIVE MODULE REQUIREMENTS
// ======================================================

export function getModuleRequirements(
    permission: ModulePermission,
): ModulePermission[] {
    return [
        ...getModuleAncestors(permission),

        permission,
    ];
}

// ======================================================
// CHECK EFFECTIVE MODULE ACCESS
// ======================================================

export function hasEffectiveModuleAccess(
    permission: ModulePermission,

    hasPermission: (
        permission: string,
    ) => boolean,
): boolean {
    return getModuleRequirements(
        permission,
    ).every(hasPermission);
}

// ======================================================
// COLLECT DESCENDANTS
// ======================================================

export function collectModulePermissions(
    node: ModulePermissionNode,
): ModulePermission[] {
    return [
        node.permission,

        ...(node.children ?? []).flatMap(
            collectModulePermissions,
        ),
    ];
}

// ======================================================
// COMPATIBILITY EXPORTS
// ======================================================

export const FINANCIAL_MODULE_PERMISSIONS = [
    A.FINANCE,

    A.CONTRIBUTIONS,

    A.PAYMENTS,

    A.PENALTIES,

    A.RECEIPTS,

    A.STATEMENTS,
] as const;

export const WELFARE_MODULE_PERMISSIONS = [
    A.WELFARE,

    A.WORKFLOWS,

    A.CLAIMS,

    A.DISBURSEMENTS,
] as const;

export const ADMIN_MODULE_PERMISSIONS = Object.values(
    ADMIN_MODULES,
);

export const PERSONAL_MODULE_PERMISSIONS = Object.values(
    PERSONAL_MODULES,
);

export const ALL_MODULE_PERMISSIONS:
    readonly ModulePermission[] = [
        ...Object.values(ADMIN_MODULES),

        ...Object.values(PERSONAL_MODULES),

        ...Object.values(SUBMODULE_PERMISSIONS),

        ...REPORT_OPERATION_PERMISSIONS,
    ];