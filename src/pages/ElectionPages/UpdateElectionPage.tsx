import { useRef, useState } from "react";

import {
    Link,
    useNavigate,
    useParams,
} from "react-router-dom";

import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";

import ElectionForm from "../../components/elections/ElectionForm";

import electionService from "../../api/ElectionApi";

import { useElectionDetails } from "../../hooks/useElection";
import { useElectionOrganizations } from "../../hooks/useElectionOrganizations";

import { isElectionEditable } from "../../utils/electionUtils";
import { getApiError } from "../../utils/apiError";

import type {
    CreateElectionDto,
} from "../../types/ElectionType";

export default function UpdateElectionPage() {
    const { electionId = "" } = useParams();

    const navigate = useNavigate();

    const {
        data: election,
        loading,
        error: fetchError,
    } = useElectionDetails(electionId);

    const { organizations } = useElectionOrganizations();

    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    const submittingRef = useRef(false);

    async function handleUpdate(payload: CreateElectionDto) {
        if (
            submittingRef.current ||
            !election ||
            !isElectionEditable(election)
        ) {
            return;
        }

        submittingRef.current = true;
        setSubmitting(true);
        setError("");

        try {
            const response = await electionService.updateElection(
                electionId,
                payload,
            );

            if (!response.success) {
                throw new Error(
                    response.message || "Unable to update election.",
                );
            }

            navigate(`/elections/${electionId}`, {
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
                title="Update Election"
                description="Update draft election information."
            />

            <PageBreadcrumb pageTitle="Update Election" />

            <div className="space-y-6">
                {loading ? (
                    <p className="py-10 text-center text-sm text-gray-500">
                        Loading election...
                    </p>
                ) : fetchError || !election ? (
                    <div className="rounded-xl border p-6 dark:border-gray-800">
                        <p className="text-sm text-red-600">
                            {fetchError || "Election not found."}
                        </p>

                        <Link
                            to="/elections"
                            className="mt-4 inline-block text-sm text-brand-500"
                        >
                            Back to elections
                        </Link>
                    </div>
                ) : !isElectionEditable(election) ? (
                    <div className="rounded-xl border p-6 dark:border-gray-800">
                        <p className="text-sm text-gray-500">
                            Only draft elections can be updated.
                        </p>

                        <Link
                            to={`/elections/${electionId}`}
                            className="mt-4 inline-block text-sm text-brand-500"
                        >
                            View election
                        </Link>
                    </div>
                ) : (
                    <>
                        {error && (
                            <div
                                role="alert"
                                className="rounded-lg bg-red-50 p-4 text-sm text-red-600"
                            >
                                {error}
                            </div>
                        )}

                        <ComponentCard title="Update Election Information">
                            <ElectionForm
                                key={election.id}
                                election={election}
                                organizations={organizations}
                                submitting={submitting}
                                onSubmit={handleUpdate}
                                onCancel={() =>
                                    navigate(`/elections/${electionId}`)
                                }
                            />
                        </ComponentCard>
                    </>
                )}
            </div>
        </>
    );
}