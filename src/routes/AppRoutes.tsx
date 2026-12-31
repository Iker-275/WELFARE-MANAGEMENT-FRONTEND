import AccountSetupComplete from "../pages/AuthPages/AccountSetupComplete";
import AccountSetupRequest from "../pages/AuthPages/AccountSetupRequest";
import { Routes, Route, BrowserRouter as Router } from "react-router-dom";
import AppLayout from "../layout/AppLayout"
import Home from "../pages/Dashboard/Home";
import NotFound from "../pages/OtherPage/NotFound";
import SignIn from "../pages/AuthPages/SignIn"
import SignUp from "../pages/AuthPages/SignUp"
import Roles from "../pages/RolesPages/Roles";
import CreateRole from "../pages/RolesPages/CreateRoles";
import UpdateRole from "../pages/RolesPages/UpdateRoles";
import VerifyOtp from "../pages/AuthPages/OTP";
import ResetPassword from "../pages/AuthPages/ResetPassword";
import ForgotPassword from "../pages/AuthPages/Forgot";
import CreatePermission from "../pages/PermissionPages/CreatePermission";
import PermissionsPage from "../pages/PermissionPages/PermissionsPage";
import RolePermissionsPage from "../pages/RolesPages/RolePermissionsPage";
import CreateRegion from "../pages/RegionPages/CreateRegion";
import RegionsPage from "../pages/RegionPages/RegionPages";
import UpdateRegion from "../pages/RegionPages/UpdateRegion";
import ProtectedRoute from "../pages/ProtectedRoute";
import UpdatePermission from "../pages/PermissionPages/UpdatePermission";
import Members from "../pages/MemberPages/Members";
import CreateMember from "../pages/MemberPages/CreateMember";
import UpdateMember from "../pages/MemberPages/UpdateMember";
import MemberProfile from "../pages/MemberPages/MemberProfile";
import CreateEmployment from "../pages/MemberPages/CreateEmployment";
import UpdateEmployment from "../pages/MemberPages/UpdateEmployment";
import CreateNextOfKin from "../pages/MemberPages/CreateNextOfKin";
import UpdateNextOfKin from "../pages/MemberPages/UpdateNextOfKin";
import CreateDependant from "../pages/MemberPages/CreateDependant";
import UpdateDependant from "../pages/MemberPages/UpdateDependant";
import UpdateMyDependant from "../pages/ProfilePages/UpdateMyDependant";
import CreateMyDependant from "../pages/ProfilePages/CreateMyDependant";
import UpdateMyNextOfKin from "../pages/ProfilePages/UpdateMyNextOfKin";
import CreateMyNextOfKin from "../pages/ProfilePages/CreateMyNextOfKin";
import UpdateMyEmployment from "../pages/ProfilePages/UpdateMyEmployment";
import CreateMyEmployment from "../pages/ProfilePages/CreateMyEmployment";
import UpdateMyProfile from "../pages/ProfilePages/UpdateMyProfile";
import MyProfile from "../pages/ProfilePages/MyProfile";
import RegionMembers from "../pages/RegionPages/RegionMembers";
import Users from "../pages/UserPages/Users";
import UserDetails from "../pages/UserPages/UserDetails";
import UpdateUser from "../pages/UserPages/UpdateUsers";
import ImportErrors from "../pages/ImportPages/ImportErrors";
import ImportDetails from "../pages/ImportPages/ImportDetails";
import Imports from "../pages/ImportPages/Imports";
import CreateContributionPlan from "../pages/ContributionPlanPages/CreateContributionPlan";
import UpdateContributionPlan from "../pages/ContributionPlanPages/UpdateContributionPlan";
import ContributionPlans from "../pages/ContributionPlanPages/ContributionPlans";
import CreateContributionRulePage from "../pages/ContributionRulePages/CreateContributionRule";
import EditContributionRulePage from "../pages/ContributionRulePages/UpdateContributionRule";
import ContributionRulesPage from "../pages/ContributionRulePages/ContributionRules";
import ContributionPeriodsPage from "../pages/ContributionPeriodPages/ContributionPeriodsPage";
import GenerateContributionPeriodPage from "../pages/ContributionPeriodPages/GenerateContributionPeriodPage";
import GenerateContributionPeriodsBatchPage from "../pages/ContributionPeriodPages/GenerateContributionPeriodsBatchPage";
import MemberContributionsPage from "../pages/MemberContributionPages/MemberContributionsPage";
import GenerateMemberContributionPage from "../pages/MemberContributionPages/GenerateMemberContributionPage";
import GenerateBulkMemberContributionsPage from "../pages/MemberContributionPages/GenerateBulkMemberContributionsPage";
import CreatePaymentProviderPage from "../pages/PaymentProviderPages/CreatePaymentProviderPage";
import PaymentProvidersPage from "../pages/PaymentProviderPages/PaymentProvidersPage";
import MemberPaymentsPage from "../pages/Payments/Member/MemberPaymentsPage";
import CreateMemberPaymentPage from "../pages/Payments/Member/CreateMemberPaymentPage";
import MemberPaymentDetailsPage from "../pages/Payments/Member/MemberPaymentDetailsPage";
import AdminPaymentsPage from "../pages/Payments/Admin/PaymentsPage";
import CreateAdminPaymentPage from "../pages/Payments/Admin/CreatePaymentPage";
import AdminPaymentDetailsPage from "../pages/Payments/Admin/PaymentDetailsPage";
import MyContributionsPage from "../pages/MemberContributionPages/MEMBER/MyContributionsPage";
import PenaltyRulePage from "../pages/PenaltyRulePages/PenaltyRulePage";
import PenaltyRuleCreate from "../pages/PenaltyRulePages/PenaltyRuleCreate";
import PenaltyRuleDetails from "../pages/PenaltyRulePages/PenaltyRuleDetails";
import AdminPenaltiesPage from "../pages/PenaltiesPages/ADMIN/PenaltiesPage";
import MyPenaltiesPage from "../pages/PenaltiesPages/MEMBER/MyPenaltiesPage";
import CreatePenaltyPage from "../pages/PenaltiesPages/ADMIN/CreatePenaltyPage";
import PenaltyDetailsPage from "../pages/PenaltiesPages/ADMIN/PenaltyDetailsPage";
import CreatePenaltyAdjustmentPage from "../pages/PenaltyAdjustmentPages/CreatePenaltyAdjustmentPage";
import PenaltyAdjustmentPage from "../pages/PenaltyAdjustmentPages/PenaltyAdjustmentPage";
import PenaltyAdjustmentDetailsPage from "../pages/PenaltyAdjustmentPages/PenaltyAdjustmentDetailsPage";
import ReceiptsPage from "../pages/ReceiptPages/ReceiptsPage";
import ReceiptDetailPage from "../pages/ReceiptPages/ReceiptDetailPage";
import AdminMemberStatementPage from "../pages/MemberStatementPages/AdminMemberStatementPage";
import MyMemberStatementPage from "../pages/MemberStatementPages/MyMemberStatementPage";
import OrganizationPositionsPage
    from "../pages/OrganizationPositionPages/OrganizationPositionsPage";
