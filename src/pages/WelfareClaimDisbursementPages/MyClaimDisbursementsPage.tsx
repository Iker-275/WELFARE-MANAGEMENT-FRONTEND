import {
    Link,
    useParams,
} from "react-router-dom";

import PageMeta from
    "../../components/common/PageMeta";

import PageBreadcrumb from
    "../../components/common/PageBreadCrumb";

import WelfareClaimDisbursementPanel from
    "../../components/customComponents/WelfareClaimDisbursementPanel";

import {
    OrganizationFeedback,
} from "../../components/customComponents/OrganizationSharedComponents";

export default function MyClaimDisbursementsPage() {
    const { claimId } = useParams<{
        claimId: string;
    }>();

    return (
        <>
            <PageMeta
                title="My Claim Disbursements"
                description="Track payments made against your welfare claim"
            />

            <PageBreadcrumb
                pageTitle="My Claim Disbursements"
            />

            <div className="space-y-6">
                <Link
                    to={
                        claimId
                            ? `/my-claims/${claimId}`
                            : "/my-claims"
                    }
                    className="text-sm font-medium text-brand-500"
                >
                    Back to my claim
                </Link>

                {claimId ? (
                    <WelfareClaimDisbursementPanel
                        key={claimId}
                        claimId={claimId}
                        allowRecord={false}
                        allowClose={false}
                    />
                ) : (
                    <OrganizationFeedback
                        error="Claim ID is required."
                    />
                )}
            </div>
        </>
    );
}