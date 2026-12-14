import {
    useEffect,
} from "react";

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

import WelfareClaimDisbursementPanel from
    "../../components/customComponents/WelfareClaimDisbursementPanel";

import {
    OrganizationFeedback,
    organizationSecondaryButtonClass,
} from "../../components/customComponents/OrganizationSharedComponents";

import {
    useWelfareClaim,
} from "../../hooks/useWelfareClaim";

export default function WelfareDisbursementDetailsPage() {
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

    return (
        <>
            <PageMeta
                title="Claim Disbursement Details"
                description="Manage welfare claim payments and financial records"
            />

            <PageBreadcrumb
                pageTitle="Claim Disbursement Details"
            />

            <div className="space-y-6">
                <OrganizationFeedback
                    error={error}
                />

                <div className="flex flex-wrap items-center justify-between gap-3">
                    <Link
                        to="/welfare-disbursements"
                        className="text-sm font-medium text-brand-500"
                    >
                        Back to pending disbursements
                    </Link>

                    <div className="flex flex-wrap gap-3">
                        {claimId && (
                            <Link
                                to={`/admin-claims/${claimId}`}
                                className={organizationSecondaryButtonClass}
                            >
                                View claim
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
                            Refresh claim
                        </button>
                    </div>
                </div>

                <ComponentCard title="Claim Information">
                    {loading ? (
                        <p className="py-10 text-center text-sm text-gray-500">
                            Loading claim information...
                        </p>
                    ) : claim ? (
                        <WelfareClaimInformation
                            claim={claim}
                            admin
                        />
                    ) : (
                        <p className="py-8 text-center text-sm text-gray-500">
                            Claim information is unavailable.
                        </p>
                    )}
                </ComponentCard>

                {claimId && (
                    <WelfareClaimDisbursementPanel
                        key={claimId}
                        claimId={claimId}
                        beneficiaryName={
                            claim?.beneficiaryName
                        }
                        approvedAt={
                            claim?.approvedAt
                        }
                        onClaimChanged={async () => {
                            await fetchClaim(
                                claimId,
                                "admin",
                            );
                        }}
                    />
                )}
            </div>
        </>
    );
}