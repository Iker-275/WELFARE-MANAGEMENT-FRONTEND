import ElectionResultStatusBadge
    from "./ElectionResultStatusBadge";

import type {
    ElectionContestResult,
} from "../../types/ElectionResultType";

interface Props {
    contest: ElectionContestResult;
}

const cellClass =
    "px-4 py-4 text-sm text-gray-700 dark:text-gray-300";

function Metric({
    label,
    value,
}: {
    label: string;
    value: number;
}) {
    return (
        <div>

            <p className="text-xs text-gray-500">
                {label}
            </p>

            <p className="mt-1 text-lg font-semibold text-gray-800 dark:text-white">
                {value.toLocaleString()}
            </p>

        </div>
    );
}

export default function ElectionContestResults({
    contest,
}: Props) {

    const calculated =
        contest.calculated &&
        contest.results.length > 0;

    return (
        <section className="overflow-hidden rounded-xl border border-gray-200 dark:border-gray-800">

            {/* CONTEST HEADER */}

            <div className="space-y-5 p-5">

                <div className="flex flex-wrap items-start justify-between gap-3">

                    <div>

                        <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
                            {contest.title}
                        </h3>

                        <p className="mt-1 text-sm text-gray-500">

                            {contest.contestType === "REFERENDUM"
                                ? "Referendum"
                                : "Election Position"}

                            {" · "}

                            {contest.seatCount}
                            {" "}
                            {contest.seatCount === 1
                                ? "seat"
                                : "seats"}

                        </p>

                    </div>

                    <span
                        className={[
                            "rounded-full px-3 py-1 text-xs font-medium",

                            calculated
                                ? "bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-400"
                                : "bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400",
                        ].join(" ")}
                    >
                        {calculated
                            ? "Calculated"
                            : "Awaiting Calculation"}
                    </span>

                </div>

                {calculated && (

                    <div className="grid gap-4 rounded-lg bg-gray-50 p-4 sm:grid-cols-2 xl:grid-cols-5 dark:bg-gray-800/50">

                        <Metric
                            label="Total Selections"
                            value={contest.totalSelections}
                        />

                        <Metric
                            label="Participating Ballots"
                            value={contest.participatingBallots}
                        />

                        <Metric
                            label="Abstentions"
                            value={contest.abstentions}
                        />

                        <Metric
                            label="Elected"
                            value={contest.electedCount}
                        />

                        <Metric
                            label="Unfilled Seats"
                            value={contest.unfilledSeats}
                        />

                    </div>

                )}

                {calculated && contest.hasTie && (

                    <div className="rounded-lg bg-amber-50 p-3 text-sm text-amber-700 dark:bg-amber-500/10 dark:text-amber-400">

                        A tie has been identified by the
                        backend result calculation.

                        The tied options have not been
                        automatically declared elected.

                    </div>

                )}

            </div>

            {/* RESULTS TABLE */}

            <div className="overflow-x-auto">

                <table className="w-full min-w-[650px] text-left">

                    <thead className="border-y border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-gray-900">

                        <tr>

                            {[
                                "Rank",
                                contest.contestType === "REFERENDUM"
                                    ? "Option"
                                    : "Candidate",
                                "Votes",
                                "Vote Share",
                                "Result",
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

                        {contest.results.length === 0 ? (

                            <tr>

                                <td
                                    colSpan={5}
                                    className="py-8 text-center text-sm text-gray-500"
                                >
                                    No ballot options available.
                                </td>

                            </tr>

                        ) : (

                            contest.results.map((result) => (

                                <tr key={result.optionId}>

                                    <td className={cellClass}>
                                        {result.rank ?? "—"}
                                    </td>

                                    <td className={cellClass}>

                                        <span className="font-medium text-gray-800 dark:text-white">

                                            {result.candidate?.displayName ??
                                                result.label}

                                        </span>

                                    </td>

                                    <td className={cellClass}>

                                        {result.voteCount === null
                                            ? "—"
                                            : result.voteCount.toLocaleString()}

                                    </td>

                                    <td className={cellClass}>

                                        {result.voteCount === null ? (

                                            "—"

                                        ) : (

                                            <div className="min-w-[140px] space-y-2">

                                                <span className="text-sm font-medium">

                                                    {result.votePercentage}%

                                                </span>

                                                <div className="h-2 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">

                                                    <div
                                                        className="h-full rounded-full bg-brand-500"
                                                        style={{
                                                            width: `${
                                                                Math.min(
                                                                    100,
                                                                    Math.max(
                                                                        0,
                                                                        result.votePercentage,
                                                                    ),
                                                                )
                                                            }%`,
                                                        }}
                                                    />

                                                </div>

                                            </div>

                                        )}

                                    </td>

                                    <td className={cellClass}>

                                        <ElectionResultStatusBadge
                                            status={result.status}
                                        />

                                    </td>

                                </tr>

                            ))

                        )}

                    </tbody>

                </table>

            </div>

            {calculated && (

                <div className="border-t border-gray-200 px-5 py-3 text-xs text-gray-500 dark:border-gray-800">

                    Vote share represents the percentage
                    of total selections in this contest.

                    In contests allowing multiple selections,
                    total selections may exceed the number
                    of participating voters.

                </div>

            )}

        </section>
    );
}