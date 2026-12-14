import { Link } from "react-router-dom";

import type {
    OrganizationPosition,
} from "../../../types/OrganizationPositionType";

import {
    OrganizationStatus,
    formatOrganizationDate,
} from "../../customComponents/OrganizationSharedComponents";

interface Props {
    positions: OrganizationPosition[];
    loading: boolean;
    submitting: boolean;

    onToggleStatus: (
        position: OrganizationPosition
    ) => void;
}

export default function OrganizationPositionsTable({
    positions,
    loading,
    submitting,
    onToggleStatus,
}: Props) {
    return (
        <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
                <thead className="border-b border-gray-200 bg-gray-50 text-gray-500 dark:border-gray-800 dark:bg-gray-900">
                    <tr>
                        {[
                            "Position",
                            "Code",
                            "Assignments",
                            "Status",
                            "Created",
                            "Actions",
                        ].map((heading) => (
                            <th
                                key={heading}
                                className="whitespace-nowrap px-4 py-3 font-medium"
                            >
                                {heading}
                            </th>
                        ))}
                    </tr>
                </thead>

                <tbody className="divide-y divide-gray-100 dark:divide-gray-800 dark:text-gray-300">
                    {loading ? (
                        <tr>
                            <td colSpan={6} className="p-8 text-center">
                                Loading positions...
                            </td>
                        </tr>
                    ) : positions.length === 0 ? (
                        <tr>
                            <td colSpan={6} className="p-8 text-center">
                                No organization positions found.
                            </td>
                        </tr>
                    ) : (
                        positions.map((position) => (
                            <tr key={position.id}>
                                <td className="px-4 py-4">
                                    <div className="font-medium">
                                        {position.name}
                                    </div>

                                    <div className="max-w-xs truncate text-xs text-gray-500">
                                        {position.description || "—"}
                                    </div>
                                </td>

                                <td className="px-4 py-4">
                                    {position.code}
                                </td>

                                <td className="px-4 py-4">
                                    {position._count?.assignments ?? "—"}
                                </td>

                                <td className="px-4 py-4">
                                    <OrganizationStatus
                                        isActive={position.isActive}
                                    />
                                </td>

                                <td className="whitespace-nowrap px-4 py-4">
                                    {formatOrganizationDate(
                                        position.createdAt
                                    )}
                                </td>

                                <td className="px-4 py-4">
                                    <div className="flex items-center gap-3 whitespace-nowrap">
                                        <Link
                                            to={`/organization-positions/${position.id}`}
                                            className="text-brand-500"
                                        >
                                            View
                                        </Link>

                                        <Link
                                            to={`/organization-positions/edit/${position.id}`}
                                            className="text-brand-500"
                                        >
                                            Edit
                                        </Link>

                                        <button
                                            type="button"
                                            disabled={submitting}
                                            onClick={() =>
                                                onToggleStatus(position)
                                            }
                                            className={
                                                position.isActive
                                                    ? "text-red-600"
                                                    : "text-green-600"
                                            }
                                        >
                                            {position.isActive
                                                ? "Deactivate"
                                                : "Activate"}
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
        </div>
    );
}