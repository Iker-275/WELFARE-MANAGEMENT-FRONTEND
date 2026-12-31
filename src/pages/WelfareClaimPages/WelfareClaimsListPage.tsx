import {
    useEffect,
    useState,
} from "react";

import { Link } from "react-router-dom";

import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";

import WelfareClaimsTable from
    "../../components/tables/BasicTables/WelfareClaimsTable";

import WelfareClaimFilters from
    "../../components/customComponents/WelfareClaimFilters";

import WelfareClaimPagination from
    "../../components/customComponents/WelfareClaimPagination";

import {
    OrganizationFeedback,
    organizationButtonClass,
    organizationSecondaryButtonClass,
} from "../../components/customComponents/OrganizationSharedComponents";

import {
    useWelfareClaim,
} from "../../hooks/useWelfareClaim";

import type {
    WelfareClaimFilters as Filters,
} from "../../types/WelfareClaimApiType";
import ReportQuickActions from "../ReportPages/ReportQuickActions";

const DEFAULT_FILTERS: Filters = {
    page: 1,
    limit: 20,
    sortBy: "createdAt",
    sortOrder: "desc",
};

export default function WelfareClaimsListPage({
    admin = false,
}: {
    admin?: boolean;
}) {
    const {
        myClaims,
        adminClaims,
        fetchMyClaims,
        fetchClaims,
        message,
        error,
    } = useWelfareClaim();

    const [filters, setFilters] =
        useState<Filters>({
            ...DEFAULT_FILTERS,
        });

    const list = admin
        ? adminClaims
        : myClaims;

    const fetchList = admin
        ? fetchClaims
        : fetchMyClaims;

    const pageTitle = admin
        ? "Welfare Claims"
        : "My Welfare Claims";

    function normalizedFilters(): Filters {
        return {
            ...filters,
            search:
                filters.search?.trim() || undefined,
            memberId:
                filters.memberId?.trim() || undefined,
        };
    }

    useEffect(() => {
        const timeout = window.setTimeout(() => {
            void fetchList({
                ...filters,
                search:
                    filters.search?.trim() ||
                    undefined,
                memberId:
                    filters.memberId?.trim() ||
                    undefined,
            });
        }, 300);

        return () =>
            window.clearTimeout(timeout);
    }, [filters, fetchList]);

    return (
        <>
            <PageMeta
                title={pageTitle}
                description="Manage welfare claims"
            />

            <PageBreadcrumb pageTitle={pageTitle} />

            <div className="space-y-6">
                <OrganizationFeedback
                    message={message}
                    error={list.error || error}
                />

                <ComponentCard title={pageTitle}>
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <h2 className="font-semibold text-gray-800 dark:text-white">
                                {admin
                                    ? "Claims management"
                                    : "My submitted and draft claims"}
                            </h2>

                            <p className="mt-1 text-sm text-gray-500">
                                {admin
                                    ? "Review welfare claims across the association."
                                    : "Create and track your welfare assistance requests."}
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                            {admin && (
                                <ReportQuickActions
                                    code="CLAIMS"
                                    filters={{
                                        memberId: filters.memberId ?? "",
                                        status: filters.status ?? "",
                                        claimType: filters.claimType ?? "",
                                    }}
                                    disabled={
                                        list.loading ||
                                        Boolean(filters.workflowVersionId) ||
                                        Boolean(filters.search?.trim()) ||
                                        Boolean(filters.regionId) ||
                                        Boolean(filters.branchId) ||
                                        Boolean(filters.chapterId) ||
                                        Boolean(filters.groupId)
                                    }
                                />
                            )}

                            <button
                                type="button"
                                disabled={list.loading}
                                className={organizationSecondaryButtonClass}
                                onClick={() =>
                                    void fetchList(
                                        normalizedFilters(),
                                    )
                                }
                            >
                                Refresh
                            </button>

                            {!admin && (
                                <Link
                                    to="/my-claims/create"
                                    className={organizationButtonClass}
                                >
                                    + Create claim
                                </Link>
                            )}
                        </div>
                    </div>

                    <div className="mt-6">
                        <WelfareClaimFilters
                            admin={admin}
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

                <ComponentCard title="Available Claims">
                    <div className="space-y-4">
                        <p className="text-sm text-gray-500">
                            Total matching claims:{" "}
                            {list.pagination.total}
                        </p>

                        <WelfareClaimsTable
                            claims={list.data}
                            loading={list.loading}
                            admin={admin}
                        />

                        <WelfareClaimPagination
                            pagination={list.pagination}
                            loading={list.loading}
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