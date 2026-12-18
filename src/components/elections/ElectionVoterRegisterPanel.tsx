import {
    useRef,
    useState,
} from "react";

import type { FormEvent } from "react";

import ElectionConfigurationPagination
    from "./ElectionConfigurationPagination";

import electionNominationService
    from "../../api/ElectionNominationApi";

import {
    useElectionVoters,
    useElectionVoterSummary,
} from "../../hooks/useElectionNomination";

import {
    canGenerateElectionVoterRegister,
    formatElectionEnum,
} from "../../utils/electionNominationUtils";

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
    onChanged?: () => void | Promise<unknown>;
}

const inputClass =
    "rounded-lg border border-gray-300 bg-transparent " +
    "px-3 py-2.5 text-sm dark:border-gray-700 " +
    "dark:text-gray-300";

const secondaryButton =
    "rounded-lg border border-gray-300 px-4 py-2.5 " +
    "text-sm font-medium text-gray-700 " +
    "dark:border-gray-700 dark:text-gray-300 " +
    "disabled:opacity-40";

const cellClass =
    "px-4 py-4 text-sm text-gray-700 dark:text-gray-300";

function parseBooleanFilter(
    value: string,
): boolean | undefined {
    if (value === "true") return true;
    if (value === "false") return false;

    return undefined;
}

function formatBooleanFilter(
    value?: boolean,
): string {
    return value === undefined
        ? ""
        : String(value);
}