import CreateOrganizationPosition
    from "../pages/OrganizationPositionPages/CreateOrganizationPosition";
import UpdateOrganizationPosition
    from "../pages/OrganizationPositionPages/UpdateOrganizationPosition";
import OrganizationPositionDetails
    from "../pages/OrganizationPositionPages/OrganizationPositionDetails";
import OrganizationAssignmentsPage
    from "../pages/OrganizationAssignmentPages/OrganizationAssignmentsPage";
import CreateOrganizationAssignment
    from "../pages/OrganizationAssignmentPages/CreateOrganizationAssignment";
import UpdateOrganizationAssignment
    from "../pages/OrganizationAssignmentPages/UpdateOrganizationAssignment";
import OrganizationAssignmentDetails
    from "../pages/OrganizationAssignmentPages/OrganizationAssignmentDetails";
import OrganizationApproverResolutionPage
    from "../pages/OrganizationAssignmentPages/OrganizationApproverResolutionPage";
import WelfareWorkflowsPage from "../pages/WelfareWorkflowPages/WelfareWorkflowsPage";
import CreateWelfareWorkflow from "../pages/WelfareWorkflowPages/CreateWelfareWorkflow";
import UpdateWelfareWorkflow from "../pages/WelfareWorkflowPages/UpdateWelfareWorkflow";
import WelfareWorkflowDetails from "../pages/WelfareWorkflowPages/WelfareWorkflowDetails";
import WelfareWorkflowBuilderPage from "../pages/WelfareWorkflowPages/WelfareWorkflowBuilderPage";
import MyClaimsPage from
    "../pages/WelfareClaimPages/MyClaimsPage";
