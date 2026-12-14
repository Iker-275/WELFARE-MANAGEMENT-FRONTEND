import { useEffect } from "react";

import {
    Link,
    useNavigate,
} from "react-router-dom";

import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";

import WelfareClaimForm from
    "../../components/customforms/WelfareClaimForm";

import {
    OrganizationFeedback,
} from "../../components/customComponents/OrganizationSharedComponents";

import {
    useWelfareClaim,
} from "../../hooks/useWelfareClaim";

export default function CreateWelfareClaim() {
    const navigate = useNavigate();

    const {
        createClaim,
        submitting,
        message,
        error,
        clearMessage,
    } = useWelfareClaim();

    useEffect(() => {
        clearMessage();
    }, [clearMessage]);

    return (
        <>
            <PageMeta
                title="Create Welfare Claim"
                description="Create a welfare assistance request"
            />

            <PageBreadcrumb pageTitle="Create Welfare Claim" />

            <div className="space-y-6">
                <OrganizationFeedback
                    message={message}
                    error={error}
                />

                <ComponentCard title="Claim Information">
                    <div className="mb-6">
                        <Link
                            to="/my-claims"
                            className="text-sm font-medium text-brand-500"
                        >
                            Back to my claims
                        </Link>

                        <p className="mt-3 text-sm text-gray-500">
                            Complete your claim information.
                            Your claim will initially be saved
                            as a draft, allowing you to attach
                            supporting documents before submission.
                        </p>
                    </div>

                    <WelfareClaimForm
                        submitting={submitting}
                        onCancel={() =>
                            navigate("/my-claims")
                        }
                        onSubmit={async (payload) => {
                            const claim =
                                await createClaim(payload);

                            if (claim) {
                                navigate(
                                    `/my-claims/${claim.id}`,
                                );
                            }
                        }}
                    />
                </ComponentCard>
            </div>
        </>
    );
}