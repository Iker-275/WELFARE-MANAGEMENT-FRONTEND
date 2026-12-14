import {
    Link,
    useParams,
} from "react-router-dom";

import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";

import WelfareClaimApprovalHistory from
    "../../components/customComponents/WelfareClaimApprovalHistory";

import {
    OrganizationFeedback,
} from "../../components/customComponents/OrganizationSharedComponents";

export default function ClaimApprovalHistoryPage() {
    const { claimId } = useParams<{
        claimId: string;
    }>();

    return (
        <>
            <PageMeta
                title="Claim Approval History"
                description="Inspect current and historical claim approval rounds"
            />

            <PageBreadcrumb pageTitle="Claim Approval History" />

            <div className="space-y-6">
                <Link
                    to={
                        claimId
                            ? `/admin-claims/${claimId}`
                            : "/admin-claims"
                    }
                    className="text-sm font-medium text-brand-500"
                >
                    Back to claim details
                </Link>

                <ComponentCard title="Approval Rounds">
                    {claimId ? (
                        <WelfareClaimApprovalHistory
                            key={claimId}
                            claimId={claimId}
                            initialTab="history"
                        />
                    ) : (
                        <OrganizationFeedback
                            error="Claim ID is required."
                        />
                    )}
                </ComponentCard>
            </div>
        </>
    );
}