import CreateWelfareClaim from
    "../pages/WelfareClaimPages/CreateWelfareClaim";
import UpdateWelfareClaim from
    "../pages/WelfareClaimPages/UpdateWelfareClaim";
import MyClaimDetailsPage from
    "../pages/WelfareClaimPages/MyClaimDetailsPage";
import AdminClaimsPage from
    "../pages/WelfareClaimPages/AdminClaimsPage";
import AdminClaimDetailsPage from
    "../pages/WelfareClaimPages/AdminClaimDetailsPage";
import MyPendingClaimApprovalsPage from
    "../pages/WelfareClaimApprovalPages/MyPendingClaimApprovalsPage";
import ReviewClaimApprovalPage from
    "../pages/WelfareClaimApprovalPages/ReviewClaimApprovalPage";
import ClaimApprovalHistoryPage from
    "../pages/WelfareClaimApprovalPages/ClaimApprovalHistoryPage";
import PendingWelfareDisbursementsPage from
    "../pages/WelfareClaimDisbursementPages/PendingWelfareDisbursementsPage";
import WelfareDisbursementDetailsPage from
    "../pages/WelfareClaimDisbursementPages/WelfareDisbursementDetailsPage";
import MyClaimDisbursementsPage from
    "../pages/WelfareClaimDisbursementPages/MyClaimDisbursementsPage";
import MyNotificationsPage from
    "../pages/NotificationPages/MyNotificationsPage";
import MyNotificationDetailsPage from
    "../pages/NotificationPages/MyNotificationDetailsPage";
import NotificationsPage from
    "../pages/NotificationPages/NotificationsPage";
import CreateNotification from
    "../pages/NotificationPages/CreateNotification";
import AdminNotificationDetailsPage from
    "../pages/NotificationPages/AdminNotificationDetailsPage";
import NotificationTemplatesPage from
    "../pages/NotificationTemplatePages/NotificationTemplatesPage";
import CreateNotificationTemplate from
    "../pages/NotificationTemplatePages/CreateNotificationTemplate";
import UpdateNotificationTemplate from
    "../pages/NotificationTemplatePages/UpdateNotificationTemplate";
import NotificationTemplateDetailsPage from
    "../pages/NotificationTemplatePages/NotificationTemplateDetailsPage";
import NotificationTemplateBuilderPage from
    "../pages/NotificationTemplatePages/NotificationTemplateBuilderPage";
import NotificationEventDefinitionsPage from
    "../pages/NotificationEventDefinitionPages/NotificationEventDefinitionsPage";
import NotificationTriggersPage from
    "../pages/NotificationTriggerPages/NotificationTriggersPage";
import NotificationTriggerDetailsPage from
    "../pages/NotificationTriggerPages/NotificationTriggerDetailsPage";
import NotificationTriggerBuilderPage from
    "../pages/NotificationTriggerPages/NotificationTriggerBuilderPage";
import NotificationSchedulesPage from
    "../pages/NotificationSchedulePages/NotificationSchedulesPage";
import CreateNotificationSchedulePage from
    "../pages/NotificationSchedulePages/CreateNotificationSchedulePage";
import NotificationScheduleDetailsPage from
    "../pages/NotificationSchedulePages/NotificationScheduleDetailsPage";
import NotificationScheduleBuilderPage from
    "../pages/NotificationSchedulePages/NotificationScheduleBuilderPage";
import NotificationScheduleExecutionDetailsPage from
    "../pages/NotificationSchedulePages/NotificationScheduleExecutionDetailsPage";
import NotificationOperationsDashboardPage from
    "../pages/NotificationMonitoringPages/NotificationOperationsDashboardPage";
import NotificationEventsPage from
    "../pages/NotificationMonitoringPages/NotificationEventsPage";
