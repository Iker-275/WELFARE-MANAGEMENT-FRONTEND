import {
    useRef,
    useState,
} from "react";

import ElectionCandidateForm
    from "./ElectionCandidateForm";

import ElectionCandidateReviewForm
    from "./ElectionCandidateReviewForm";

import ElectionCandidateStatusBadge
    from "./ElectionCandidateStatusBadge";

import ElectionConfigurationPagination
    from "./ElectionConfigurationPagination";

import electionNominationService
    from "../../api/ElectionNominationApi";

import {
    useElectionCandidates,
} from "../../hooks/useElectionNomination";

import {
    useElectionPositions,
} from "../../hooks/useElectionPositions";

import {
    getApiError,
} from "../../utils/apiError";

import {
    canNominateElectionCandidate,
    canReviewElectionCandidates,
    getCandidateReviewDecisions,
    ELECTION_CANDIDATE_STATUSES,
    formatElectionEnum,
} from "../../utils/electionNominationUtils";

import type {
    Election,
    ElectionCandidateStatus,
} from "../../types/ElectionType";

import type {
    ElectionCandidate,
    NominateElectionCandidateDto,
    ReviewElectionCandidateDto,
} from "../../types/ElectionNominationType";

interface Props {
    election: Election;
    canManage?: boolean;
    onChanged?: () => void | Promise<unknown>;
}

const inputClass =
    "rounded-lg border border-gray-300 bg-transparent " +
    "px-3 py-2.5 text-sm dark:border-gray-700 " +
    "dark:text-gray-300";

const cellClass =
    "px-4 py-4 text-sm text-gray-700 dark:text-gray-300";

