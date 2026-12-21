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
// MODULE PERMISSION TYPE
// ======================================================

export type AdminModulePermission =
    typeof ADMIN_MODULES[
        keyof typeof ADMIN_MODULES
    ];

export type PersonalModulePermission =
    typeof PERSONAL_MODULES[
        keyof typeof PERSONAL_MODULES
    ];

export type ModulePermission =
    | AdminModulePermission
    | PersonalModulePermission;

// ======================================================
// MODULE GROUPS
// ======================================================

export const FINANCIAL_MODULE_PERMISSIONS = [
    ADMIN_MODULES.FINANCE,

    ADMIN_MODULES.CONTRIBUTIONS,

    ADMIN_MODULES.PAYMENTS,

    ADMIN_MODULES.PENALTIES,

    ADMIN_MODULES.RECEIPTS,

    ADMIN_MODULES.STATEMENTS,
] as const;

export const WELFARE_MODULE_PERMISSIONS = [
    ADMIN_MODULES.WELFARE,

    ADMIN_MODULES.WORKFLOWS,

    ADMIN_MODULES.CLAIMS,

    ADMIN_MODULES.DISBURSEMENTS,
] as const;

export const ADMIN_MODULE_PERMISSIONS =
    Object.values(ADMIN_MODULES);

export const PERSONAL_MODULE_PERMISSIONS =
    Object.values(PERSONAL_MODULES);