import NotificationEventDetailsPage from
    "../pages/NotificationMonitoringPages/NotificationEventDetailsPage";
import NotificationTriggerExecutionsPage from
    "../pages/NotificationMonitoringPages/NotificationTriggerExecutionsPage";
import NotificationTriggerExecutionDetailsPage from
    "../pages/NotificationMonitoringPages/NotificationTriggerExecutionDetailsPage";
import {
    Outlet,
} from "react-router-dom";
import {
    MeetingProvider,
} from "../context/MeetingContext";
import MeetingsPage
    from "../pages/MeetingPages/MeetingsPage";
import CreateMeetingPage
    from "../pages/MeetingPages/CreateMeetingPage";
import UpdateMeetingPage
    from "../pages/MeetingPages/UpdateMeetingPage";
import MeetingDetailsPage
    from "../pages/MeetingPages/MeetingDetailsPage";
import MyMeetingsPage
    from "../pages/MemberMeetingPages/MyMeetingsPage";
import MyMeetingDetailsPage
    from "../pages/MemberMeetingPages/MyMeetingDetailsPage";
import MemberMinutesPage
    from "../pages/MemberMeetingPages/MemberMinutesPage";
import MemberMinutesDetailsPage
    from "../pages/MemberMeetingPages/MemberMinutesDetailsPage";
import ElectionsPage
    from "../pages/ElectionPages/ElectionsPage";
import CreateElectionPage
    from "../pages/ElectionPages/CreateElectionPage";
import UpdateElectionPage
    from "../pages/ElectionPages/UpdateElectionPage";
import ElectionDetailsPage
    from "../pages/ElectionPages/ElectionDetailsPage";
import MyElectionsPage
    from "../pages/MemberElectionPages/MyElectionsPage";
import MyElectionDetailsPage
    from "../pages/MemberElectionPages/MyElectionDetailsPage";
import MemberElectionBallotPage
    from "../pages/MemberElectionPages/MemberElectionBallotPage";
import MemberElectionResultsPage
    from "../pages/MemberElectionPages/MemberElectionResultsPage";
import DashboardsPage
    from "../pages/DashboardAdminPages/DashboardsPage";
import DashboardDetailsPage
    from "../pages/DashboardAdminPages/DashboardDetailsPage";

import BranchesPage
    from "../pages/RegionPages/BranchesPage";

import ChaptersPage
    from "../pages/RegionPages/ChaptersPage";

import CountiesPage
    from "../pages/RegionPages/CountiesPage";

import GroupsPage
    from "../pages/RegionPages/GroupsPage";
import RouteAccessGuard from "../components/auth/RouteAccessGuard";
import ReportCentrePage
    from "../pages/ReportPages/ReportCentrePage";

import ReportDetailsPage
    from "../pages/ReportPages/ReportDetailsPage";

// ======================================================
// APPLICATION ROUTES
// ======================================================

