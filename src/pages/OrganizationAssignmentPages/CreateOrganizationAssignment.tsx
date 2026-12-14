import { useEffect } from "react";

import {
    useNavigate,
    useSearchParams,
} from "react-router-dom";

import PageMeta from "../../components/common/PageMeta";

import PageBreadcrumb
    from "../../components/common/PageBreadCrumb";

import ComponentCard
    from "../../components/common/ComponentCard";

import OrganizationAssignmentForm
    from "../../components/customforms/OrganizationAssignmentForm";

import {
    OrganizationFeedback,
} from "../../components/customComponents/OrganizationSharedComponents";

import { useOrganizationAssignment }
    from "../../hooks/useOrganizationAssignment";

export default function CreateOrganizationAssignment() {
    const navigate = useNavigate();

    const [searchParams] = useSearchParams();

    const {
        createAssignment,
        submitting,
        message,
        error,
        clearMessage,
    } = useOrganizationAssignment();

    useEffect(() => {
        clearMessage();
    }, [clearMessage]);

    return (
        <>
            <PageMeta
                title="Create Organization Assignment"
                description="Appoint a user to an organization position"
            />

            <PageBreadcrumb pageTitle="Create Organization Assignment" />

            <div className="space-y-6">
                <OrganizationFeedback
                    message={message}
                    error={error}
                />

                <ComponentCard title="Appointment Information">
                    <OrganizationAssignmentForm
                        mode="create"
                        initialPositionId={
                            searchParams.get("positionId")
                            ?? undefined
                        }
                        submitting={submitting}
                        onCancel={() =>
                            navigate("/organization-assignments")
                        }
                        onSubmit={async (payload) => {
                            const success =
                                await createAssignment(payload);

                            if (success) {
                                navigate("/organization-assignments");
                            }

                            return success;
                        }}
                    />
                </ComponentCard>
            </div>
        </>
    );
}