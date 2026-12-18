import {
    useRef,
    useState,
} from "react";

import {
    Link,
    useParams,
} from "react-router-dom";

import PageMeta
    from "../../components/common/PageMeta";

import PageBreadcrumb
    from "../../components/common/PageBreadCrumb";

import ComponentCard
    from "../../components/common/ComponentCard";

import MemberElectionBallotForm
    from "../../components/elections/MemberElectionBallotForm";

import memberElectionService
    from "../../api/MemberElectionApi";

import {
    useMemberElectionBallot,
    useMemberElectionDetails,
} from "../../hooks/useMemberElection";

import {
    getApiError,
} from "../../utils/apiError";

import {
    formatElectionDate,
} from "../../utils/electionUtils";

import type {
    SubmitElectionVoteDto,
} from "../../types/MemberElectionType";

function BallotWorkspace({
    electionId,
}: {
    electionId: string;
}) {

    const details =
        useMemberElectionDetails(electionId);

    const [accepted, setAccepted] =
        useState(false);

    const [submitting, setSubmitting] =
        useState(false);

    const [uncertain, setUncertain] =
        useState(false);

    const [error, setError] =
        useState("");

    const mutationLock = useRef(false);

    const election = details.data;

    const hasVoted =
        accepted ||
        Boolean(election?.participation.hasVoted);

    const ballotEnabled =
        !hasVoted &&
        !details.error &&
        Boolean(
            election?.actions.canViewBallot &&
            election.actions.canVote,
        );

    const ballotResource =
        useMemberElectionBallot(
            electionId,
            ballotEnabled,
        );

    const ballot = ballotResource.data;

    async function handleSubmit(
        payload: SubmitElectionVoteDto,
    ): Promise<void> {

        if (
            mutationLock.current ||
            submitting ||
            uncertain ||
            hasVoted ||
            !ballotEnabled
        ) {
            throw new Error("Vote submission is unavailable.");
        }

        mutationLock.current = true;

        setSubmitting(true);
        setError("");

        try {

            const response =
                await memberElectionService.submitVote(
                    electionId,
                    payload,
                );

            if (
                !response.success ||
                !response.data?.accepted ||
                !response.data?.hasVoted
            ) {
                throw new Error(
                    response.message ||
                    "Vote acceptance could not be confirmed.",
                );
            }

            setAccepted(true);
            setUncertain(false);

        } catch (err) {

            // A lost HTTP response does not necessarily
            // mean the database transaction failed.

            try {

                const latest =
                    await memberElectionService.getElection(
                        electionId,
                    );

                if (
                    latest.success &&
                    latest.data.participation.hasVoted
                ) {
                    setAccepted(true);
                    setUncertain(false);
                    return;
                }

                if (!latest.success) {
                    setUncertain(true);
                }

            } catch {
                setUncertain(true);
            }

            setError(getApiError(err).message);

            throw err;

        } finally {

            mutationLock.current = false;
            setSubmitting(false);
        }
    }

    async function checkParticipation() {

        if (submitting) return;

        setError("");
        setSubmitting(true);

        try {

            const latest =
                await memberElectionService.getElection(
                    electionId,
                );

            if (!latest.success) {
                throw new Error(
                    latest.message ||
                    "Unable to confirm voting status.",
                );
            }

            if (latest.data.participation.hasVoted) {
                setAccepted(true);
            }

            const refreshed =
                await details.refresh();

            setUncertain(!refreshed);

        } catch (err) {

            setError(getApiError(err).message);
            setUncertain(true);

        } finally {

            setSubmitting(false);
        }
    }

    return (
        <>

            <PageMeta
                title="Election Ballot"
                description="Submit your election vote."
            />

            <PageBreadcrumb
                pageTitle="Election Ballot"
            />

            <div className="space-y-6">

                <Link
                    to={`/my-elections/${electionId}`}
                    className="inline-block text-sm font-medium text-brand-500"
                >
                    Back to Election
                </Link>

                {hasVoted ? (

                    <ComponentCard title="Voting Confirmation">

                        <div className="space-y-4 py-8 text-center">

                            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-3xl text-green-600">
                                ✓
                            </div>

                            <h2 className="text-xl font-semibold text-gray-800 dark:text-white">
                                Vote Recorded
                            </h2>

                            <p className="text-sm text-gray-500">
                                Your participation in this election
                                has been recorded successfully.
                            </p>

                            <p className="text-sm text-gray-500">
                                You cannot vote again in this election.
                            </p>

                            <Link
                                to="/my-elections"
                                className="inline-block rounded-lg bg-brand-500 px-5 py-3 text-sm font-medium text-white"
                            >
                                Return to My Elections
                            </Link>

                        </div>

                    </ComponentCard>

                ) : (

                    <>

                        {(error ||
                            details.error ||
                            ballotResource.error) && (

                            <div
                                role="alert"
                                className="rounded-lg bg-red-50 p-4 text-sm text-red-600 dark:bg-red-500/10 dark:text-red-400"
                            >
                                {error ||
                                    details.error ||
                                    ballotResource.error}
                            </div>

                        )}

                        {uncertain && (

                            <div className="space-y-3 rounded-lg bg-amber-50 p-4 text-sm text-amber-700">

                                <p>
                                    Your submission status could not
                                    be confirmed. Check your voting
                                    status before attempting another vote.
                                </p>

                                <button
                                    type="button"
                                    disabled={submitting}
                                    onClick={() =>
                                        void checkParticipation()
                                    }
                                    className="rounded-lg border border-amber-300 px-4 py-2 font-medium"
                                >
                                    Check Voting Status
                                </button>

                            </div>

                        )}

                        {details.loading && !election ? (

                            <p className="py-12 text-center text-sm text-gray-500">
                                Checking voting eligibility...
                            </p>

                        ) : !ballotEnabled ? (

                            <ComponentCard title="Ballot Unavailable">

                                <p className="text-sm text-gray-500">
                                    Voting is not currently available
                                    to your account for this election.
                                </p>

                                <button
                                    type="button"
                                    onClick={() =>
                                        void details.refresh()
                                    }
                                    className="mt-4 text-sm font-medium text-brand-500"
                                >
                                    Refresh Eligibility
                                </button>

                            </ComponentCard>

                        ) : ballotResource.loading && !ballot ? (

                            <p className="py-12 text-center text-sm text-gray-500">
                                Loading ballot...
                            </p>

                        ) : !ballot ? (

                            <ComponentCard title="Ballot Unavailable">

                                <button
                                    type="button"
                                    onClick={() =>
                                        void ballotResource.refresh()
                                    }
                                    className="text-sm font-medium text-brand-500"
                                >
                                    Retry Loading Ballot
                                </button>

                            </ComponentCard>

                        ) : (

                            <ComponentCard title={ballot.title}>

                                <div className="space-y-6">

                                    <div>

                                        <p className="text-sm text-gray-500">
                                            {ballot.electionNumber}
                                        </p>

                                        <p className="mt-2 text-sm font-medium text-gray-700 dark:text-gray-300">

                                            Voting closes:{" "}

                                            {formatElectionDate(
                                                ballot.votingCloseAt,
                                                ballot.timezone,
                                            )}

                                        </p>

                                    </div>

                                    <MemberElectionBallotForm
                                        key={ballot.electionId}
                                        ballot={ballot}
                                        submitting={
                                            submitting ||
                                            uncertain ||
                                            Boolean(ballotResource.error)
                                        }
                                        onSubmit={handleSubmit}
                                    />

                                </div>

                            </ComponentCard>

                        )}

                    </>

                )}

            </div>

        </>
    );
}

export default function MemberElectionBallotPage() {

    const {
        electionId = "",
    } = useParams();

    return (
        <BallotWorkspace
            key={electionId}
            electionId={electionId}
        />
    );
}