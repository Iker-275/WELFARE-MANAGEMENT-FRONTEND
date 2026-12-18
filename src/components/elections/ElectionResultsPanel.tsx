import {
    useRef,
    useState,
} from "react";

import electionResultService
    from "../../api/ElectionResultApi";

import ElectionContestResults
    from "./ElectionContestResults";

import {
    useElectionResults,
} from "../../hooks/useElectionResults";

import {
    canViewElectionResults,
    canCalculateElectionResults,
} from "../../utils/electionLifecycleUtils";

import {
    formatElectionDate,
} from "../../utils/electionUtils";

import {
    getApiError,
} from "../../utils/apiError";

import type {
    Election,
} from "../../types/ElectionType";

interface Props {
    election: Election;
    canManage?: boolean;
    onPublishRequested?: () => void;
}

const secondaryButton =
    "rounded-lg border border-gray-300 px-4 py-2.5 " +
    "text-sm font-medium text-gray-700 " +
    "dark:border-gray-700 dark:text-gray-300 " +
    "disabled:opacity-40";

const primaryButton =
    "rounded-lg bg-brand-500 px-4 py-2.5 " +
    "text-sm font-medium text-white hover:bg-brand-600 " +
    "disabled:opacity-40";

function SummaryCard({
    label,
    value,
}: {
    label: string;
    value: string | number;
}) {
    return (
        <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-800">

            <p className="text-sm text-gray-500">
                {label}
            </p>

            <p className="mt-2 text-2xl font-semibold text-gray-800 dark:text-white">

                {typeof value === "number"
                    ? value.toLocaleString()
                    : value}

            </p>

        </div>
    );
}