function SummaryItem({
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

function EligibilityBadge({
    eligible,
}: {
    eligible: boolean;
}) {
    return (
        <span
            className={[
                "inline-flex rounded-full px-2.5 py-1",
                "text-xs font-medium",

                eligible
                    ? "bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-400"
                    : "bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400",
            ].join(" ")}
        >
            {eligible
                ? "Eligible"
                : "Ineligible"}
        </span>
    );
}

export default function ElectionVoterRegisterPanel({
    election,
    canManage = false,
    onChanged,
}: Props) {

    const voters =
        useElectionVoters(election.id);

    const summary =
        useElectionVoterSummary(election.id);

    const [search, setSearch] =
        useState("");

    const [confirmGeneration, setConfirmGeneration] =
        useState(false);

    const [submitting, setSubmitting] =
        useState(false);

    const [error, setError] =
        useState("");

    const [message, setMessage] =
        useState("");

    const mutationLock = useRef(false);

    const registeredAt =
        summary.data?.registeredAt ??
        election.voterRegisterAt;

    const generated =
        Boolean(registeredAt);

    const canGenerate =
        canManage &&
        !summary.loading &&
        !summary.error &&
        canGenerateElectionVoterRegister(
            election,
        );

    function handleSearch(
        event: FormEvent<HTMLFormElement>,
    ) {
        event.preventDefault();

        voters.updateFilters({
            search: search.trim() || undefined,
        });
    }

    async function handleRefresh() {
        await Promise.all([
            voters.refresh(),
            summary.refresh(),
        ]);
    }

    async function handleGenerate() {
        if (
            !canManage ||
            !canGenerateElectionVoterRegister(
                election,
            ) ||
            mutationLock.current
        ) {
            return;
        }

        mutationLock.current = true;

        setSubmitting(true);
        setConfirmGeneration(false);
        setError("");
        setMessage("");

        try {
            const response =
                await electionNominationService.generateVoterRegister(
                    election.id,
                );

            if (!response.success) {
                throw new Error(
                    response.message ||
                    "Unable to generate voter register.",
                );
            }

            setMessage(
                response.message ||
                "Voter register generated successfully.",
            );

            try {
                const refreshed =
                    await Promise.all([
                        summary.refresh(),
                        voters.refresh(),
                    ]);

                if (
                    refreshed.some(
                        (result) => result === false,
                    )
                ) {
                    setError(
                        "The register was generated, but " +
                        "some records could not be refreshed.",
                    );
                }

                if (onChanged) {
                    const result = await onChanged();

                    if (result === false) {
                        setError(
                            "The register was generated, but " +
                            "election details could not be refreshed.",
                        );
                    }
                }

            } catch {
                setError(
                    "The register was generated. " +
                    "Please refresh the workspace.",
                );
            }

        } catch (err) {
            setError(getApiError(err).message);

        } finally {
            mutationLock.current = false;
            setSubmitting(false);
        }
    }

    const busy =
        submitting ||
        voters.loading ||
        summary.loading;

    return (
        <section className="space-y-6">

            {/* HEADER */}

            <div className="flex flex-wrap items-center justify-between gap-3">

                <div>
                    <h2 className="text-lg font-semibold text-gray-800 dark:text-white">
                        Voter Register
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        Manage voter eligibility and monitor
                        election participation.
                    </p>
                </div>

                <div className="flex flex-wrap gap-2">

                    <button
                        type="button"
                        disabled={busy}
                        className={secondaryButton}
                        onClick={() =>
                            void handleRefresh()
                        }
                    >
                        Refresh
                    </button>

                    {canGenerate && (
                        <button
                            type="button"
                            disabled={busy}
                            onClick={() =>
                                setConfirmGeneration(true)
                            }
                            className="rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-600 disabled:opacity-50"
                        >
                            {submitting
                                ? "Generating..."
                                : generated
                                    ? "Regenerate Register"
                                    : "Generate Register"}
                        </button>
                    )}

                </div>

            </div>

            {/* FEEDBACK */}

            {(error ||
                summary.error ||
                voters.error) && (
                <div
                    role="alert"
                    className="rounded-lg bg-red-50 p-3 text-sm text-red-600 dark:bg-red-500/10 dark:text-red-400"
                >
                    {error ||
                        summary.error ||
                        voters.error}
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

            {/* REGISTER STATUS */}

            <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-800">

                <p className="text-sm font-medium text-gray-800 dark:text-white">
                    Register Status
                </p>

                <p className="mt-2 text-sm text-gray-500">
                    {generated
                        ? `Last generated: ${
                            formatElectionDate(
                                registeredAt,
                                election.timezone,
                            )
                        }`
                        : "The voter register has not yet been generated."}
                </p>

                {!canGenerate &&
                    !summary.loading && (
                        <p className="mt-2 text-xs text-gray-500">
                            Register generation is currently
                            unavailable for this election.
                        </p>
                    )}

            </div>

            {/* CONFIRMATION */}

            {confirmGeneration && canGenerate && (
                <div
                    role="alert"
                    className="space-y-4 rounded-xl border border-amber-200 bg-amber-50 p-5 dark:border-amber-500/20 dark:bg-amber-500/10"
                >

                    <h3 className="font-semibold text-gray-800 dark:text-white">
                        {generated
                            ? "Regenerate Voter Register?"
                            : "Generate Voter Register?"}
                    </h3>

                    <p className="text-sm text-gray-700 dark:text-gray-300">
                        {generated
                            ? "This will replace the existing voter eligibility snapshot using the current membership records and election eligibility rules."
                            : "The server will evaluate members within the election scope and create the voter eligibility register."}
                    </p>

                    <p className="text-sm text-gray-700 dark:text-gray-300">
                        The server will reject the operation
                        if the register is no longer mutable.
                    </p>

                    <div className="flex flex-wrap justify-end gap-3">

                        <button
                            type="button"
                            disabled={submitting}
                            className={secondaryButton}
                            onClick={() =>
                                setConfirmGeneration(false)
                            }
                        >
                            Cancel
                        </button>

                        <button
                            type="button"
                            disabled={submitting}
                            onClick={() =>
                                void handleGenerate()
                            }
                            className="rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50"
                        >
                            Confirm Generation
                        </button>

                    </div>

                </div>
            )}

            {/* SUMMARY */}

            {summary.loading && !summary.data ? (
                <p className="py-6 text-center text-sm text-gray-500">
                    Loading register summary...
                </p>
            ) : summary.data && (
                <>

                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">

                        <SummaryItem
                            label="Total Evaluated Members"
                            value={summary.data.total}
                        />

                        <SummaryItem
                            label="Eligible Voters"
                            value={summary.data.eligible}
                        />

                        <SummaryItem
                            label="Ineligible Members"
                            value={summary.data.ineligible}
                        />

                        <SummaryItem
                            label="Votes Cast"
                            value={summary.data.voted}
                        />

                        <SummaryItem
                            label="Eligible Members Yet to Vote"
                            value={summary.data.notVoted}
                        />

                        <SummaryItem
                            label="Voter Turnout"
                            value={
                                `${summary.data.turnoutPercentage}%`
                            }
                        />

                    </div>

                    {/* TURNOUT */}

                    <div className="rounded-xl border border-gray-200 p-5 dark:border-gray-800">

                        <div className="mb-3 flex items-center justify-between gap-3">

                            <h3 className="text-sm font-semibold text-gray-800 dark:text-white">
                                Voter Participation
                            </h3>

                            <span className="text-sm font-medium text-brand-500">
                                {summary.data.turnoutPercentage}%
                            </span>

                        </div>

                        <div
                            role="progressbar"
                            aria-label="Voter turnout"
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-valuenow={
                                summary.data.turnoutPercentage
                            }
                            className="h-3 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800"
                        >

                            <div
                                className="h-full rounded-full bg-brand-500 transition-all"
                                style={{
                                    width: `${
                                        Math.min(
                                            100,
                                            Math.max(
                                                0,
                                                summary.data.turnoutPercentage,
                                            ),
                                        )
                                    }%`,
                                }}
                            />

                        </div>

                        <p className="mt-3 text-xs text-gray-500">
                            {summary.data.voted.toLocaleString()}
                            {" of "}
                            {summary.data.eligible.toLocaleString()}
                            {" eligible voters have voted."}
                        </p>

                    </div>

                    {/* EXCLUSION REASONS */}

                    {summary.data.exclusions.length > 0 && (
                        <div className="rounded-xl border border-gray-200 p-5 dark:border-gray-800">

                            <h3 className="mb-4 font-semibold text-gray-800 dark:text-white">
                                Eligibility Exclusion Reasons
                            </h3>

                            <div className="divide-y divide-gray-100 dark:divide-gray-800">

                                {summary.data.exclusions.map(
                                    (exclusion) => (
                                        <div
                                            key={
                                                exclusion.reason ??
                                                "unknown"
                                            }
                                            className="flex items-center justify-between gap-3 py-3"
                                        >

                                            <span className="text-sm text-gray-600 dark:text-gray-300">
                                                {
                                                    formatElectionEnum(
                                                        exclusion.reason,
                                                    )
                                                }
                                            </span>

                                            <span className="text-sm font-semibold text-gray-800 dark:text-white">
                                                {
                                                    exclusion.count.toLocaleString()
                                                }
                                            </span>

                                        </div>
                                    ),
                                )}

                            </div>

                        </div>
                    )}

                </>
            )}

            {/* FILTERS */}

            <div className="space-y-4">

                <h3 className="font-semibold text-gray-800 dark:text-white">
                    Registered Members
                </h3>

                <form
                    onSubmit={handleSearch}
                    className="flex flex-wrap items-center gap-3"
                >

                    <input
                        aria-label="Search registered members"
                        value={search}
                        maxLength={200}
                        placeholder="Name or membership number"
                        disabled={submitting}
                        onChange={(event) =>
                            setSearch(event.target.value)
                        }
                        className={`${inputClass} min-w-[220px] flex-1`}
                    />

                    <button
                        type="submit"
                        disabled={busy}
                        className="rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50"
                    >
                        Search
                    </button>

                    <select
                        aria-label="Filter voter eligibility"
                        value={
                            formatBooleanFilter(
                                voters.filters.isEligible,
                            )
                        }
                        disabled={submitting}
                        className={inputClass}
                        onChange={(event) =>
                            voters.updateFilters({
                                isEligible:
                                    parseBooleanFilter(
                                        event.target.value,
                                    ),
                            })
                        }
                    >
                        <option value="">
                            All Eligibility Statuses
                        </option>

                        <option value="true">
                            Eligible
                        </option>

                        <option value="false">
                            Ineligible
                        </option>

                    </select>

                    <select
                        aria-label="Filter voting status"
                        value={
                            formatBooleanFilter(
                                voters.filters.hasVoted,
                            )
                        }
                        disabled={submitting}
                        className={inputClass}
                        onChange={(event) =>
                            voters.updateFilters({
                                hasVoted:
                                    parseBooleanFilter(
                                        event.target.value,
                                    ),
                            })
                        }
                    >
                        <option value="">
                            All Voting Statuses
                        </option>

                        <option value="true">
                            Voted
                        </option>

                        <option value="false">
                            Not Voted
                        </option>

                    </select>

                    <button
                        type="button"
                        disabled={submitting}
                        className={secondaryButton}
                        onClick={() => {
                            setSearch("");

                            voters.updateFilters({
                                search: undefined,
                                isEligible: undefined,
                                hasVoted: undefined,
                            });
                        }}
                    >
                        Reset
                    </button>

                </form>

            </div>

            {/* VOTER TABLE */}

            <div className="overflow-hidden rounded-xl border border-gray-200 dark:border-gray-800">

                <div className="overflow-x-auto">

                    <table className="w-full min-w-[850px] text-left">

                        <thead className="border-b border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-gray-900">

                            <tr>
                                {[
                                    "Member",
                                    "Membership Number",
                                    "Eligibility",
                                    "Exclusion Reason",
                                    "Voting Status",
                                    "Registered At",
                                ].map((label) => (
                                    <th
                                        key={label}
                                        className="px-4 py-3 text-xs font-medium text-gray-500 dark:text-gray-400"
                                    >
                                        {label}
                                    </th>
                                ))}
                            </tr>

                        </thead>

                        <tbody className="divide-y divide-gray-100 dark:divide-gray-800">

                            {voters.loading ? (
                                <tr>
                                    <td
                                        colSpan={6}
                                        className="py-10 text-center text-sm text-gray-500"
                                    >
                                        Loading registered members...
                                    </td>
                                </tr>
                            ) : voters.error ? (
                                <tr>
                                    <td
                                        colSpan={6}
                                        className="py-10 text-center text-sm text-red-500"
                                    >
                                        Unable to load voter records.
                                    </td>
                                </tr>
                            ) : voters.voters.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={6}
                                        className="py-10 text-center text-sm text-gray-500"
                                    >
                                        {generated
                                            ? "No matching members found."
                                            : "No voter register has been generated."}
                                    </td>
                                </tr>
                            ) : (
                                voters.voters.map((voter) => (
                                    <tr key={voter.id}>

                                        <td className={cellClass}>
                                            <span className="font-medium text-gray-800 dark:text-white">
                                                {voter.fullName}
                                            </span>
                                        </td>

                                        <td className={cellClass}>
                                            {voter.membershipNumber}
                                        </td>

                                        <td className={cellClass}>
                                            <EligibilityBadge
                                                eligible={
                                                    voter.isEligible
                                                }
                                            />
                                        </td>

                                        <td className={cellClass}>
                                            {
                                                formatElectionEnum(
                                                    voter.exclusionReason,
                                                )
                                            }
                                        </td>

                                        <td className={cellClass}>
                                            {!voter.isEligible
                                                ? "Not applicable"
                                                : voter.hasVoted
                                                    ? (
                                                        <span className="font-medium text-green-600 dark:text-green-400">
                                                            Voted
                                                        </span>
                                                    )
                                                    : "Not Voted"}
                                        </td>

                                        <td className={cellClass}>
                                            {
                                                formatElectionDate(
                                                    voter.registeredAt,
                                                    election.timezone,
                                                )
                                            }
                                        </td>

                                    </tr>
                                ))
                            )}

                        </tbody>

                    </table>

                </div>

                <ElectionConfigurationPagination
                    pagination={voters.pagination}
                    loading={busy}
                    onPageChange={voters.setPage}
                />

            </div>

        </section>
    );
}