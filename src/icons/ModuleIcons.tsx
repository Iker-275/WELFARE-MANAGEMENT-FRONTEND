import {
    LayoutDashboard,
    CircleUserRound,
    UsersRound,
    FileUp,
    ContactRound,
    ShieldCheck,
    KeyRound,
    MapPin,
    HandCoins,
    WalletCards,
    TriangleAlert,
    PiggyBank,
    Wallet,
    CircleAlert,
    ReceiptText,
    FileChartColumn,
    FileText,
    HandHeart,
    Network,
    HeartHandshake,
    Bell,
    BellRing,
    CalendarCog,
    CalendarDays,
    ClipboardCheck,
    Vote,
    PanelsTopLeft,
    CalendarRange,
    CalendarPlus,
    CalendarClock,
    ListChecks,
    ClipboardList,
    CreditCard,
    Landmark,
    Settings2,
    BriefcaseBusiness,
    UserRoundCheck,
    Workflow,
    GitBranch,
    FileCheck,
    Banknote,
    Send,
    FileStack,
    Zap,
    Activity,
    Clock,
    ChartNoAxesCombined,
    UserRoundCog,
    Download,
FileSpreadsheet,
    type LucideIcon,
} from "lucide-react";

// ======================================================
// MODULE ICON REGISTRY
// ======================================================

export const ModuleIcons = {
    // GENERAL MANAGEMENT

    dashboard: LayoutDashboard,
    profile: CircleUserRound,
    users: UsersRound,
    imports: FileUp,
    members: ContactRound,
    roles: ShieldCheck,
    permissions: KeyRound,
    regions: MapPin,

    // FINANCIAL MANAGEMENT

    contributions: HandCoins,
    contributionPlans: ClipboardList,
    contributionRules: ListChecks,
    contributionPeriods: CalendarRange,
    memberContributions: UsersRound,

    payments: WalletCards,
    paymentProviders: Landmark,
    paymentRecords: CreditCard,

    penalties: TriangleAlert,
    penaltyRules: ListChecks,
    penaltyRecords: CircleAlert,
    penaltyAdjustments: Settings2,

    receipts: ReceiptText,
    memberStatements: FileChartColumn,

    // PERSONAL WORKSPACE

    myContributions: PiggyBank,
    myPayments: Wallet,
    myPenalties: CircleAlert,
    myReceipts: ReceiptText,
    myStatement: FileText,
    myClaims: HandHeart,
    myNotifications: Bell,
    myMeetings: CalendarDays,
    myMeetingMinutes: ClipboardList,
    myElections: Vote,
    myApprovals: ClipboardCheck,

    // ORGANIZATION MANAGEMENT

    organization: Network,
    organizationPositions: BriefcaseBusiness,
    organizationAssignments: UserRoundCog,
    resolveApprovers: UserRoundCheck,

    // WELFARE MANAGEMENT

    welfare: HeartHandshake,
    approvalWorkflows: Workflow,
    workflowVersions: GitBranch,
    pendingApprovals: ClipboardCheck,
    claims: FileCheck,
    disbursements: Banknote,

    // NOTIFICATION MANAGEMENT

    notifications: BellRing,
    notificationRecords: Bell,
    createNotification: Send,
    notificationTemplates: FileStack,
    eventDefinitions: Zap,
    notificationTriggers: GitBranch,
    notificationSchedules: CalendarClock,
    notificationEvents: Activity,
    notificationOperations: Settings2,

    // MEETING MANAGEMENT

    meetings: CalendarCog,
    allMeetings: CalendarRange,
    createMeeting: CalendarPlus,
    memberMeetings: CalendarDays,
    meetingMinutes: ClipboardList,
    meetingAttendance: UserRoundCheck,

    // ELECTION MANAGEMENT

    elections: ClipboardCheck,
    allElections: ClipboardList,
    createElection: FileCheck,
    memberElections: Vote,
    candidates: UsersRound,
    nominations: UserRoundCheck,
    electionResults: ChartNoAxesCombined,

    // DASHBOARD MANAGEMENT

    dashboardManagement: PanelsTopLeft,
    dashboardBuilder: Settings2,
    dashboardWidgets: LayoutDashboard,
    dashboardAnalytics: ChartNoAxesCombined,

    // REPORT MANAGEMENT

reports: FileChartColumn,
reportDetails: FileText,
reportAnalytics: ChartNoAxesCombined,
reportExport: Download,
reportExcel: FileSpreadsheet,
reportPdf: FileText,
reportCsv: FileSpreadsheet,

    // SHARED

    history: Clock,
    settings: Settings2,

} satisfies Record<string, LucideIcon>;

// ======================================================
// TYPES
// ======================================================

export type ModuleIconName = keyof typeof ModuleIcons;

type ModuleIconProps = {
    name: ModuleIconName;
    size?: number;
    strokeWidth?: number;
    className?: string;
};

// ======================================================
// REUSABLE MODULE ICON
// ======================================================

export function ModuleIcon({
    name,
    size = 22,
    strokeWidth = 1.7,
    className = "",
}: ModuleIconProps) {
    const Icon = ModuleIcons[name];

    return (
        <Icon
            size={size}
            strokeWidth={strokeWidth}
            className={`shrink-0 ${className}`}
            aria-hidden="true"
            focusable="false"
        />
    );
}

export default ModuleIcon;