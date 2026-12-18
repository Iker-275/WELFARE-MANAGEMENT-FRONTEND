import {
    useRef,
    useState,
} from "react";

import memberElectionService
    from "../../api/MemberElectionApi";

import ElectionCandidateStatusBadge
    from "./ElectionCandidateStatusBadge";

import {
    canWithdrawMemberNomination,
} from "../../utils/memberElectionUtils";

import {
    getApiError,
} from "../../utils/apiError";

import type {
    MemberElectionDetails,
} from "../../types/MemberElectionType";

interface Props {
    election: MemberElectionDetails;
    onChanged: () => Promise<unknown>;
}

export default function MemberElectionNominationPanel({
    election,
    onChanged,
}: Props) {

    const [positionId, setPositionId] =
        useState("");

    const [manifesto, setManifesto] =
        useState("");

    const [withdrawingId, setWithdrawingId] =
        useState<string | null>(null);

    const [submitting, setSubmitting] =
        useState(false);

    const [error, setError] =
        useState("");

    const [message, setMessage] =
        useState("");

    const mutationLock = useRef(false);

    const availablePositions =
        election.positions.filter(
            (position) =>
                position.contestType === "POSITION" &&
                !election.myNominations.some(
                    (nomination) =>
                        nomination.positionId === position.id,
                ),
        );

    async function handleNominate() {

        if (
            mutationLock.current ||
            !election.actions.canNominate
        ) {
            return;
        }

        if (
            !availablePositions.some(
                (position) => position.id === positionId,
            )
        ) {
            setError("Select an available election position.");
            return;
        }

        if (manifesto.trim().length > 10000) {
            setError("Manifesto cannot exceed 10000 characters.");
            return;
        }

        mutationLock.current = true;

        setSubmitting(true);
        setError("");
        setMessage("");

        try {

            const response =
                await memberElectionService.nominate(
                    election.id,
                    positionId,
                    {
                        manifesto:
                            manifesto.trim() || null,
                    },
                );

            if (!response.success) {
                throw new Error(
                    response.message ||
                    "Unable to submit nomination.",
                );
            }

            setPositionId("");
            setManifesto("");

            setMessage(
                response.message ||
                "Your nomination has been submitted.",
            );

            try {
                if (await onChanged() === false) {
                    setError(
                        "Nomination submitted. Refresh to retrieve its latest status.",
                    );
                }
            } catch {
                setError(
                    "Nomination submitted. Please refresh the election.",
                );
            }

        } catch (err) {

            setError(getApiError(err).message);

        } finally {

            mutationLock.current = false;
            setSubmitting(false);
        }
    }

    async function handleWithdraw() {

        if (
            mutationLock.current ||
            !withdrawingId
        ) {
            return;
        }

        const nomination =
            election.myNominations.find(
                (item) => item.id === withdrawingId,
            );

        if (
            !nomination ||
            !canWithdrawMemberNomination(
                election,
                nomination,
            )
        ) {
            setError("This nomination cannot be withdrawn.");
            return;
        }

        mutationLock.current = true;

        setSubmitting(true);
        setError("");
        setMessage("");

        try {

            const response =
                await memberElectionService.withdrawNomination(
                    election.id,
                    withdrawingId,
                );

            if (!response.success) {
                throw new Error(
                    response.message ||
                    "Unable to withdraw nomination.",
                );
            }

            setWithdrawingId(null);

            setMessage(
                response.message ||
                "Nomination withdrawn successfully.",
            );

            try {
                if (await onChanged() === false) {
                    setError(
                        "Nomination withdrawn. Refresh to retrieve the latest status.",
                    );
                }
            } catch {
                setError(
                    "Nomination withdrawn. Please refresh the election.",
                );
            }

        } catch (err) {

            setError(getApiError(err).message);

        } finally {

            mutationLock.current = false;
            setSubmitting(false);
        }
    }

    return (
        <section className="space-y-6">

            <div>

                <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
                    My Nominations
                </h3>

                <p className="mt-1 text-sm text-gray-500">
                    Apply for an election position and track
                    your nomination status.
                </p>

            </div>

            {error && (

                <div
                    role="alert"
                    className="rounded-lg bg-red-50 p-3 text-sm text-red-600"
                >
                    {error}
                </div>

            )}

            {message && (

                <div
                    role="status"
                    className="rounded-lg bg-green-50 p-3 text-sm text-green-700"
                >
                    {message}
                </div>

            )}

            {election.actions.canNominate &&
                availablePositions.length > 0 ? (

                    <div className="space-y-4 rounded-xl border border-gray-200 p-5 dark:border-gray-800">

                        <h4 className="font-semibold text-gray-800 dark:text-white">
                            Nominate Yourself
                        </h4>

                        <div>

                            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Election Position *
                            </label>

                            <select
                                value={positionId}
                                disabled={submitting}
                                onChange={(event) =>
                                    setPositionId(event.target.value)
                                }
                                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                            >

                                <option value="">
                                    Select a position
                                </option>

                                {availablePositions.map(
                                    (position) => (

                                        <option
                                            key={position.id}
                                            value={position.id}
                                        >
                                            {position.title}
                                        </option>

                                    ),
                                )}

                            </select>

                        </div>

                        <div>

                            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Manifesto
                            </label>

                            <textarea
                                value={manifesto}
                                maxLength={10000}
                                rows={6}
                                disabled={submitting}
                                onChange={(event) =>
                                    setManifesto(event.target.value)
                                }
                                placeholder="Explain why members should elect you..."
                                className="w-full rounded-lg border border-gray-300 bg-transparent px-3 py-2.5 text-sm dark:border-gray-700 dark:text-white"
                            />

                            <p className="mt-1 text-right text-xs text-gray-500">
                                {manifesto.length}/10000
                            </p>

                        </div>

                        <button
                            type="button"
                            disabled={
                                submitting ||
                                !positionId ||
                                Boolean(withdrawingId)
                            }
                            onClick={() =>
                                void handleNominate()
                            }
                            className="rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white disabled:opacity-40"
                        >

                            {submitting
                                ? "Processing..."
                                : "Submit Nomination"}

                        </button>

                    </div>

                ) : (

                    <div className="rounded-lg bg-gray-50 p-4 text-sm text-gray-500 dark:bg-gray-800">

                        {election.actions.canNominate
                            ? "No additional positions are available for self-nomination."
                            : "Self-nomination is not currently available for this election."}

                    </div>

                )}

            {election.myNominations.length === 0 ? (

                <p className="py-6 text-center text-sm text-gray-500">
                    You have no nominations for this election.
                </p>

            ) : (

                <div className="space-y-4">

                    {election.myNominations.map(
                        (nomination) => (

                            <article
                                key={nomination.id}
                                className="space-y-4 rounded-xl border border-gray-200 p-5 dark:border-gray-800"
                            >

                                <div className="flex flex-wrap items-center justify-between gap-3">

                                    <h4 className="font-semibold text-gray-800 dark:text-white">
                                        {nomination.position.title}
                                    </h4>

                                    <ElectionCandidateStatusBadge
                                        status={nomination.status}
                                    />

                                </div>

                                {nomination.manifesto && (

                                    <p className="whitespace-pre-wrap text-sm text-gray-600 dark:text-gray-300">
                                        {nomination.manifesto}
                                    </p>

                                )}

                                {nomination.reviewReason && (

                                    <div className="rounded-lg bg-gray-50 p-3 text-sm text-gray-600 dark:bg-gray-800 dark:text-gray-300">

                                        <p className="font-medium">
                                            Review Reason
                                        </p>

                                        <p className="mt-1">
                                            {nomination.reviewReason}
                                        </p>

                                    </div>

                                )}

                                {canWithdrawMemberNomination(
                                    election,
                                    nomination,
                                ) && (

                                    <button
                                        type="button"
                                        disabled={submitting}
                                        onClick={() =>
                                            setWithdrawingId(
                                                nomination.id,
                                            )
                                        }
                                        className="rounded-lg border border-red-300 px-4 py-2 text-sm font-medium text-red-600"
                                    >
                                        Withdraw Nomination
                                    </button>

                                )}

                                {withdrawingId === nomination.id && (

                                    <div className="space-y-3 rounded-lg bg-red-50 p-4 dark:bg-red-500/10">

                                        <p className="text-sm text-red-700 dark:text-red-400">
                                            Are you sure you want to withdraw this nomination?
                                        </p>

                                        <div className="flex flex-wrap gap-2">

                                            <button
                                                type="button"
                                                disabled={submitting}
                                                onClick={() =>
                                                    setWithdrawingId(null)
                                                }
                                                className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:text-gray-300"
                                            >
                                                Go Back
                                            </button>

                                            <button
                                                type="button"
                                                disabled={submitting}
                                                onClick={() =>
                                                    void handleWithdraw()
                                                }
                                                className="rounded-lg bg-red-600 px-3 py-2 text-sm font-medium text-white"
                                            >
                                                Confirm Withdrawal
                                            </button>

                                        </div>

                                    </div>

                                )}

                            </article>

                        ),
                    )}

                </div>

            )}

        </section>
    );
}