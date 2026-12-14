import { useEffect } from "react";

import {
    Link,
    useNavigate,
    useParams,
} from "react-router-dom";

import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";

import WelfareClaimForm from
    "../../components/customforms/WelfareClaimForm";

import {
    OrganizationFeedback,
    organizationSecondaryButtonClass,
} from "../../components/customComponents/OrganizationSharedComponents";

import {
    useWelfareClaim,
} from "../../hooks/useWelfareClaim";

import {
    canEditClaim,
} from "../../utils/welfareClaimUtils";

export default function UpdateWelfareClaim() {
    const navigate = useNavigate();

    const { claimId } = useParams<{
        claimId: string;
    }>();

    const {
        selectedClaim,
        fetchClaim,
        updateClaim,
        loading,
        submitting,
        message,
        error,
        clearMessage,
    } = useWelfareClaim();

    useEffect(() => {
        clearMessage();

        if (claimId) {
            void fetchClaim(claimId, "member");
        }
    }, [
        claimId,
        fetchClaim,
        clearMessage,
    ]);

    const claim =
        selectedClaim?.id === claimId
            ? selectedClaim
            : null;

    return (
        <>
            <PageMeta
                title="Update Welfare Claim"
                description="Update an editable welfare claim"
            />

            <PageBreadcrumb pageTitle="Update Welfare Claim" />

            <div className="space-y-6">
                <OrganizationFeedback
                    message={message}
                    error={error}
                />

                <ComponentCard title="Claim Information">
                    <div className="mb-6">
                        <Link
                            to={
                                claimId
                                    ? `/my-claims/${claimId}`
                                    : "/my-claims"
                            }
                            className="text-sm font-medium text-brand-500"
                        >
                            Back to claim
                        </Link>
                    </div>

                    {loading ? (
                        <p className="py-10 text-center text-sm text-gray-500">
                            Loading claim...
                        </p>
                    ) : !claim ? (
                        <div className="space-y-4 text-center">
                            <p className="text-sm text-gray-500">
                                Claim could not be loaded.
                            </p>

                            <button
                                type="button"
                                className={organizationSecondaryButtonClass}
                                onClick={() => {
                                    if (claimId) {
                                        void fetchClaim(
                                            claimId,
                                            "member",
                                        );
                                    }
                                }}
                            >
                                Retry
                            </button>
                        </div>
                    ) : !canEditClaim(claim.status) ? (
                        <OrganizationFeedback
                            error="This claim is no longer editable."
                        />
                    ) : (
                        <WelfareClaimForm
                            key={claim.id}
                            initialData={claim}
                            submitting={submitting}
                            onCancel={() =>
                                navigate(
                                    `/my-claims/${claim.id}`,
                                )
                            }
                            onSubmit={async (payload) => {
                                const success =
                                    await updateClaim(
                                        claim.id,
                                        payload,
                                    );

                                if (success) {
                                    navigate(
                                        `/my-claims/${claim.id}`,
                                    );
                                }
                            }}
                        />
                    )}
                </ComponentCard>
            </div>
        </>
    );
}