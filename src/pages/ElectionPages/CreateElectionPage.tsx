import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";

import ElectionForm from "../../components/elections/ElectionForm";

import electionService from "../../api/ElectionApi";

import { useElectionOrganizations } from "../../hooks/useElectionOrganizations";

import { getApiError } from "../../utils/apiError";

import type {
    CreateElectionDto,
} from "../../types/ElectionType";

export default function CreateElectionPage() {
    const navigate = useNavigate();

    const { organizations } = useElectionOrganizations();

    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    const submittingRef = useRef(false);

    async function handleCreate(payload: CreateElectionDto) {
        if (submittingRef.current) return;

        submittingRef.current = true;
        setSubmitting(true);
        setError("");

        try {
            const response =
                await electionService.createElection(payload);

            if (!response.success || !response.data?.id) {
                throw new Error(
                    response.message || "Unable to create election.",
                );
            }

            navigate(`/elections/${response.data.id}`, {
                replace: true,
            });
        } catch (err) {
            setError(getApiError(err).message);
        } finally {
            submittingRef.current = false;
            setSubmitting(false);
        }
    }

    return (
        <>
            <PageMeta
                title="Create Election"
                description="Create an association election."
            />

            <PageBreadcrumb pageTitle="Create Election" />

            <div className="space-y-6">
                {error && (
                    <div
                        role="alert"
                        className="rounded-lg bg-red-50 p-4 text-sm text-red-600"
                    >
                        {error}
                    </div>
                )}

                <ComponentCard title="Election Information">
                    <ElectionForm
                        organizations={organizations}
                        submitting={submitting}
                        onSubmit={handleCreate}
                        onCancel={() => navigate("/elections")}
                    />
                </ComponentCard>
            </div>
        </>
    );
}