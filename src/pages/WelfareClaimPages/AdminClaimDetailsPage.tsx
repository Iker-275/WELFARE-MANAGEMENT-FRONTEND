// import { useEffect } from "react";

// import {
//     Link,
//     useParams,
// } from "react-router-dom";

// import PageMeta from "../../components/common/PageMeta";
// import PageBreadcrumb from "../../components/common/PageBreadCrumb";
// import ComponentCard from "../../components/common/ComponentCard";

// import WelfareClaimInformation from
//     "../../components/customComponents/WelfareClaimInformation";

// import WelfareClaimAttachments from
//     "../../components/customComponents/WelfareClaimAttachments";

// import WelfareClaimApprovalHistory from
//     "../../components/customComponents/WelfareClaimApprovalHistory";

// import {
//     OrganizationFeedback,
//     organizationSecondaryButtonClass,
// } from "../../components/customComponents/OrganizationSharedComponents";

// import {
//     useWelfareClaim,
// } from "../../hooks/useWelfareClaim";

// export default function AdminClaimDetailsPage() {
//     const { claimId } = useParams<{
//         claimId: string;
//     }>();

//     const {
//         selectedClaim,
//         loading,
//         error,
//         fetchClaim,
//     } = useWelfareClaim();

//     useEffect(() => {
//         if (claimId) {
//             void fetchClaim(claimId, "admin");
//         }
//     }, [claimId, fetchClaim]);

//     const claim =
//         selectedClaim?.id === claimId
//             ? selectedClaim
//             : null;

//     return (
//         <>
//             <PageMeta
//                 title="Administrative Claim Details"
//                 description="Inspect welfare claims and approval execution"
//             />

//             <PageBreadcrumb pageTitle="Claim Details" />

//             <div className="space-y-6">
//                 <OrganizationFeedback error={error} />

//                 <div className="flex items-center justify-between gap-3">
//                     <Link
//                         to="/admin-claims"
//                         className="text-sm font-medium text-brand-500"
//                     >
//                         Back to claims
//                     </Link>

//                     <button
//                         type="button"
//                         disabled={loading}
//                         className={organizationSecondaryButtonClass}
//                         onClick={() => {
//                             if (claimId) {
//                                 void fetchClaim(
//                                     claimId,
//                                     "admin",
//                                 );
//                             }
//                         }}
//                     >
//                         Refresh
//                     </button>
//                 </div>

//                 {loading ? (
//                     <ComponentCard title="Claim Information">
//                         <p className="py-10 text-center text-sm text-gray-500">
//                             Loading claim...
//                         </p>
//                     </ComponentCard>
//                 ) : !claim ? (
//                     <ComponentCard title="Claim Information">
//                         <p className="py-10 text-center text-sm text-gray-500">
//                             The requested claim is unavailable.
//                         </p>
//                     </ComponentCard>
//                 ) : (
//                     <>
//                         <ComponentCard title="Claim Information">
//                             <WelfareClaimInformation
//                                 claim={claim}
//                                 admin
//                             />
//                         </ComponentCard>

//                         <ComponentCard title="Supporting Documents">
//                             {claim.attachments === undefined ? (
//                                 <p className="text-sm text-gray-500">
//                                     Supporting document metadata
//                                     was not included in this
//                                     claim response.
//                                 </p>
//                             ) : (
//                                 <WelfareClaimAttachments
//                                     key={claim.id}
//                                     claimId={claim.id}
//                                     attachments={claim.attachments}
//                                     editable={false}
//                                 />
//                             )}
//                         </ComponentCard>

//                         <ComponentCard title="Approval Execution">
//                             <WelfareClaimApprovalHistory
//                                 key={claim.id}
//                                 claimId={claim.id}
//                             />
//                         </ComponentCard>
//                     </>
//                 )}
//             </div>
//         </>
//     );
// }

import { useEffect } from "react";

import {
    Link,
    useParams,
} from "react-router-dom";

import PageMeta from
    "../../components/common/PageMeta";

