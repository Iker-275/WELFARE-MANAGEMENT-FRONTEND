import { Link } from "react-router-dom";

import type {
    Election,
} from "../../../types/ElectionType";

import {
    ELECTION_TYPE_LABELS,
} from "../../../constants/electionConstants";

import {
    formatElectionDate,
    getElectionScopeName,
} from "../../../utils/electionUtils";

import ElectionStatusBadge from
    "../../elections/ElectionStatusBadge";

interface Props {
    elections: Election[];
    canUpdate: boolean;
}

export default function ElectionsTable({
    elections,
    canUpdate,
}: Props) {
    if (!elections.length) {
        return (
            <div className="py-12 text-center">
                <h3 className="font-medium text-gray-800 dark:text-white">
                    No elections found
                </h3>

                <p className="mt-2 text-sm text-gray-500">
                    Create an election or change
                    your search filters.
                </p>
            </div>
        );
    }

    return (
        <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left text-sm">
                <thead className="border-b border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-gray-900">
                    <tr>
                        {[
                            "Election",
                            "Type",
                            "Scope",
                            "Voting Opens",
                            "Voting Closes",
                            "Status",
                            "Actions",
                        ].map((heading) => (
                            <th
                                key={heading}
                                className="px-4 py-3 font-medium text-gray-500 dark:text-gray-400"
                            >
                                {heading}
                            </th>
                        ))}
                    </tr>
                </thead>

                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                    {elections.map((election) => (
                        <tr
                            key={election.id}
                            className="hover:bg-gray-50 dark:hover:bg-white/5"
                        >
                            <td className="px-4 py-4">
                                <Link
                                    to={`/elections/${election.id}`}
                                    className="font-medium text-gray-800 hover:text-brand-500 dark:text-white"
                                >
                                    {election.title}
                                </Link>

                                <p className="mt-1 text-xs text-gray-500">
                                    {election.electionNumber}
                                </p>
                            </td>

                            <td className="px-4 py-4 text-gray-600 dark:text-gray-300">
                                {ELECTION_TYPE_LABELS[
                                    election.type
                                ]}
                            </td>

                            <td className="px-4 py-4 text-gray-600 dark:text-gray-300">
                                {getElectionScopeName(
                                    election,
                                )}
                            </td>

                            <td className="px-4 py-4 text-gray-600 dark:text-gray-300">
                                {formatElectionDate(
                                    election.votingOpenAt,
                                    election.timezone,
                                )}
                            </td>

                            <td className="px-4 py-4 text-gray-600 dark:text-gray-300">
                                {formatElectionDate(
                                    election.votingCloseAt,
                                    election.timezone,
                                )}
                            </td>

                            <td className="px-4 py-4">
                                <ElectionStatusBadge
                                    status={election.status}
                                />
                            </td>

                            <td className="px-4 py-4">
                                <div className="flex items-center gap-3">
                                    <Link
                                        to={`/elections/${election.id}`}
                                        className="font-medium text-brand-500"
                                    >
                                        View
                                    </Link>

                                    {canUpdate &&
                                        election.status ===
                                            "DRAFT" && (
                                        <Link
                                            to={`/elections/${election.id}/edit`}
                                            className="font-medium text-gray-600 dark:text-gray-300"
                                        >
                                            Edit
                                        </Link>
                                    )}
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}