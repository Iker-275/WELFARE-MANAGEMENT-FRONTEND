import { useEffect, useState } from "react";

import {
    useNavigate,
    useParams,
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

export default function UpdateOrganizationAssignment() {
    const { id } = useParams<{ id: string }>();

    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);

    const {
        selectedAssignment,
        fetchAssignment,
        updateAssignment,
        submitting,
        message,
        error,
        clearMessage,
    } = useOrganizationAssignment();

    useEffect(() => {
        let cancelled = false;

        clearMessage();

        const load = async () => {
            setLoading(true);

            if (id) await fetchAssignment(id);

            if (!cancelled) setLoading(false);
        };

        void load();

        return () => {
            cancelled = true;
        };
    }, [id, fetchAssignment, clearMessage]);

    return (
        <>
            <PageMeta
                title="Update Organization Assignment"
                description="Update an organizational appointment"
            />

            <PageBreadcrumb pageTitle="Update Organization Assignment" />

            <div className="space-y-6">
                <OrganizationFeedback
                    message={message}
                    error={error}
                />

                <ComponentCard title="Appointment Information">
                    {loading ? (
                        <p>Loading assignment...</p>
                    ) : selectedAssignment &&
                        selectedAssignment.id === id ? (
                        <OrganizationAssignmentForm
                            key={selectedAssignment.id}
                            mode="edit"
                            initialData={selectedAssignment}
                            submitting={submitting}
                            onCancel={() =>
                                navigate("/organization-assignments")
                            }
                            onSubmit={async (payload) => {
                                const success =
                                    await updateAssignment(
                                        selectedAssignment.id,
                                        payload
                                    );

                                if (success) {
                                    navigate(
                                        `/organization-assignments/${selectedAssignment.id}`
                                    );
                                }

                                return success;
                            }}
                        />
                    ) : (
                        <p>Organization assignment not found.</p>
                    )}
                </ComponentCard>
            </div>
        </>
    );
}