import PageBreadcrumb from
    "../../components/common/PageBreadCrumb";

import ComponentCard from
    "../../components/common/ComponentCard";

import WelfareClaimInformation from
    "../../components/customComponents/WelfareClaimInformation";

import WelfareClaimAttachments from
    "../../components/customComponents/WelfareClaimAttachments";

import WelfareClaimApprovalHistory from
    "../../components/customComponents/WelfareClaimApprovalHistory";

import {
    OrganizationFeedback,
    organizationSecondaryButtonClass,
    organizationButtonClass,
} from "../../components/customComponents/OrganizationSharedComponents";

import {
    useWelfareClaim,
} from "../../hooks/useWelfareClaim";

const FINANCIAL_STATUSES = new Set<string>([
    "APPROVED",
    "PENDING_DISBURSEMENT",
    "PARTIALLY_DISBURSED",
    "DISBURSED",
    "CLOSED",
]);

export default function AdminClaimDetailsPage() {
    const { claimId } = useParams<{
        claimId: string;
    }>();

    const {
        selectedClaim,
        loading,
        error,
        fetchClaim,
    } = useWelfareClaim();

    useEffect(() => {
        if (claimId) {
            void fetchClaim(
                claimId,
                "admin",
            );
        }
    }, [
        claimId,
        fetchClaim,
    ]);

    const claim =
        selectedClaim?.id === claimId
            ? selectedClaim
            : null;

    const hasFinancialRecords =
        claim !== null &&
        FINANCIAL_STATUSES.has(
            claim.status,
        );

    return (
        <>
            <PageMeta
                title="Administrative Claim Details"
                description="Inspect welfare claims and approval execution"
            />

            <PageBreadcrumb
                pageTitle="Claim Details"
            />

            <div className="space-y-6">
                <OrganizationFeedback
                    error={error}
                />

                <div className="flex flex-wrap items-center justify-between gap-3">
                    <Link
                        to="/admin-claims"
                        className="text-sm font-medium text-brand-500"
                    >
                        Back to claims
                    </Link>

                    <div className="flex flex-wrap gap-3">
                        {claim &&
                            hasFinancialRecords && (
                                <Link
                                    to={`/welfare-disbursements/${claim.id}`}
                                    className={organizationButtonClass}
                                >
                                    Manage disbursements
                                </Link>
                            )}

                        <button
                            type="button"
                            disabled={loading}
                            className={organizationSecondaryButtonClass}
                            onClick={() => {
                                if (claimId) {
                                    void fetchClaim(
                                        claimId,
                                        "admin",
                                    );
                                }
                            }}
                        >
                            Refresh
                        </button>
                    </div>
                </div>

                {loading ? (
                    <ComponentCard title="Claim Information">
                        <p className="py-10 text-center text-sm text-gray-500">
                            Loading claim...
                        </p>
                    </ComponentCard>
                ) : !claim ? (
                    <ComponentCard title="Claim Information">
                        <p className="py-10 text-center text-sm text-gray-500">
                            The requested claim is unavailable.
                        </p>
                    </ComponentCard>
                ) : (
                    <>
                        <ComponentCard title="Claim Information">
                            <WelfareClaimInformation
                                claim={claim}
                                admin
                            />
                        </ComponentCard>

                        <ComponentCard title="Supporting Documents">
                            {claim.attachments === undefined ? (
                                <p className="text-sm text-gray-500">
                                    Supporting document metadata
                                    was not included in this
                                    claim response.
                                </p>
                            ) : (
                                <WelfareClaimAttachments
                                    key={claim.id}
                                    claimId={claim.id}
                                    attachments={claim.attachments}
                                    editable={false}
                                />
                            )}
                        </ComponentCard>

                        <ComponentCard title="Approval Execution">
                            <WelfareClaimApprovalHistory
                                key={claim.id}
                                claimId={claim.id}
                            />
                        </ComponentCard>
                    </>
                )}
            </div>
        </>
    );
}