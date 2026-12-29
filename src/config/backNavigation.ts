export interface BackNavigation {
    to: string;
    label: string;
}

const workspaceLabels: Record<string, string> = {
    "/roles": "Roles",
    "/permissions": "Permissions",
    "/users": "Users",
    "/members": "Members",
    "/regions": "Regions",
    "/imports": "Imports",

    "/contribution-plans": "Contribution Plans",
    "/contribution-rules": "Contribution Rules",
    "/contribution-periods": "Contribution Periods",
    "/member-contributions": "Member Contributions",

    "/payments": "Payments",
    "/payment-providers": "Payment Providers",

    "/penalty-rules": "Penalty Rules",
    "/penalties": "Penalties",
    "/penalty-adjustments": "Penalty Adjustments",

    "/receipts": "Receipts",
    "/member-statements": "Member Statements",

    "/my-contributions": "My Contributions",
    "/member-payments": "My Payments",
    "/my-penalties": "My Penalties",
    "/my-statement": "My Statement",

    "/organization-positions": "Organization Positions",
    "/organization-assignments": "Organization Assignments",

    "/welfare-workflows": "Welfare Workflows",
    "/welfare-workflow-versions": "Workflow Versions",
    "/admin-claims": "Claims",
    "/my-claims": "My Claims",
    "/my-claim-approvals": "My Claim Approvals",
    "/welfare-disbursements": "Disbursements",

    "/admin-notifications": "Notifications",
    "/my-notifications": "My Notifications",
    "/notification-templates": "Notification Templates",
    "/notification-event-definitions": "Event Definitions",
    "/notification-triggers": "Notification Triggers",
    "/notification-schedules": "Notification Schedules",
    "/notification-events": "Notification Events",
    "/notification-operations": "Notification Operations",

    "/meetings": "Meetings",
    "/my-meetings": "My Meetings",
    "/my-meeting-minutes": "My Meeting Minutes",

    "/elections": "Elections",
    "/my-elections": "My Elections",

    "/admin/dashboards": "Dashboards",
};

const workspaces = Object.entries(workspaceLabels)
    .sort(([first], [second]) =>
        second.length - first.length
    );

export function resolveBackNavigation(
    pathname: string,
): BackNavigation | null {

    const normalizedPath =
        pathname.replace(/\/+$/, "") || "/";

    for (const [workspace, label] of workspaces) {

        if (
            normalizedPath.startsWith(
                `${workspace}/`,
            )
        ) {
            return {
                to: workspace,
                label: `Back to ${label}`,
            };
        }
    }

    return null;
}