const AppRoutes = () => {
    return (
        <Router>
            <Routes>

                <Route element={<ProtectedRoute />}>
                    <Route element={<AppLayout />}>
                        <Route element={<RouteAccessGuard />}>

                            <Route
                                path="/"
                                element={<Home />}
                            />
                            <Route
                                path="/roles"
                                element={<Roles />}
                            />
                            <Route
                                path="/roles/create"
                                element={<CreateRole />}
                            />
                            <Route
                                path="/roles/edit/:id"
                                element={<UpdateRole />}
                            />
                            <Route
                                path="/roles/:id/permissions"
                                element={<RolePermissionsPage />}
                            />
                            <Route
                                path="/permissions"
                                element={<PermissionsPage />}
                            />
                            <Route
                                path="/permissions/create"
                                element={<CreatePermission />}
                            />
                            <Route
                                path="/permissions/edit/:id"
                                element={<UpdatePermission />}
                            />

                            {/* <Route
                                path="/regions"
                                element={<RegionsPage />}
                            />
                            <Route
                                path="/regions/create"
                                element={<CreateRegion />}
                            />
                            <Route
                                path="/regions/edit/:id"
                                element={<UpdateRegion />}
                            /> */}

                            {/* ================================================== */}
                            {/* REGION AND ORGANIZATION MANAGEMENT */}
                            {/* ================================================== */}

                            <Route
                                path="/regions"
                                element={<RegionsPage />}
                            />

                            <Route
                                path="/regions/create"
                                element={<CreateRegion />}
                            />

                            <Route
                                path="/regions/edit/:id"
                                element={<UpdateRegion />}
                            />

                            <Route
                                path="/regions/:regionId/members"
                                element={<RegionMembers />}
                            />

                            <Route
                                path="/regions/branches"
                                element={<BranchesPage />}
                            />

                            <Route
                                path="/regions/chapters"
                                element={<ChaptersPage />}
                            />

                            <Route
                                path="/regions/counties"
                                element={<CountiesPage />}
                            />

                            <Route
                                path="/regions/groups"
                                element={<GroupsPage />}
                            />
                            <Route
                                path="/regions/:regionId/members"
                                element={<RegionMembers />}
                            />
                            <Route
                                path="/members"
                                element={<Members />}
                            />
                            <Route
                                path="/members/create"
                                element={<CreateMember />}
                            />
                            <Route
                                path="/members/:memberId"
                                element={<MemberProfile />}
                            />
                            <Route
                                path="/members/:memberId/employment/create"
                                element={<CreateEmployment />}
                            />
                            <Route
                                path="/members/:memberId/employment/edit/:employmentId"
                                element={<UpdateEmployment />}
                            />
                            <Route
                                path="/members/:memberId/next-of-kin/create"
                                element={<CreateNextOfKin />}
                            />
                            <Route
                                path="/members/:memberId/next-of-kin/edit/:nextOfKinId"
                                element={<UpdateNextOfKin />}
                            />
                            <Route
                                path="/members/:memberId/dependants/create"
                                element={<CreateDependant />}
                            />
                            <Route
                                path="/members/:memberId/dependants/edit/:dependantId"
                                element={<UpdateDependant />}
                            />
                            <Route
                                path="/members/edit/:memberId"
                                element={<UpdateMember />}
                            />
                            <Route
                                path="/profile"
                                element={<MyProfile />}
                            />
                            <Route
                                path="/profile/edit"
                                element={<UpdateMyProfile />}
                            />
                            <Route
                                path="/profile/employment/create"
                                element={<CreateMyEmployment />}
                            />
                            <Route
                                path="/profile/employment/edit"
                                element={<UpdateMyEmployment />}
                            />
                            <Route
                                path="/profile/next-of-kin/create"
                                element={<CreateMyNextOfKin />}
                            />
                            <Route
                                path="/profile/next-of-kin/edit"
                                element={<UpdateMyNextOfKin />}
                            />
                            <Route
                                path="/profile/dependants/create"
                                element={<CreateMyDependant />}
                            />
                            <Route
                                path="/profile/dependants/edit/:dependantId"
                                element={<UpdateMyDependant />}
                            />
                            <Route
                                path="/users"
                                element={<Users />}
                            />
                            <Route
                                path="/users/:userId"
                                element={<UserDetails />}
                            />
                            <Route
                                path="/users/edit/:userId"
                                element={<UpdateUser />}
                            />
                            <Route
                                path="/imports"
                                element={<Imports />}
                            />
                            <Route
                                path="/imports/:importId"
                                element={<ImportDetails />}
                            />
                            <Route
                                path="/imports/:importId/errors"
                                element={<ImportErrors />}
                            />
                            <Route
                                path="/contribution-plans/create"
                                element={<CreateContributionPlan />}
                            />
                            <Route
                                path="/contribution-plans/edit/:planId"
                                element={<UpdateContributionPlan />}
                            />
                            <Route
                                path="/contribution-plans"
                                element={<ContributionPlans />}
                            />
                            <Route
                                path="/contribution-rules/create"
                                element={<CreateContributionRulePage />}
                            />
                            <Route
                                path="/contribution-rules/edit/:ruleId"
                                element={<EditContributionRulePage />}
                            />
                            <Route
                                path="/contribution-rules"
                                element={<ContributionRulesPage />}
                            />
                            <Route
                                path="/contribution-periods"
                                element={<ContributionPeriodsPage />}
                            />
                            <Route
                                path="/contribution-periods/generate"
                                element={<GenerateContributionPeriodPage />}
                            />
                            <Route
                                path="/contribution-periods/generate-batch"
                                element={<GenerateContributionPeriodsBatchPage />}
                            />
                            <Route
                                path="/member-contributions"
                                element={<MemberContributionsPage />}
                            />
                            <Route
                                path="/my-contributions"
                                element={<MyContributionsPage />}
                            />
                            <Route
                                path="/member-contributions/generate"
                                element={<GenerateMemberContributionPage />}
                            />
                            <Route
                                path="/member-contributions/generate-bulk"
                                element={<GenerateBulkMemberContributionsPage />}
                            />
                            <Route
                                path="/payment-providers"
                                element={<PaymentProvidersPage />}
                            />
                            <Route
                                path="/payment-providers/create"
                                element={<CreatePaymentProviderPage />}
                            />
                            <Route
                                path="/member-payments"
                                element={<MemberPaymentsPage />}
                            />
                            <Route
                                path="/member-payments/:memberId/payments/create"
                                element={<CreateMemberPaymentPage />}
                            />
                            <Route
                                path="/member-payments/:memberId/payments/:paymentId"
                                element={<MemberPaymentDetailsPage />}
                            />
                            <Route
                                path="/payments"
                                element={<AdminPaymentsPage />}
                            />
                            <Route
                                path="/payments/create"
                                element={<CreateAdminPaymentPage />}
                            />
                            <Route
                                path="/payments/:paymentId"
                                element={<AdminPaymentDetailsPage />}
                            />
                            <Route
                                path="/penalty-rules"
                                element={<PenaltyRulePage />}
                            />
                            <Route
                                path="/penalty-rules/create"
                                element={<PenaltyRuleCreate />}
                            />
                            <Route
                                path="/penalty-rules/:penaltyRuleId"
                                element={<PenaltyRuleDetails />}
                            />
                            <Route
                                path="/penalties"
                                element={<AdminPenaltiesPage />}
                            />
                            <Route
                                path="/penalties/create"
                                element={<CreatePenaltyPage />}
                            />
                            <Route
                                path="/my-penalties"
                                element={<MyPenaltiesPage />}
                            />
                            <Route
                                path="/penalties/:id"
                                element={<PenaltyDetailsPage />}
                            />
                            <Route
                                path="/penalty-adjustments/create"
                                element={<CreatePenaltyAdjustmentPage />}
                            />
                            <Route
                                path="/penalty-adjustments"
                                element={<PenaltyAdjustmentPage />}
                            />
                            <Route
                                path="/penalty-adjustments/:id"
                                element={<PenaltyAdjustmentDetailsPage />}
                            />
                            <Route
                                path="/receipts"
                                element={<ReceiptsPage />}
                            />
                            <Route
                                path="/receipts/:id"
                                element={<ReceiptDetailPage />}
                            />
                            <Route
                                path="/member-statements"
                                element={<AdminMemberStatementPage />}
                            />
                            <Route
                                path="/my-statement"
                                element={<MyMemberStatementPage />}
                            />
                            <Route
                                path="/organization-positions"
                                element={<OrganizationPositionsPage />}
                            />
                            <Route
                                path="/organization-positions/create"
                                element={<CreateOrganizationPosition />}
                            />
                            <Route
                                path="/organization-positions/edit/:id"
                                element={<UpdateOrganizationPosition />}
                            />
                            <Route
                                path="/organization-positions/:id"
                                element={<OrganizationPositionDetails />}
                            />
                            <Route
                                path="/organization-assignments"
                                element={<OrganizationAssignmentsPage />}
                            />
                            <Route
                                path="/organization-assignments/create"
                                element={<CreateOrganizationAssignment />}
                            />
                            <Route
                                path="/organization-assignments/edit/:id"
                                element={<UpdateOrganizationAssignment />}
                            />
                            <Route
                                path="/organization-assignments/resolve"
                                element={<OrganizationApproverResolutionPage />}
                            />
                            <Route
                                path="/organization-assignments/:id"
                                element={<OrganizationAssignmentDetails />}
                            />
                            <Route
                                path="/welfare-workflows"
                                element={<WelfareWorkflowsPage />}
                            />
                            <Route
                                path="/welfare-workflows/create"
                                element={<CreateWelfareWorkflow />}
                            />
                            <Route
                                path="/welfare-workflows/edit/:workflowId"
                                element={<UpdateWelfareWorkflow />}
                            />
                            <Route
                                path="/welfare-workflows/:workflowId"
                                element={<WelfareWorkflowDetails />}
                            />
                            <Route
                                path="/welfare-workflow-versions/:versionId"
                                element={<WelfareWorkflowBuilderPage />}
                            />
                            <Route
                                path="/my-claims"
                                element={<MyClaimsPage />}
                            />
                            <Route
                                path="/my-claims/create"
                                element={<CreateWelfareClaim />}
                            />
                            <Route
                                path="/my-claims/edit/:claimId"
                                element={<UpdateWelfareClaim />}
                            />
                            <Route
                                path="/my-claims/:claimId"
                                element={<MyClaimDetailsPage />}
                            />
                            <Route
                                path="/admin-claims"
                                element={<AdminClaimsPage />}
                            />
                            <Route
                                path="/admin-claims/:claimId"
                                element={<AdminClaimDetailsPage />}
                            />
                            <Route
                                path="/admin-claims/:claimId/approval-history"
                                element={<ClaimApprovalHistoryPage />}
                            />
                            <Route
                                path="/my-claim-approvals"
                                element={<MyPendingClaimApprovalsPage />}
                            />
                            <Route
                                path="/my-claim-approvals/:claimId"
                                element={<ReviewClaimApprovalPage />}
                            />
                            <Route
                                path="/welfare-disbursements"
                                element={<PendingWelfareDisbursementsPage />}
                            />
                            <Route
                                path="/welfare-disbursements/:claimId"
                                element={<WelfareDisbursementDetailsPage />}
                            />
                            <Route
                                path="/my-claims/:claimId/disbursements"
                                element={<MyClaimDisbursementsPage />}
                            />
                            <Route
                                path="/my-notifications"
                                element={<MyNotificationsPage />}
                            />
                            <Route
                                path="/my-notifications/:notificationId"
                                element={<MyNotificationDetailsPage />}
                            />
                            <Route
                                path="/admin-notifications"
                                element={<NotificationsPage />}
                            />
                            <Route
                                path="/admin-notifications/create"
                                element={<CreateNotification />}
                            />
                            <Route
                                path="/admin-notifications/:notificationId"
                                element={<AdminNotificationDetailsPage />}
                            />
                            <Route
                                path="/notification-templates"
                                element={<NotificationTemplatesPage />}
                            />
                            <Route
                                path="/notification-templates/create"
                                element={<CreateNotificationTemplate />}
                            />
                            <Route
                                path="/notification-templates/:templateId/edit"
                                element={<UpdateNotificationTemplate />}
                            />
                            <Route
                                path="/notification-templates/:templateId"
                                element={<NotificationTemplateDetailsPage />}
                            />
                            <Route
                                path="/notification-templates/:templateId/versions/:versionId"
                                element={<NotificationTemplateBuilderPage />}
                            />
                            <Route
                                path="/notification-event-definitions"
                                element={<NotificationEventDefinitionsPage />}
                            />
                            <Route
                                path="/notification-triggers"
                                element={<NotificationTriggersPage />}
                            />
                            <Route
                                path="/notification-triggers/:triggerId"
                                element={<NotificationTriggerDetailsPage />}
                            />
                            <Route
                                path="/notification-triggers/:triggerId/versions/create"
                                element={<NotificationTriggerBuilderPage />}
                            />
                            <Route
                                path="/notification-triggers/:triggerId/versions/:versionId"
                                element={<NotificationTriggerBuilderPage />}
                            />
                            <Route
                                path="/notification-schedules"
                                element={<NotificationSchedulesPage />}
                            />
                            <Route
                                path="/notification-schedules/create"
                                element={<CreateNotificationSchedulePage />}
                            />
                            <Route
                                path="/notification-schedules/:scheduleId"
                                element={<NotificationScheduleDetailsPage />}
                            />
                            <Route
                                path="/notification-schedules/:scheduleId/versions/create"
                                element={<NotificationScheduleBuilderPage />}
                            />
                            <Route
                                path="/notification-schedules/:scheduleId/versions/:versionId"
                                element={<NotificationScheduleBuilderPage />}
                            />
                            <Route
                                path="/notification-schedules/:scheduleId/executions/:executionId"
                                element={<NotificationScheduleExecutionDetailsPage />}
                            />
                            <Route
                                path="/notification-operations"
                                element={<NotificationOperationsDashboardPage />}
                            />
                            <Route
                                path="/notification-events"
                                element={<NotificationEventsPage />}
                            />
                            <Route
                                path="/notification-events/:eventId"
                                element={<NotificationEventDetailsPage />}
                            />
                            <Route
                                path="/notification-triggers/:triggerId/executions"
                                element={<NotificationTriggerExecutionsPage />}
                            />
                            <Route
                                path="/notification-triggers/:triggerId/executions/:executionId"
                                element={<NotificationTriggerExecutionDetailsPage />}
                            />
                            <Route
                                path="/my-meetings"
                                element={<MyMeetingsPage />}
                            />
                            <Route
                                path="/my-meetings/:meetingId"
                                element={<MyMeetingDetailsPage />}
                            />
                            <Route
                                path="/my-meeting-minutes"
                                element={<MemberMinutesPage />}
                            />
                            <Route
                                path="/my-meeting-minutes/:meetingId"
                                element={<MemberMinutesDetailsPage />}
                            />
                            <Route
                                path="/elections"
                                element={<ElectionsPage />}
                            />
                            <Route
                                path="/elections/create"
                                element={<CreateElectionPage />}
                            />
                            <Route
                                path="/elections/:electionId/edit"
                                element={<UpdateElectionPage />}
                            />
                            <Route
                                path="/elections/:electionId"
                                element={<ElectionDetailsPage />}
                            />
                            <Route
                                path="/my-elections"
                                element={<MyElectionsPage />}
                            />
                            <Route
                                path="/my-elections/:electionId"
                                element={<MyElectionDetailsPage />}
                            />
                            <Route
                                path="/my-elections/:electionId/ballot"
                                element={<MemberElectionBallotPage />}
                            />
                            <Route
                                path="/my-elections/:electionId/results"
                                element={<MemberElectionResultsPage />}
                            />
                            <Route
                                path="/admin/dashboards"
                                element={<DashboardsPage />}
                            />
                            <Route
                                path="/admin/dashboards/:dashboardId"
                                element={<DashboardDetailsPage />}
                            />

                            {/* Meeting administration context */}
                            <Route
                                element={
                                    <MeetingProvider>
                                        <Outlet />
                                    </MeetingProvider>
                                }
                            >
                                <Route
                                    path="/meetings"
                                    element={<MeetingsPage />}
                                />
                                <Route
                                    path="/meetings/create"
                                    element={<CreateMeetingPage />}
                                />
                                <Route
                                    path="/meetings/edit/:meetingId"
                                    element={<UpdateMeetingPage />}
                                />
                                <Route
                                    path="/meetings/:meetingId"
                                    element={<MeetingDetailsPage />}
                                />
                            </Route>


                            {/* REPORTS */}

                            <Route
                                path="/reports"
                                element={<ReportCentrePage />}
                            />

                            <Route
                                path="/reports/:code"
                                element={<ReportDetailsPage />}
                            />
                        </Route>
                    </Route>
                </Route>

                {/* Public authentication routes */}
                <Route
                    path="/signin"
                    element={<SignIn />}
                />
                <Route
                    path="/signup"
                    element={<SignUp />}
                />
                <Route
                    path="/verify-otp"
                    element={<VerifyOtp />}
                />
                <Route
                    path="/forgot-password"
                    element={<ForgotPassword />}
                />
                <Route
                    path="/reset-password"
                    element={<ResetPassword />}
                />

                <Route
                    path="/account-setup"
                    element={<AccountSetupRequest />}
                />

                <Route
                    path="/account-setup/complete"
                    element={<AccountSetupComplete />}
                />

                <Route path="*" element={<NotFound />} />

            </Routes>
        </Router>
    );
};

export default AppRoutes;
