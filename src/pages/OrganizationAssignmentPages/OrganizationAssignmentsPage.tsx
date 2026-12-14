import { useEffect, useState } from "react";

import {
    Link,
    useSearchParams,
} from "react-router-dom";

import PageMeta from "../../components/common/PageMeta";

import PageBreadcrumb
    from "../../components/common/PageBreadCrumb";

import ComponentCard
    from "../../components/common/ComponentCard";

import OrganizationAssignmentFilters
    from "../../components/customComponents/OrganizationAssignmentFilters";

import OrganizationAssignmentsTable
    from "../../components/tables/BasicTables/OrganizationAssignmentsTable";

import {
    OrganizationFeedback,
    OrganizationPagination,
    OrganizationConfirmation,
    organizationButtonClass,
    organizationSecondaryButtonClass,
} from "../../components/customComponents/OrganizationSharedComponents";

import { useOrganizationAssignment }
    from "../../hooks/useOrganizationAssignment";

import type {
    OrganizationAssignment,
    OrganizationAssignmentFilters as Filters,
} from "../../types/OrganizationAssignmentType";

import {
    getAssignmentUserName,
} from "../../utils/organizationAssignmentUtils";

export default function OrganizationAssignmentsPage() {
    const [searchParams] = useSearchParams();

    const positionId = searchParams.get("positionId");

    const userId = searchParams.get("userId");

    const [filters, setFilters] = useState<Filters>({
        page: 1,
        limit: 20,
        positionId: positionId || undefined,
        userId: userId || undefined,
    });

    const [selected, setSelected] =
        useState<OrganizationAssignment | null>(null);

    const {
        assignments,
        pagination,
        loading,
        submitting,
        message,
        error,
        fetchAssignments,
        revokeAssignment,
    } = useOrganizationAssignment();

    useEffect(() => {
        setFilters((current) => ({
            ...current,
            positionId: positionId || undefined,
            userId: userId || undefined,
            page: 1,
        }));
    }, [positionId, userId]);

    useEffect(() => {
        void fetchAssignments(filters);
    }, [filters, fetchAssignments]);

    return (
        <>
            <PageMeta
                title="Organization Assignments"
                description="Manage organizational appointments"
            />

            <PageBreadcrumb pageTitle="Organization Assignments" />

            <div className="space-y-6">
                <OrganizationFeedback
                    message={message}
                    error={error}
                />

                <ComponentCard title="Filters">
                    <OrganizationAssignmentFilters
                        filters={filters}
                        onChange={setFilters}
                    />
                </ComponentCard>

                <ComponentCard title="Organization Assignments">
                    <div className="mb-4 flex flex-wrap justify-end gap-3">
                        <Link
                            to="/organization-assignments/resolve"
                            className={organizationSecondaryButtonClass}
                        >
                            Resolve Approvers
                        </Link>

                        <Link
                            to={
                                filters.positionId
                                    ? `/organization-assignments/create?positionId=${filters.positionId}`
                                    : "/organization-assignments/create"
                            }
                            className={organizationButtonClass}
                        >
                            Create Assignment
                        </Link>
                    </div>

                    <OrganizationAssignmentsTable
                        assignments={assignments}
                        loading={loading}
                        submitting={submitting}
                        onRevoke={setSelected}
                    />

                    <OrganizationPagination
                        pagination={pagination}
                        loading={loading}
                        onPageChange={(page) =>
                            setFilters((current) => ({
                                ...current,
                                page,
                            }))
                        }
                        onLimitChange={(limit) =>
                            setFilters((current) => ({
                                ...current,
                                limit,
                                page: 1,
                            }))
                        }
                    />
                </ComponentCard>
            </div>

            {selected && (
                <OrganizationConfirmation
                    title="Revoke Organization Assignment"
                    description={`Revoke ${getAssignmentUserName(
                        selected
                    )}'s appointment as ${selected.position.name}?`}
                    confirmLabel="Revoke Assignment"
                    onConfirm={() =>
                        revokeAssignment(selected.id)
                    }
                    onClose={() => setSelected(null)}
                />
            )}
        </>
    );
}