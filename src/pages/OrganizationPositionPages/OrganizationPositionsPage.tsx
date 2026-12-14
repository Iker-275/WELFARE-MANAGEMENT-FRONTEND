import { useEffect, useState } from "react";

import { Link } from "react-router-dom";

import PageMeta from "../../components/common/PageMeta";

import PageBreadcrumb
    from "../../components/common/PageBreadCrumb";

import ComponentCard
    from "../../components/common/ComponentCard";

import OrganizationPositionFilters
    from "../../components/customComponents/OrganizationPositionFilters";

import OrganizationPositionsTable
    from "../../components/tables/BasicTables/OrganizationPositionsTable";

import {
    OrganizationFeedback,
    OrganizationPagination,
    OrganizationConfirmation,
    organizationButtonClass,
} from "../../components/customComponents/OrganizationSharedComponents";

import { useOrganizationPosition }
    from "../../hooks/useOrganizationPosition";

import type {
    OrganizationPosition,
    OrganizationPositionFilters as Filters,
} from "../../types/OrganizationPositionType";

export default function OrganizationPositionsPage() {
    const [filters, setFilters] = useState<Filters>({
        page: 1,
        limit: 20,
        sortBy: "createdAt",
        sortOrder: "desc",
    });

    const [selected, setSelected] =
        useState<OrganizationPosition | null>(null);

    const {
        positions,
        pagination,
        loading,
        submitting,
        message,
        error,
        fetchPositions,
        activatePosition,
        deactivatePosition,
    } = useOrganizationPosition();

    useEffect(() => {
        void fetchPositions(filters);
    }, [filters, fetchPositions]);

    return (
        <>
            <PageMeta
                title="Organization Positions"
                description="Manage organization positions"
            />

            <PageBreadcrumb pageTitle="Organization Positions" />

            <div className="space-y-6">
                <OrganizationFeedback
                    message={message}
                    error={error}
                />

                <ComponentCard title="Filters">
                    <OrganizationPositionFilters
                        filters={filters}
                        onChange={setFilters}
                    />
                </ComponentCard>

                <ComponentCard title="Organization Positions">
                    <div className="mb-4 flex justify-end">
                        <Link
                            to="/organization-positions/create"
                            className={organizationButtonClass}
                        >
                            Create Position
                        </Link>
                    </div>

                    <OrganizationPositionsTable
                        positions={positions}
                        loading={loading}
                        submitting={submitting}
                        onToggleStatus={setSelected}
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
                    title={
                        selected.isActive
                            ? "Deactivate Position"
                            : "Activate Position"
                    }
                    description={`Are you sure you want to ${
                        selected.isActive
                            ? "deactivate"
                            : "activate"
                    } ${selected.name}?`}
                    confirmLabel={
                        selected.isActive
                            ? "Deactivate"
                            : "Activate"
                    }
                    onConfirm={() =>
                        selected.isActive
                            ? deactivatePosition(selected.id)
                            : activatePosition(selected.id)
                    }
                    onClose={() => setSelected(null)}
                />
            )}
        </>
    );
}