import { Link } from "react-router-dom";

import type {
    OrganizationAssignment,
} from "../../../types/OrganizationAssignmentType";

import {
    OrganizationStatus,
    formatOrganizationDate,
} from "../../customComponents/OrganizationSharedComponents";

import {
    getAssignmentScopeName,
    getAssignmentUserName,
} from "../../../utils/organizationAssignmentUtils";

interface Props {
    assignments: OrganizationAssignment[];
    loading: boolean;
    submitting: boolean;

    onRevoke: (
        assignment: OrganizationAssignment
    ) => void;
}

export default function OrganizationAssignmentsTable({
    assignments,
    loading,
    submitting,
    onRevoke,
}: Props) {
    return (
        <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
                <thead className="border-b border-gray-200 bg-gray-50 text-gray-500 dark:border-gray-800 dark:bg-gray-900">
                    <tr>
                        {[
                            "User",
                            "Position",
                            "Scope",
                            "Start Date",
                            "End Date",
                            "Status",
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
                            <td colSpan={7} className="p-8 text-center">
                                Loading assignments...
                            </td>
                        </tr>
                    ) : assignments.length === 0 ? (
                        <tr>
                            <td colSpan={7} className="p-8 text-center">
                                No organization assignments found.
                            </td>
                        </tr>
                    ) : (
                        assignments.map((assignment) => (
                            <tr key={assignment.id}>
                                <td className="px-4 py-4">
                                    <p className="font-medium">
                                        {getAssignmentUserName(assignment)}
                                    </p>

                                    <p className="text-xs text-gray-500">
                                        {assignment.user.email}
                                    </p>
                                </td>

                                <td className="px-4 py-4">
                                    <p>{assignment.position.name}</p>

                                    <p className="text-xs text-gray-500">
                                        {assignment.position.code}
                                    </p>
                                </td>

                                <td className="px-4 py-4">
                                    <p>{assignment.scopeType}</p>

                                    <p className="text-xs text-gray-500">
                                        {getAssignmentScopeName(assignment)}
                                    </p>
                                </td>

                                <td className="whitespace-nowrap px-4 py-4">
                                    {formatOrganizationDate(
                                        assignment.startsAt
                                    )}
                                </td>

                                <td className="whitespace-nowrap px-4 py-4">
                                    {assignment.endsAt
                                        ? formatOrganizationDate(
                                            assignment.endsAt
                                        )
                                        : "Open-ended"}
                                </td>

                                <td className="px-4 py-4">
                                    <OrganizationStatus
                                        isActive={assignment.isActive}
                                        inactiveLabel="Revoked"
                                    />
                                </td>

                                <td className="px-4 py-4">
                                    <div className="flex items-center gap-3 whitespace-nowrap">
                                        <Link
                                            to={`/organization-assignments/${assignment.id}`}
                                            className="text-brand-500"
                                        >
                                            View
                                        </Link>

                                        {assignment.isActive && (
                                            <>
                                                <Link
                                                    to={`/organization-assignments/edit/${assignment.id}`}
                                                    className="text-brand-500"
                                                >
                                                    Edit
                                                </Link>

                                                <button
                                                    type="button"
                                                    disabled={submitting}
                                                    onClick={() =>
                                                        onRevoke(assignment)
                                                    }
                                                    className="text-red-600"
                                                >
                                                    Revoke
                                                </button>
                                            </>
                                        )}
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