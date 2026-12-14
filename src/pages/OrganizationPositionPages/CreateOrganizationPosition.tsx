import { useEffect } from "react";

import { useNavigate } from "react-router-dom";

import PageMeta from "../../components/common/PageMeta";

import PageBreadcrumb
    from "../../components/common/PageBreadCrumb";

import ComponentCard
    from "../../components/common/ComponentCard";

import OrganizationPositionForm
    from "../../components/customforms/OrganizationPositionForm";

import {
    OrganizationFeedback,
} from "../../components/customComponents/OrganizationSharedComponents";

import { useOrganizationPosition }
    from "../../hooks/useOrganizationPosition";

export default function CreateOrganizationPosition() {
    const navigate = useNavigate();

    const {
        createPosition,
        submitting,
        message,
        error,
        clearMessage,
    } = useOrganizationPosition();

    useEffect(() => {
        clearMessage();
    }, [clearMessage]);

    return (
        <>
            <PageMeta
                title="Create Organization Position"
                description="Create an organization position"
            />

            <PageBreadcrumb pageTitle="Create Organization Position" />

            <div className="space-y-6">
                <OrganizationFeedback
                    message={message}
                    error={error}
                />

                <ComponentCard title="Position Information">
                    <OrganizationPositionForm
                        mode="create"
                        submitting={submitting}
                        onCancel={() =>
                            navigate("/organization-positions")
                        }
                        onSubmit={async (payload) => {
                            const success =
                                await createPosition(payload);

                            if (success) {
                                navigate("/organization-positions");
                            }

                            return success;
                        }}
                    />
                </ComponentCard>
            </div>
        </>
    );
}