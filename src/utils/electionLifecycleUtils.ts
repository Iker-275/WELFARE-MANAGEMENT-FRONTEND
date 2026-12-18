import type {
    Election,
    ElectionStatus,
} from "../types/ElectionType";

import {
    formatElectionDate,
} from "./electionUtils";

export type ElectionLifecycleAction =
    | "PUBLISH"
    | "OPEN_NOMINATIONS"
    | "CLOSE_NOMINATIONS"
    | "OPEN_VOTING"
    | "CLOSE_VOTING"
    | "PUBLISH_RESULTS"
    | "COMPLETE"
    | "CANCEL";

export interface ElectionLifecycleActionConfig {
    action: ElectionLifecycleAction;
    label: string;
    description: string;

    enabled: boolean;

    disabledReason?: string;

    destructive?: boolean;
}

const cancellableStatuses: ElectionStatus[] = [
    "DRAFT",
    "PUBLISHED",
    "NOMINATIONS_OPEN",
    "NOMINATIONS_CLOSED",
    "VOTING_OPEN",
    "VOTING_CLOSED",
];

const resultsStatuses: ElectionStatus[] = [
    "VOTING_CLOSED",
    "RESULTS_PUBLISHED",
    "COMPLETED",
];

export function canViewElectionResults(
    election: Election,
): boolean {
    return resultsStatuses.includes(
        election.status,
    );
}

export function canCalculateElectionResults(
    election: Election,
): boolean {
    return election.status === "VOTING_CLOSED";
}

export function canCancelElection(
    election: Election,
): boolean {
    return cancellableStatuses.includes(
        election.status,
    );
}

function timestamp(
    value?: string | null,
): number {
    return value
        ? Date.parse(value)
        : Number.NaN;
}

export function getElectionLifecycleActions(
    election: Election,
    now = Date.now(),
): ElectionLifecycleActionConfig[] {

    const actions: ElectionLifecycleActionConfig[] = [];

    const nominationsOpenAt =
        timestamp(election.nominationsOpenAt);

    const nominationsCloseAt =
        timestamp(election.nominationsCloseAt);

    const votingOpenAt =
        timestamp(election.votingOpenAt);

    const votingCloseAt =
        timestamp(election.votingCloseAt);

    const hasNominationSchedule =
        Boolean(
            election.nominationsOpenAt ||
            election.nominationsCloseAt,
        );

    const validNominationWindow =
        Number.isFinite(nominationsOpenAt) &&
        Number.isFinite(nominationsCloseAt) &&
        nominationsOpenAt < nominationsCloseAt;

    const validVotingWindow =
        Number.isFinite(votingOpenAt) &&
        Number.isFinite(votingCloseAt) &&
        votingOpenAt < votingCloseAt;

    const formatDate = (
        value?: string | null,
    ) =>
        formatElectionDate(
            value,
            election.timezone,
        );

    switch (election.status) {

        case "DRAFT":

            actions.push({
                action: "PUBLISH",
                label: "Publish Election",

                description:
                    "Publish the election and lock its draft configuration. " +
                    "The server will validate all positions, options and candidate requirements.",

                enabled: true,
            });

            break;

        case "PUBLISHED":

            if (hasNominationSchedule) {

                const enabled =
                    validNominationWindow &&
                    now >= nominationsOpenAt &&
                    now < nominationsCloseAt;

                actions.push({
                    action: "OPEN_NOMINATIONS",
                    label: "Open Nominations",

                    description:
                        "Open the nomination period for eligible candidates.",

                    enabled,

                    disabledReason:
                        !validNominationWindow
                            ? "The nomination schedule is invalid."
                            : now < nominationsOpenAt
                                ? `Nominations open at ${formatDate(
                                    election.nominationsOpenAt,
                                )}.`
                                : now >= nominationsCloseAt
                                    ? "The nomination window has expired."
                                    : undefined,
                });

                break;
            }

            // Elections without scheduled nominations
            // may proceed directly to voting.

            actions.push({
                action: "OPEN_VOTING",
                label: "Open Voting",

                description:
                    "Prepare ballot options, rebuild the final voter register and open voting.",

                enabled:
                    validVotingWindow &&
                    now >= votingOpenAt &&
                    now < votingCloseAt,

                disabledReason:
                    !validVotingWindow
                        ? "The voting schedule is invalid."
                        : now < votingOpenAt
                            ? `Voting opens at ${formatDate(
                                election.votingOpenAt,
                            )}.`
                            : now >= votingCloseAt
                                ? "The voting window has expired."
                                : undefined,
            });

            break;

        case "NOMINATIONS_OPEN":

            actions.push({
                action: "CLOSE_NOMINATIONS",
                label: "Close Nominations",

                description:
                    "Close the nomination period. Existing nominations can still be reviewed before voting opens.",

                enabled:
                    Number.isFinite(nominationsCloseAt) &&
                    now >= nominationsCloseAt,

                disabledReason:
                    !Number.isFinite(nominationsCloseAt)
                        ? "The nomination deadline is invalid."
                        : now < nominationsCloseAt
                            ? `Nominations close at ${formatDate(
                                election.nominationsCloseAt,
                            )}.`
                            : undefined,
            });

            break;

        case "NOMINATIONS_CLOSED":

            actions.push({
                action: "OPEN_VOTING",
                label: "Open Voting",

                description:
                    "Prepare the final ballot and voter register, then allow eligible members to vote.",

                enabled:
                    validVotingWindow &&
                    now >= votingOpenAt &&
                    now < votingCloseAt,

                disabledReason:
                    !validVotingWindow
                        ? "The voting schedule is invalid."
                        : now < votingOpenAt
                            ? `Voting opens at ${formatDate(
                                election.votingOpenAt,
                            )}.`
                            : now >= votingCloseAt
                                ? "The voting window has expired."
                                : undefined,
            });

            break;

        case "VOTING_OPEN":

            actions.push({
                action: "CLOSE_VOTING",
                label: "Close Voting",

                description:
                    "Close voting after the configured deadline and prepare the election for results calculation.",

                enabled:
                    Number.isFinite(votingCloseAt) &&
                    now >= votingCloseAt,

                disabledReason:
                    !Number.isFinite(votingCloseAt)
                        ? "The voting deadline is invalid."
                        : now < votingCloseAt
                            ? `Voting closes at ${formatDate(
                                election.votingCloseAt,
                            )}.`
                            : undefined,
            });

            break;

        case "VOTING_CLOSED":

            actions.push({
                action: "PUBLISH_RESULTS",
                label: "Publish Results",

                description:
                    "Recalculate and publish the official election results. " +
                    "Published results cannot be recalculated through the administrative calculation endpoint.",

                enabled: true,
            });

            break;

        case "RESULTS_PUBLISHED":

            actions.push({
                action: "COMPLETE",
                label: "Complete Election",

                description:
                    "Mark the election as completed and finalize its lifecycle.",

                enabled: true,
            });

            break;

        case "COMPLETED":
        case "CANCELLED":
            break;
    }

    if (canCancelElection(election)) {

        actions.push({
            action: "CANCEL",
            label: "Cancel Election",

            description:
                "Cancel this election and record the reason for cancellation.",

            enabled: true,
            destructive: true,
        });
    }

    return actions;
}