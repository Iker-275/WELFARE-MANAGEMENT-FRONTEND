import {
    useEffect,
    useState,
} from "react";

import {
    useWelfareClaimApproval,
} from "../../hooks/useWelfareClaimApproval";

import WelfareClaimApprovalTimeline from
    "./WelfareClaimApprovalTimeline";

import {
    OrganizationFeedback,
    organizationSecondaryButtonClass,
} from "./OrganizationSharedComponents";

import {
    WelfareClaimRoundStatus,
} from "./WelfareClaimStatus";

import {
    formatClaimDate,
} from "../../utils/welfareClaimUtils";

interface Props {
    claimId: string;
    initialTab?: "current" | "history";
}

export default function WelfareClaimApprovalHistory({
    claimId,
    initialTab = "current",
}: Props) {
    const {
        execution,
        rounds,
        executionLoading,
        roundsLoading,
        executionError,
        roundsError,
        fetchExecution,
        fetchApprovalRounds,
    } = useWelfareClaimApproval();

    const [tab, setTab] =
        useState<"current" | "history">(
            initialTab,
        );

    const [expandedRoundId, setExpandedRoundId] =
        useState<string | null>(null);

    useEffect(() => {
        setExpandedRoundId(null);

        if (tab === "current") {
            void fetchExecution(claimId);
        } else {
            void fetchApprovalRounds(claimId);
        }
    }, [
        claimId,
        tab,
        fetchExecution,
        fetchApprovalRounds,
    ]);

    const loading =
        tab === "current"
            ? executionLoading
            : roundsLoading;

    const error =
        tab === "current"
            ? executionError
            : roundsError;

    const currentRound =
        execution?.claim.id === claimId
            ? execution.round
            : null;

    const claimRounds = rounds
        .filter((round) => round.claimId === claimId)
        .sort(
            (first, second) =>
                second.roundNumber - first.roundNumber,
        );

    const tabClass = (active: boolean) =>
        `rounded-lg px-4 py-2 text-sm font-medium ${
            active
                ? "bg-brand-500 text-white"
                : "text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-white/5"
        }`;

    return (
        <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex gap-2 rounded-xl border border-gray-200 p-1 dark:border-gray-800">
                    <button
                        type="button"
                        className={tabClass(
                            tab === "current",
                        )}
                        onClick={() =>
                            setTab("current")
                        }
                    >
                        Current execution
                    </button>

                    <button
                        type="button"
                        className={tabClass(
                            tab === "history",
                        )}
                        onClick={() =>
                            setTab("history")
                        }
                    >
                        Approval history
                    </button>
                </div>

                <button
                    type="button"
                    disabled={loading}
                    className={organizationSecondaryButtonClass}
                    onClick={() => {
                        if (tab === "current") {
                            void fetchExecution(claimId);
                        } else {
                            void fetchApprovalRounds(
                                claimId,
                            );
                        }
                    }}
                >
                    Refresh
                </button>
            </div>

            <OrganizationFeedback error={error} />

            {loading ? (
                <p className="py-10 text-center text-sm text-gray-500">
                    Loading approval information...
                </p>
            ) : error ? null : tab === "current" ? (
                currentRound ? (
                    <WelfareClaimApprovalTimeline
                        round={currentRound}
                    />
                ) : (
                    <p className="rounded-lg border border-dashed border-gray-300 p-6 text-center text-sm text-gray-500 dark:border-gray-700">
                        No current approval execution available.
                    </p>
                )
            ) : claimRounds.length === 0 ? (
                <p className="rounded-lg border border-dashed border-gray-300 p-6 text-center text-sm text-gray-500 dark:border-gray-700">
                    No approval rounds found.
                </p>
            ) : (
                <div className="space-y-4">
                    {claimRounds.map((round) => (
                        <div
                            key={round.id}
                            className="overflow-hidden rounded-xl border border-gray-200 dark:border-gray-800"
                        >
                            <button
                                type="button"
                                aria-expanded={
                                    expandedRoundId ===
                                    round.id
                                }
                                className="flex w-full flex-wrap items-center justify-between gap-3 p-4 text-left hover:bg-gray-50 dark:hover:bg-white/[0.03]"
                                onClick={() =>
                                    setExpandedRoundId(
                                        (previous) =>
                                            previous ===
                                            round.id
                                                ? null
                                                : round.id,
                                    )
                                }
                            >
                                <div>
                                    <p className="font-medium text-gray-800 dark:text-white">
                                        Round{" "}
                                        {round.roundNumber}
                                    </p>

                                    <p className="mt-1 text-xs text-gray-500">
                                        {formatClaimDate(
                                            round.startedAt,
                                        )}
                                    </p>
                                </div>

                                <div className="flex items-center gap-3">
                                    <WelfareClaimRoundStatus
                                        status={round.status}
                                    />

                                    <span className="text-sm text-gray-500">
                                        {expandedRoundId ===
                                        round.id
                                            ? "Collapse"
                                            : "Expand"}
                                    </span>
                                </div>
                            </button>

                            {expandedRoundId === round.id && (
                                <div className="border-t border-gray-100 p-5 dark:border-gray-800">
                                    <WelfareClaimApprovalTimeline
                                        round={round}
                                    />
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}