export default function ElectionResultsPanel({
    election,
    canManage = false,
    onPublishRequested,
}: Props) {

    const available =
        canViewElectionResults(election);

    const resource =
        useElectionResults(
            election.id,
            available,
        );

    const [confirmCalculation, setConfirmCalculation] =
        useState(false);

    const [submitting, setSubmitting] =
        useState(false);

    const [error, setError] =
        useState("");

    const [message, setMessage] =
        useState("");

    const mutationLock = useRef(false);

    const canCalculate =
        canManage &&
        canCalculateElectionResults(election);

    const busy =
        submitting ||
        resource.loading;

    const results = resource.data;

    const calculated =
        Boolean(
            results &&
            results.positions.length > 0 &&
            results.positions.every(
                (position) =>
                    position.calculated &&
                    position.results.length > 0,
            ),
        );

    const published =
        election.status === "RESULTS_PUBLISHED" ||
        election.status === "COMPLETED";

    async function handleCalculate() {

        if (
            !canCalculate ||
            busy ||
            mutationLock.current
        ) {
            return;
        }

        mutationLock.current = true;

        setSubmitting(true);
        setConfirmCalculation(false);
        setError("");
        setMessage("");

        try {
            const response =
                await electionResultService.calculateResults(
                    election.id,
                );

            if (!response.success) {
                throw new Error(
                    response.message ||
                    "Unable to calculate election results.",
                );
            }

            setMessage(
                response.message ||
                "Election results calculated successfully.",
            );

            const refreshed =
                await resource.refresh();

            if (!refreshed) {
                setError(
                    "Results were calculated, but the " +
                    "latest results could not be retrieved. " +
                    "Please refresh.",
                );
            }

        } catch (err) {

            setError(
                getApiError(err).message,
            );

        } finally {

            mutationLock.current = false;
            setSubmitting(false);
        }
    }

    if (!available) {

        return (
            <section className="space-y-4">

                <h2 className="text-lg font-semibold text-gray-800 dark:text-white">
                    Election Results
                </h2>

                <div className="rounded-xl border border-gray-200 p-8 text-center dark:border-gray-800">

                    <h3 className="font-medium text-gray-800 dark:text-white">
                        Results Not Available
                    </h3>

                    <p className="mt-2 text-sm text-gray-500">

                        {election.status === "CANCELLED"
                            ? "This election was cancelled."
                            : "Election results become available after voting has been closed."}

                    </p>

                </div>

            </section>
        );
    }

    return (
        <section className="space-y-6">

            {/* HEADER */}

            <div className="flex flex-wrap items-start justify-between gap-4">

                <div>

                    <h2 className="text-lg font-semibold text-gray-800 dark:text-white">
                        Election Results
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">

                        {published
                            ? "Official published election results."
                            : "Administrative results review before publication."}

                    </p>

                </div>

                <div className="flex flex-wrap gap-2">

                    <button
                        type="button"
                        disabled={busy}
                        className={secondaryButton}
                        onClick={() =>
                            void resource.refresh()
                        }
                    >
                        Refresh
                    </button>

                    {canCalculate && (

                        <button
                            type="button"
                            disabled={busy}
                            className={primaryButton}
                            onClick={() => {
                                setError("");
                                setMessage("");
                                setConfirmCalculation(true);
                            }}
                        >

                            {submitting
                                ? "Calculating..."
                                : calculated
                                    ? "Recalculate Results"
                                    : "Calculate Results"}

                        </button>

                    )}

                    {canCalculate &&
                        calculated &&
                        !resource.error &&
                        onPublishRequested && (

                            <button
                                type="button"
                                disabled={busy}
                                className={primaryButton}
                                onClick={onPublishRequested}
                            >
                                Publish Results
                            </button>

                        )}

                </div>

            </div>

            {/* FEEDBACK */}

            {(error || resource.error) && (

                <div
                    role="alert"
                    className="rounded-lg bg-red-50 p-3 text-sm text-red-600 dark:bg-red-500/10 dark:text-red-400"
                >
                    {error || resource.error}
                </div>

            )}

            {message && (

                <div
                    role="status"
                    className="rounded-lg bg-green-50 p-3 text-sm text-green-700 dark:bg-green-500/10 dark:text-green-400"
                >
                    {message}
                </div>

            )}

            {/* PUBLICATION STATUS */}

            <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-800">

                <p className="text-sm font-medium text-gray-800 dark:text-white">
                    Publication Status
                </p>

                <p className="mt-2 text-sm text-gray-500">

                    {published
                        ? `Published on ${
                            formatElectionDate(
                                election.resultsPublishedAt,
                                election.timezone,
                            )
                        }`
                        : "These results have not been published to members."}

                </p>

            </div>

            {/* CALCULATION CONFIRMATION */}

            {confirmCalculation && canCalculate && (

                <div className="space-y-4 rounded-xl border border-gray-300 bg-gray-50 p-5 dark:border-gray-700 dark:bg-gray-800">

                    <h3 className="font-semibold text-gray-800 dark:text-white">

                        {calculated
                            ? "Recalculate Election Results?"
                            : "Calculate Election Results?"}

                    </h3>

                    <p className="text-sm text-gray-600 dark:text-gray-300">

                        The server will validate ballot
                        integrity, aggregate votes and
                        determine the official rankings.

                        This operation does not publish
                        the results to members.

                    </p>

                    <div className="flex flex-wrap justify-end gap-3">

                        <button
                            type="button"
                            className={secondaryButton}
                            disabled={submitting}
                            onClick={() =>
                                setConfirmCalculation(false)
                            }
                        >
                            Cancel
                        </button>

                        <button
                            type="button"
                            disabled={busy}
                            className={primaryButton}
                            onClick={() =>
                                void handleCalculate()
                            }
                        >
                            Confirm Calculation
                        </button>

                    </div>

                </div>

            )}

            {/* RESULTS CONTENT */}

            {resource.loading && !results ? (

                <p className="py-10 text-center text-sm text-gray-500">
                    Loading election results...
                </p>

            ) : results ? (

                <>

                    {/* TURNOUT SUMMARY */}

                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">

                        <SummaryCard
                            label="Eligible Voters"
                            value={results.turnout.eligible}
                        />

                        <SummaryCard
                            label="Members Voted"
                            value={results.turnout.voted}
                        />

                        <SummaryCard
                            label="Ballots Cast"
                            value={results.turnout.ballots}
                        />

                        <SummaryCard
                            label="Did Not Vote"
                            value={results.turnout.notVoted}
                        />

                        <SummaryCard
                            label="Turnout"
                            value={
                                `${results.turnout.turnoutPercentage}%`
                            }
                        />

                    </div>

                    {/* PARTICIPATION */}

                    <div className="rounded-xl border border-gray-200 p-5 dark:border-gray-800">

                        <div className="mb-3 flex items-center justify-between">

                            <h3 className="text-sm font-semibold text-gray-800 dark:text-white">
                                Voter Turnout
                            </h3>

                            <span className="text-sm font-medium text-brand-500">

                                {results.turnout.turnoutPercentage}%

                            </span>

                        </div>

                        <div
                            role="progressbar"
                            aria-label="Election voter turnout"
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-valuenow={
                                results.turnout.turnoutPercentage
                            }
                            className="h-3 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800"
                        >

                            <div
                                className="h-full rounded-full bg-brand-500"
                                style={{
                                    width: `${
                                        Math.min(
                                            100,
                                            Math.max(
                                                0,
                                                results.turnout.turnoutPercentage,
                                            ),
                                        )
                                    }%`,
                                }}
                            />

                        </div>

                    </div>

                    {!calculated && !published && (

                        <div className="rounded-lg bg-amber-50 p-4 text-sm text-amber-700 dark:bg-amber-500/10 dark:text-amber-400">

                            Results have not been fully
                            calculated.

                            Use Calculate Results to retrieve
                            vote counts, rankings and elected
                            candidates.

                        </div>

                    )}

                    {/* CONTEST RESULTS */}

                    <div className="space-y-5">

                        <h3 className="font-semibold text-gray-800 dark:text-white">
                            Results by Position
                        </h3>

                        {results.positions.length === 0 ? (

                            <p className="py-8 text-center text-sm text-gray-500">
                                No election contests available.
                            </p>

                        ) : (

                            results.positions.map((contest) => (

                                <ElectionContestResults
                                    key={contest.positionId}
                                    contest={contest}
                                />

                            ))

                        )}

                    </div>

                </>

            ) : (

                <div className="rounded-xl border border-gray-200 p-6 text-center dark:border-gray-800">

                    <p className="text-sm text-gray-500">
                        No election results could be retrieved.
                    </p>

                    <button
                        type="button"
                        className="mt-3 text-sm font-medium text-brand-500"
                        onClick={() =>
                            void resource.refresh()
                        }
                    >
                        Retry
                    </button>

                </div>

            )}

        </section>
    );
}