export default function ElectionCandidatesPanel({
    election,
    canManage = false,
    onChanged,
}: Props) {

    const resource =
        useElectionCandidates(election.id);

    const positionResource =
        useElectionPositions(election.id);

    const [showNomination, setShowNomination] =
        useState(false);

    const [reviewCandidate, setReviewCandidate] =
        useState<ElectionCandidate | null>(null);

    const [viewCandidate, setViewCandidate] =
        useState<ElectionCandidate | null>(null);

    const [submitting, setSubmitting] =
        useState(false);

    const [error, setError] =
        useState("");

    const [message, setMessage] =
        useState("");

    const mutationLock = useRef(false);

    const canNominate =
        canManage &&
        canNominateElectionCandidate(election);

    const canReview =
        canManage &&
        canReviewElectionCandidates(election);

    async function executeMutation(
        action: () => Promise<{
            success: boolean;
            message?: string;
        }>,
    ) {
        if (mutationLock.current) {
            throw new Error(
                "An operation is already in progress.",
            );
        }

        mutationLock.current = true;

        setSubmitting(true);
        setError("");
        setMessage("");

        try {
            const response = await action();

            if (!response.success) {
                throw new Error(
                    response.message ||
                    "Unable to complete operation.",
                );
            }

            setMessage(
                response.message ||
                "Operation completed successfully.",
            );

            const refreshed = await resource.refresh();

            if (!refreshed) {
                setError(
                    "Changes saved, but the candidate list " +
                    "could not be refreshed.",
                );
            }

            if (onChanged) {
                try {
                    await onChanged();
                } catch {
                    setError(
                        "Changes saved, but election details " +
                        "could not be refreshed.",
                    );
                }
            }

        } catch (err) {
            setError(getApiError(err).message);
            throw err;

        } finally {
            mutationLock.current = false;
            setSubmitting(false);
        }
    }

    async function handleNomination(
        positionId: string,
        payload: NominateElectionCandidateDto,
    ) {
        if (
            !canManage ||
            !canNominateElectionCandidate(election)
        ) {
            throw new Error(
                "Candidate nominations are not currently allowed.",
            );
        }

        await executeMutation(
            () =>
                electionNominationService.nominateCandidate(
                    election.id,
                    positionId,
                    payload,
                ),
        );

        setShowNomination(false);
    }

    async function handleReview(
        payload: ReviewElectionCandidateDto,
    ) {
        if (!canReview || !reviewCandidate) {
            throw new Error(
                "Candidate review is not currently allowed.",
            );
        }

        if (
            !getCandidateReviewDecisions(
                reviewCandidate.status,
            ).includes(payload.status)
        ) {
            throw new Error("Invalid review decision.");
        }

        const candidateId = reviewCandidate.id;

        await executeMutation(
            () =>
                electionNominationService.reviewCandidate(
                    election.id,
                    candidateId,
                    payload,
                ),
        );

        setReviewCandidate(null);
        setViewCandidate(null);
    }

    return (
        <section className="space-y-5">

            <div className="flex flex-wrap items-center justify-between gap-3">

                <div>
                    <h2 className="text-lg font-semibold text-gray-800 dark:text-white">
                        Election Candidates
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        Manage nominations and candidate reviews.
                    </p>
                </div>

                {canNominate && (
                    <button
                        type="button"
                        disabled={
                            submitting ||
                            positionResource.loading ||
                            Boolean(positionResource.error)
                        }
                        onClick={() => {
                            setReviewCandidate(null);
                            setViewCandidate(null);
                            setShowNomination(true);
                        }}
                        className="rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50"
                    >
                        + Nominate Candidate
                    </button>
                )}

            </div>

            {(error ||
                resource.error ||
                positionResource.error) && (
                <p
                    role="alert"
                    className="rounded-lg bg-red-50 p-3 text-sm text-red-600"
                >
                    {error ||
                        resource.error ||
                        positionResource.error}
                </p>
            )}

            {message && (
                <p
                    role="status"
                    className="rounded-lg bg-green-50 p-3 text-sm text-green-700"
                >
                    {message}
                </p>
            )}

            {showNomination && canNominate && (
                <div className="rounded-xl border border-gray-200 p-5 dark:border-gray-800">

                    <h3 className="mb-5 font-semibold dark:text-white">
                        Nominate Candidate
                    </h3>

                    <ElectionCandidateForm
                        election={election}
                        positions={positionResource.positions}
                        submitting={submitting}
                        onSubmit={handleNomination}
                        onCancel={() =>
                            setShowNomination(false)
                        }
                    />

                </div>
            )}

            {reviewCandidate && canReview && (
                <div className="rounded-xl border border-gray-200 p-5 dark:border-gray-800">

                    <ElectionCandidateReviewForm
                        key={reviewCandidate.id}
                        candidate={reviewCandidate}
                        submitting={submitting}
                        onSubmit={handleReview}
                        onCancel={() =>
                            setReviewCandidate(null)
                        }
                    />

                </div>
            )}

            {viewCandidate && (
                <div className="space-y-4 rounded-xl border border-gray-200 p-5 dark:border-gray-800">

                    <div className="flex justify-between gap-3">

                        <div>
                            <h3 className="font-semibold dark:text-white">
                                {viewCandidate.displayName}
                            </h3>

                            <p className="text-sm text-gray-500">
                                {viewCandidate.position.title}
                            </p>
                        </div>

                        <button
                            type="button"
                            className="text-sm text-brand-500"
                            onClick={() =>
                                setViewCandidate(null)
                            }
                        >
                            Close
                        </button>

                    </div>

                    <ElectionCandidateStatusBadge
                        status={viewCandidate.status}
                    />

                    <div>
                        <p className="text-sm font-medium dark:text-white">
                            Manifesto
                        </p>

                        <p className="mt-2 whitespace-pre-wrap break-words text-sm text-gray-600 dark:text-gray-300">
                            {viewCandidate.manifesto ||
                                "No manifesto provided."}
                        </p>
                    </div>

                    {viewCandidate.reviewReason && (
                        <div>
                            <p className="text-sm font-medium dark:text-white">
                                Review Reason
                            </p>

                            <p className="mt-2 whitespace-pre-wrap break-words text-sm text-gray-600 dark:text-gray-300">
                                {viewCandidate.reviewReason}
                            </p>
                        </div>
                    )}

                </div>
            )}

            <div className="flex flex-wrap gap-3">

                <select
                    aria-label="Filter candidates by position"
                    value={resource.filters.positionId ?? ""}
                    disabled={submitting}
                    className={inputClass}
                    onChange={(event) =>
                        resource.updateFilters({
                            positionId:
                                event.target.value ||
                                undefined,
                        })
                    }
                >
                    <option value="">
                        All Positions
                    </option>

                    {positionResource.positions
                        .filter(
                            (position) =>
                                position.contestType === "POSITION",
                        )
                        .map((position) => (
                            <option
                                key={position.id}
                                value={position.id}
                            >
                                {position.title}
                            </option>
                        ))}
                </select>

                <select
                    aria-label="Filter candidate status"
                    value={resource.filters.status ?? ""}
                    disabled={submitting}
                    className={inputClass}
                    onChange={(event) =>
                        resource.updateFilters({
                            status:
                                event.target.value
                                    ? event.target.value as ElectionCandidateStatus
                                    : undefined,
                        })
                    }
                >
                    <option value="">
                        All Statuses
                    </option>

                    {ELECTION_CANDIDATE_STATUSES.map(
                        (status) => (
                            <option
                                key={status}
                                value={status}
                            >
                                {formatElectionEnum(status)}
                            </option>
                        ),
                    )}
                </select>

                <button
                    type="button"
                    disabled={resource.loading || submitting}
                    className={inputClass}
                    onClick={() => {
                        void resource.refresh();
                        void positionResource.refresh();
                    }}
                >
                    Refresh
                </button>

            </div>

            <div className="overflow-hidden rounded-xl border border-gray-200 dark:border-gray-800">

                <div className="overflow-x-auto">

                    <table className="w-full min-w-[750px] text-left">

                        <thead className="bg-gray-50 dark:bg-gray-900">

                            <tr>
                                {[
                                    "Candidate",
                                    "Membership Number",
                                    "Position",
                                    "Status",
                                    "Actions",
                                ].map((label) => (
                                    <th
                                        key={label}
                                        className="px-4 py-3 text-xs font-medium text-gray-500"
                                    >
                                        {label}
                                    </th>
                                ))}
                            </tr>

                        </thead>

                        <tbody className="divide-y divide-gray-100 dark:divide-gray-800">

                            {resource.loading ? (
                                <tr>
                                    <td
                                        colSpan={5}
                                        className="py-10 text-center text-sm text-gray-500"
                                    >
                                        Loading candidates...
                                    </td>
                                </tr>
                            ) : resource.candidates.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={5}
                                        className="py-10 text-center text-sm text-gray-500"
                                    >
                                        No candidates found.
                                    </td>
                                </tr>
                            ) : resource.candidates.map(
                                (candidate) => (
                                    <tr key={candidate.id}>

                                        <td className={cellClass}>
                                            {candidate.displayName}
                                        </td>

                                        <td className={cellClass}>
                                            {candidate.member.membershipNumber}
                                        </td>

                                        <td className={cellClass}>
                                            {candidate.position.title}
                                        </td>

                                        <td className={cellClass}>
                                            <ElectionCandidateStatusBadge
                                                status={candidate.status}
                                            />
                                        </td>

                                        <td className={cellClass}>

                                            <div className="flex gap-3">

                                                <button
                                                    type="button"
                                                    disabled={submitting}
                                                    className="font-medium text-brand-500"
                                                    onClick={() => {
                                                        setShowNomination(false);
                                                        setReviewCandidate(null);
                                                        setViewCandidate(candidate);
                                                    }}
                                                >
                                                    View
                                                </button>

                                                {canReview &&
                                                    getCandidateReviewDecisions(
                                                        candidate.status,
                                                    ).length > 0 && (
                                                        <button
                                                            type="button"
                                                            disabled={submitting}
                                                            className="font-medium text-brand-500"
                                                            onClick={() => {
                                                                setShowNomination(false);
                                                                setViewCandidate(null);
                                                                setReviewCandidate(candidate);
                                                            }}
                                                        >
                                                            Review
                                                        </button>
                                                    )}

                                            </div>

                                        </td>

                                    </tr>
                                ),
                            )}

                        </tbody>

                    </table>

                </div>

                <ElectionConfigurationPagination
                    pagination={resource.pagination}
                    loading={resource.loading || submitting}
                    onPageChange={resource.setPage}
                />

            </div>

        </section>
    );
}