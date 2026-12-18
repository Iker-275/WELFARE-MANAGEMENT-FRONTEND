import { Link } from "react-router-dom";

import ElectionStatusBadge
    from "./ElectionStatusBadge";

import {
    formatElectionDate,
} from "../../utils/electionUtils";

import {
    formatElectionEnum,
} from "../../utils/electionNominationUtils";

import type {
    MemberElection,
} from "../../types/MemberElectionType";

interface Props {
    election: MemberElection;
}

export default function MemberElectionCard({
    election,
}: Props) {

    const {
        participation,
        actions,
    } = election;

    const participationLabel =
        participation.hasVoted
            ? "Vote Submitted"
            : !participation.registered
                ? "Not Registered"
                : participation.isEligible
                    ? "Eligible to Vote"
                    : "Not Eligible";

    return (
        <article className="flex flex-col justify-between gap-5 rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]">

            <div className="space-y-4">

                <div className="flex flex-wrap items-center justify-between gap-3">

                    <p className="text-xs font-medium text-gray-500">
                        {election.electionNumber}
                    </p>

                    <ElectionStatusBadge
                        status={election.status}
                    />

                </div>

                <div>

                    <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
                        {election.title}
                    </h3>

                    <p className="mt-1 text-xs text-gray-500">
                        {formatElectionEnum(election.type)}
                        {" · "}
                        {formatElectionEnum(election.scopeType)}
                    </p>

                    {election.description && (

                        <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-gray-500">
                            {election.description}
                        </p>

                    )}

                </div>

                <div className="space-y-3 rounded-lg bg-gray-50 p-4 dark:bg-gray-800/50">

                    <div>

                        <p className="text-xs text-gray-500">
                            Voting Opens
                        </p>

                        <p className="mt-1 text-sm font-medium text-gray-800 dark:text-white">

                            {formatElectionDate(
                                election.votingOpenAt,
                                election.timezone,
                            )}

                        </p>

                    </div>

                    <div>

                        <p className="text-xs text-gray-500">
                            Voting Closes
                        </p>

                        <p className="mt-1 text-sm font-medium text-gray-800 dark:text-white">

                            {formatElectionDate(
                                election.votingCloseAt,
                                election.timezone,
                            )}

                        </p>

                    </div>

                </div>

                <div className="flex flex-wrap items-center gap-2">

                    <span
                        className={[
                            "rounded-full px-3 py-1 text-xs font-medium",

                            participation.hasVoted ||
                            participation.isEligible

                                ? "bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-400"

                                : "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400",
                        ].join(" ")}
                    >
                        {participationLabel}
                    </span>

                    <span className="text-xs text-gray-500">
                        {election._count.positions} contests
                    </span>

                </div>

            </div>

            <div className="flex flex-wrap gap-2 border-t border-gray-100 pt-4 dark:border-gray-800">

                <Link
                    to={`/my-elections/${election.id}`}
                    className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 dark:border-gray-700 dark:text-gray-300"
                >
                    View Details
                </Link>

                {actions.canViewBallot &&
                    actions.canVote && (

                        <Link
                            to={`/my-elections/${election.id}/ballot`}
                            className="rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-600"
                        >
                            Vote Now
                        </Link>

                    )}

                {actions.canViewResults && (

                    <Link
                        to={`/my-elections/${election.id}/results`}
                        className="rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-600"
                    >
                        View Results
                    </Link>

                )}

            </div>

        </article>
    );
}