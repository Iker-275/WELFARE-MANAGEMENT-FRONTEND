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

import OrganizationPositionForm
    from "../../components/customforms/OrganizationPositionForm";

import {
    OrganizationFeedback,
} from "../../components/customComponents/OrganizationSharedComponents";

import { useOrganizationPosition }
    from "../../hooks/useOrganizationPosition";

export default function UpdateOrganizationPosition() {
    const { id } = useParams<{ id: string }>();

    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);

    const {
        selectedPosition,
        fetchPosition,
        updatePosition,
        submitting,
        message,
        error,
        clearMessage,
    } = useOrganizationPosition();

    useEffect(() => {
        let cancelled = false;

        clearMessage();

        const load = async () => {
            setLoading(true);

            if (id) await fetchPosition(id);

            if (!cancelled) setLoading(false);
        };

        void load();

        return () => {
            cancelled = true;
        };
    }, [id, fetchPosition, clearMessage]);

    return (
        <>
            <PageMeta
                title="Update Organization Position"
                description="Update organization position information"
            />

            <PageBreadcrumb pageTitle="Update Organization Position" />

            <div className="space-y-6">
                <OrganizationFeedback
                    message={message}
                    error={error}
                />

                <ComponentCard title="Position Information">
                    {loading ? (
                        <p>Loading position...</p>
                    ) : selectedPosition &&
                        selectedPosition.id === id ? (
                        <OrganizationPositionForm
                            key={selectedPosition.id}
                            mode="edit"
                            initialData={selectedPosition}
                            submitting={submitting}
                            onCancel={() =>
                                navigate("/organization-positions")
                            }
                            onSubmit={async (payload) => {
                                const success =
                                    await updatePosition(
                                        selectedPosition.id,
                                        payload
                                    );

                                if (success) {
                                    navigate("/organization-positions");
                                }

                                return success;
                            }}
                        />
                    ) : (
                        <p>Organization position not found.</p>
                    )}
                </ComponentCard>
            </div>
        </>
    );
}