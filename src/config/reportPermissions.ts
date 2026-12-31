export const REPORT_PERMISSIONS = {
    ACCESS: "module.reports.access",

    READ: "report.read",

    GENERATE: "report.generate",

    DOWNLOAD: "report.download",

    GLOBAL_SCOPE: "report.scope.global",

    ORGANIZATION_SCOPE:
        "report.scope.organization",

    CONTRIBUTIONS:
        "report.contributions.read",

    PAYMENTS:
        "report.payments.read",

    PENALTIES:
        "report.penalties.read",

    CLAIMS:
        "report.claims.read",

    DISBURSEMENTS:
        "report.disbursements.read",

    RECEIPTS:
        "report.receipts.read",

    MEMBERSHIP:
        "report.membership.read",

    OUTSTANDING_CONTRIBUTIONS:
        "report.outstanding-contributions.read",

    OUTSTANDING_PENALTIES:
        "report.outstanding-penalties.read",

    PENDING_DISBURSEMENTS:
        "report.pending-disbursements.read",

    FINANCIAL_SUMMARY:
        "report.financial-summary.read",

    PAYMENT_RECONCILIATION:
        "report.payment-reconciliation.read",
} as const;

const P = REPORT_PERMISSIONS;

export const REPORT_PERMISSION_ITEMS = [
    {
        permission: P.READ,
        label: "View Reports",
    },
    {
        permission: P.GENERATE,
        label: "Generate Reports",
    },
    {
        permission: P.DOWNLOAD,
        label: "Download Reports",
    },
    {
        permission: P.GLOBAL_SCOPE,
        label: "Organization-wide Report Scope",
    },
    {
        permission: P.ORGANIZATION_SCOPE,
        label: "Assigned Organization Report Scope",
    },
    {
        permission: P.CONTRIBUTIONS,
        label: "Contributions Report",
    },
    {
        permission: P.PAYMENTS,
        label: "Payments Report",
    },
    {
        permission: P.PENALTIES,
        label: "Penalties Report",
    },
    {
        permission: P.RECEIPTS,
        label: "Receipts Report",
    },
    {
        permission: P.OUTSTANDING_CONTRIBUTIONS,
        label: "Outstanding Contributions Report",
    },
    {
        permission: P.OUTSTANDING_PENALTIES,
        label: "Outstanding Penalties Report",
    },
    {
        permission: P.FINANCIAL_SUMMARY,
        label: "Financial Summary Report",
    },
    {
        permission: P.PAYMENT_RECONCILIATION,
        label: "Payment Reconciliation Report",
    },
    {
        permission: P.CLAIMS,
        label: "Welfare Claims Report",
    },
    {
        permission: P.DISBURSEMENTS,
        label: "Disbursements Report",
    },
    {
        permission: P.PENDING_DISBURSEMENTS,
        label: "Pending Disbursements Report",
    },
    {
        permission: P.MEMBERSHIP,
        label: "Membership Report",
    },
] as const;

export type ReportOperationPermission =
    typeof REPORT_PERMISSION_ITEMS[number]["permission"];

export const REPORT_OPERATION_PERMISSIONS =
    REPORT_PERMISSION_ITEMS.map(
        (item) => item.permission,
    );

export const DELEGABLE_REPORT_PERMISSIONS:
    readonly string[] =
        REPORT_OPERATION_PERMISSIONS.filter(
            (permission) =>
                permission !== P.GLOBAL_SCOPE,
        );