import { Link } from "react-router-dom";

import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";

import ElectionFilters from "../../components/elections/ElectionFilters";
import ElectionPagination from "../../components/elections/ElectionPagination";
import ElectionsTable from "../../components/tables/BasicTables/ElectionsTable";

import { useElections } from "../../hooks/useElection";

export default function ElectionsPage() {
    const {
        elections,
        pagination,
        filters,
        loading,
        error,
        updateFilters,
        resetFilters,
        setPage,
    } = useElections();

    return (
        <>
            <PageMeta
                title="Elections"
                description="Manage association elections and voting."
            />

            <PageBreadcrumb pageTitle="Elections" />

            <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h2 className="text-xl font-semibold text-gray-800 dark:text-white/90">
                            Elections
                        </h2>

                        <p className="mt-1 text-sm text-gray-500">
                            Manage association elections and voting.
                        </p>
                    </div>

                    <Link
                        to="/elections/create"
                        className="rounded-lg bg-brand-500 px-5 py-3 text-sm font-medium text-white hover:bg-brand-600"
                    >
                        + Create Election
                    </Link>
                </div>

                {error && (
                    <div
                        role="alert"
                        className="rounded-lg bg-red-50 p-4 text-sm text-red-600 dark:bg-red-500/10"
                    >
                        {error}
                    </div>
                )}

                <ComponentCard title="Election Filters">
                    <ElectionFilters
                        filters={filters}
                        onChange={updateFilters}
                        onReset={resetFilters}
                    />
                </ComponentCard>

                <ComponentCard title="Elections">
                    {loading ? (
                        <div
                            role="status"
                            className="py-12 text-center text-sm text-gray-500"
                        >
                            Loading elections...
                        </div>
                    ) : !error ? (
                        <ElectionsTable
                            elections={elections}
                            canUpdate={true}
                        />
                    ) : null}

                    {pagination && !error && (
                        <ElectionPagination
                            pagination={pagination}
                            onPageChange={setPage}
                            onLimitChange={(limit) =>
                                updateFilters({ limit })
                            }
                            disabled={loading}
                        />
                    )}
                </ComponentCard>
            </div>
        </>
    );
}