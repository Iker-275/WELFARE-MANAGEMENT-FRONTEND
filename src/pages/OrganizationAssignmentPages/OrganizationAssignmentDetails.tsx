import { useEffect, useState } from "react";

import {
    Link,
    useParams,
} from "react-router-dom";

import PageMeta from "../../components/common/PageMeta";

import PageBreadcrumb
    from "../../components/common/PageBreadCrumb";

import ComponentCard
    from "../../components/common/ComponentCard";

import {
    OrganizationFeedback,
    OrganizationStatus,
    OrganizationConfirmation,
    formatOrganizationDate,
    organizationButtonClass,
    organizationSecondaryButtonClass,
} from "../../components/customComponents/OrganizationSharedComponents";

import {
    getAssignmentScopeName,
    getAssignmentUserName,
} from "../../utils/organizationAssignmentUtils";

import { useOrganizationAssignment }
    from "../../hooks/useOrganizationAssignment";

export default function OrganizationAssignmentDetails() {
    const { id } = useParams<{ id: string }>();

    const [loading, setLoading] = useState(true);

    const [confirm, setConfirm] = useState(false);

    const {
        selectedAssignment,
        fetchAssignment,
        revokeAssignment,
        submitting,
        message,
        error,
        clearMessage,
    } = useOrganizationAssignment();

    useEffect(() => {
        let cancelled = false;

        clearMessage();

        const load = async () => {
            setLoading(true);

            if (id) await fetchAssignment(id);

            if (!cancelled) setLoading(false);
        };

        void load();

        return () => {
            cancelled = true;
        };
    }, [id, fetchAssignment, clearMessage]);

    const assignment =
        selectedAssignment?.id === id
            ? selectedAssignment
            : null;

    const appointer = assignment?.appointedBy;

    const appointedBy = appointer
        ? [
            appointer.firstName,
            appointer.lastName,
        ].filter(Boolean).join(" ")
            || appointer.email
            || appointer.id
        : "—";

    return (
        <>
            <PageMeta
                title="Organization Assignment Details"
                description="View organizational appointment details"
            />

            <PageBreadcrumb pageTitle="Assignment Details" />

            <div className="space-y-6">
                <OrganizationFeedback
                    message={message}
                    error={error}
                />

                <ComponentCard title="Appointment Information">
                    {loading ? (
                        <p>Loading assignment...</p>
                    ) : !assignment ? (
                        <p>Organization assignment not found.</p>
                    ) : (
                        <div className="space-y-6">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <div>
                                    <h2 className="text-xl font-semibold dark:text-white">
                                        {getAssignmentUserName(assignment)}
                                    </h2>

                                    <p className="text-sm text-gray-500">
                                        {assignment.position.name}
                                    </p>
                                </div>

                                <OrganizationStatus
                                    isActive={assignment.isActive}
                                    inactiveLabel="Revoked"
                                />
                            </div>

                            <div className="grid gap-5 md:grid-cols-2">
                                {[
                                    ["Email", assignment.user.email || "—"],
                                    ["Position Code", assignment.position.code],
                                    ["Scope Type", assignment.scopeType],
                                    ["Scope", getAssignmentScopeName(assignment)],
                                    ["Account Status", assignment.user.accountStatus],
                                    ["Appointed By", appointedBy],
                                    [
                                        "Start Date",
                                        formatOrganizationDate(assignment.startsAt),
                                    ],
                                    [
                                        "End Date",
                                        assignment.endsAt
                                            ? formatOrganizationDate(assignment.endsAt)
                                            : "Open-ended",
                                    ],
                                    [
                                        "Created At",
                                        formatOrganizationDate(assignment.createdAt),
                                    ],
                                    [
                                        "Updated At",
                                        formatOrganizationDate(assignment.updatedAt),
                                    ],
                                ].map(([label, value]) => (
                                    <div key={label}>
                                        <p className="text-sm text-gray-500">
                                            {label}
                                        </p>

                                        <p className="mt-1 font-medium dark:text-white">
                                            {value}
                                        </p>
                                    </div>
                                ))}
                            </div>

                            <div>
                                <p className="text-sm text-gray-500">
                                    Appointment Notes
                                </p>

                                <p className="mt-2 whitespace-pre-wrap dark:text-gray-300">
                                    {assignment.notes || "No notes provided."}
                                </p>
                            </div>

                            <div className="flex flex-wrap gap-3">
                                {assignment.isActive && (
                                    <>
                                        <Link
                                            to={`/organization-assignments/edit/${assignment.id}`}
                                            className={organizationButtonClass}
                                        >
                                            Edit Assignment
                                        </Link>

                                        <button
                                            type="button"
                                            disabled={submitting}
                                            onClick={() => setConfirm(true)}
                                            className="rounded-lg bg-red-600 px-4 py-2.5 text-sm text-white disabled:opacity-50"
                                        >
                                            Revoke Assignment
                                        </button>
                                    </>
                                )}

                                <Link
                                    to={`/users/${assignment.userId}`}
                                    className={organizationSecondaryButtonClass}
                                >
                                    View User
                                </Link>

                                <Link
                                    to={`/organization-positions/${assignment.positionId}`}
                                    className={organizationSecondaryButtonClass}
                                >
                                    View Position
                                </Link>

                                <Link
                                    to="/organization-assignments"
                                    className={organizationSecondaryButtonClass}
                                >
                                    Back
                                </Link>
                            </div>
                        </div>
                    )}
                </ComponentCard>
            </div>

            {confirm && assignment && (
                <OrganizationConfirmation
                    title="Revoke Assignment"
                    description="Are you sure you want to revoke this organizational appointment?"
                    confirmLabel="Revoke Assignment"
                    onConfirm={() =>
                        revokeAssignment(assignment.id)
                    }
                    onClose={() => setConfirm(false)}
                />
            )}
        </>
    );
}