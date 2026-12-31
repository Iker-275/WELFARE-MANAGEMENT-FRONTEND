import {
    useEffect,
    useState,
} from "react";

import PageMeta from
    "../../components/common/PageMeta";

import PageBreadcrumb from
    "../../components/common/PageBreadCrumb";

import ComponentCard from
    "../../components/common/ComponentCard";

import WelfareDisbursementFilters from
    "../../components/customComponents/WelfareDisbursementFilters";

import WelfareDisbursementPagination from
    "../../components/customComponents/WelfareDisbursementPagination";

import WelfarePendingDisbursementsTable from
    "../../components/tables/BasicTables/WelfarePendingDisbursementsTable";

import {
    OrganizationFeedback,
    organizationSecondaryButtonClass,
} from "../../components/customComponents/OrganizationSharedComponents";

import {
    useWelfareClaimDisbursement,
} from "../../hooks/useWelfareClaimDisbursement";

import type {
    PendingDisbursementFilters,
} from "../../types/WelfareClaimDisbursementType";
import ReportQuickActions from "../ReportPages/ReportQuickActions";

const DEFAULT_FILTERS: PendingDisbursementFilters = {
    page: 1,
    limit: 20,
    sortBy: "approvedAt",
    sortOrder: "asc",
};

function normalizeFilters(
    filters: PendingDisbursementFilters,
): PendingDisbursementFilters {
    return {
        ...filters,

        search:
            filters.search?.trim() ||
            undefined,

        memberId:
            filters.memberId?.trim() ||
            undefined,
    };
}

export default function PendingWelfareDisbursementsPage() {
    const {
        pendingDisbursements,
        pendingPagination,
        pendingLoading,
        pendingError,

        message,
        error,

        fetchPendingDisbursements,
    } = useWelfareClaimDisbursement();

    const [filters, setFilters] =
        useState<PendingDisbursementFilters>({
            ...DEFAULT_FILTERS,
        });

    useEffect(() => {
        const timeout = window.setTimeout(() => {
            void fetchPendingDisbursements(
                normalizeFilters(filters),
            );
        }, 300);

        return () =>
            window.clearTimeout(timeout);
    }, [
        filters,
        fetchPendingDisbursements,
    ]);

    return (
        <>
            <PageMeta
                title="Welfare Claim Disbursements"
                description="Manage approved welfare claim disbursements"
            />

            <PageBreadcrumb
                pageTitle="Welfare Claim Disbursements"
            />

            <div className="space-y-6">
                <OrganizationFeedback
                    message={message}
                    error={pendingError || error}
                />

                <ComponentCard title="Pending Disbursements">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <p className="text-sm text-gray-500">
                                Matching claims
                            </p>

                            <p className="mt-2 text-3xl font-semibold text-gray-800 dark:text-white">
                                {pendingPagination.total}
                            </p>

                            <p className="mt-2 text-sm text-gray-500">
                                Manage approved claims awaiting
                                full or partial disbursement.
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                            <ReportQuickActions
                                code="PENDING_DISBURSEMENTS"
                                filters={{
                                    memberId: filters.memberId ?? "",
                                    claimType: filters.claimType ?? "",
                                    status: filters.status ?? "",
                                }}
                                disabled={
                                    pendingLoading ||
                                    Boolean(filters.search?.trim()) ||
                                    Boolean(filters.regionId) ||
                                    Boolean(filters.branchId) ||
                                    Boolean(filters.chapterId) ||
                                    Boolean(filters.groupId)
                                }
                            />

                            <button
                                type="button"
                                disabled={pendingLoading}
                                className={organizationSecondaryButtonClass}
                                onClick={() =>
                                    void fetchPendingDisbursements(
                                        normalizeFilters(filters),
                                    )
                                }
                            >
                                Refresh
                            </button>
                        </div>
                    </div>

                    <div className="mt-6 border-t border-gray-100 pt-6 dark:border-gray-800">
                        <WelfareDisbursementFilters
                            filters={filters}
                            onChange={setFilters}
                            onReset={() =>
                                setFilters({
                                    ...DEFAULT_FILTERS,
                                })
                            }
                        />
                    </div>
                </ComponentCard>

                <ComponentCard title="Claims Awaiting Disbursement">
                    <div className="space-y-4">
                        <WelfarePendingDisbursementsTable
                            disbursements={
                                pendingDisbursements
                            }
                            loading={pendingLoading}
                        />

                        <WelfareDisbursementPagination
                            pagination={pendingPagination}
                            loading={pendingLoading}
                            onPageChange={(page) =>
                                setFilters((previous) => ({
                                    ...previous,
                                    page,
                                }))
                            }
                            onLimitChange={(limit) =>
                                setFilters((previous) => ({
                                    ...previous,
                                    limit,
                                    page: 1,
                                }))
                            }
                        />
                    </div>
                </ComponentCard>
            </div>
        </>
    );
}