import {
    useState,
    type FormEvent,
} from "react";

import PageMeta
    from "../../components/common/PageMeta";

import PageBreadcrumb
    from "../../components/common/PageBreadCrumb";

import MemberElectionCard
    from "../../components/elections/MemberElectionCard";

import ElectionConfigurationPagination
    from "../../components/elections/ElectionConfigurationPagination";

import {
    useMemberElections,
} from "../../hooks/useMemberElection";

import {
    ELECTION_STATUS_LABELS,
} from "../../constants/electionConstants";

import type {
    ElectionStatus,
} from "../../types/ElectionType";

export default function MyElectionsPage() {

    const resource =
        useMemberElections();

    const [search, setSearch] =
        useState("");

    const statuses = (
        Object.keys(ELECTION_STATUS_LABELS) as
            ElectionStatus[]
    ).filter(
        (status) => status !== "DRAFT",
    );

    function handleSearch(
        event: FormEvent<HTMLFormElement>,
    ) {
        event.preventDefault();

        resource.updateFilters({
            search: search.trim() || undefined,
        });
    }

    function handleReset() {
        setSearch("");
        resource.resetFilters();
    }

    return (
        <>

            <PageMeta
                title="My Elections"
                description="Association elections available to you."
            />

            <PageBreadcrumb
                pageTitle="My Elections"
            />

            <div className="space-y-6">

                <div>

                    <h2 className="text-xl font-semibold text-gray-800 dark:text-white">
                        Association Elections
                    </h2>

                    <p className="mt-2 text-sm text-gray-500">
                        View elections, participate in nominations,
                        cast your vote and access published results.
                    </p>

                </div>

                {/* FILTERS */}

                <form
                    onSubmit={handleSearch}
                    className="flex flex-wrap items-end gap-3 rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/[0.03]"
                >

                    <div className="min-w-[220px] flex-1">

                        <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                            Search Elections
                        </label>

                        <input
                            value={search}
                            onChange={(event) =>
                                setSearch(event.target.value)
                            }
                            placeholder="Election title or number..."
                            className="w-full rounded-lg border border-gray-300 bg-transparent px-3 py-2.5 text-sm dark:border-gray-700 dark:text-white"
                        />

                    </div>

                    <div className="min-w-[180px]">

                        <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                            Status
                        </label>

                        <select
                            value={resource.filters.status ?? ""}
                            onChange={(event) =>
                                resource.updateFilters({
                                    status:
                                        event.target.value
                                            ? event.target.value as ElectionStatus
                                            : undefined,
                                })
                            }
                            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                        >

                            <option value="">
                                All Statuses
                            </option>

                            {statuses.map((status) => (

                                <option
                                    key={status}
                                    value={status}
                                >
                                    {ELECTION_STATUS_LABELS[status]}
                                </option>

                            ))}

                        </select>

                    </div>

                    <button
                        type="submit"
                        className="rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white"
                    >
                        Search
                    </button>

                    <button
                        type="button"
                        onClick={handleReset}
                        className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm dark:border-gray-700 dark:text-gray-300"
                    >
                        Reset
                    </button>

                    <button
                        type="button"
                        disabled={resource.loading}
                        onClick={() =>
                            void resource.refresh()
                        }
                        className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm dark:border-gray-700 dark:text-gray-300"
                    >
                        Refresh
                    </button>

                </form>

                {resource.error && (

                    <div
                        role="alert"
                        className="rounded-lg bg-red-50 p-4 text-sm text-red-600 dark:bg-red-500/10 dark:text-red-400"
                    >
                        {resource.error}
                    </div>

                )}

                {resource.loading &&
                    !resource.elections.length ? (

                        <p className="py-12 text-center text-sm text-gray-500">
                            Loading elections...
                        </p>

                    ) : !resource.elections.length ? (

                        <div className="rounded-xl border border-gray-200 p-12 text-center dark:border-gray-800">

                            <h3 className="font-semibold text-gray-800 dark:text-white">
                                No Elections Found
                            </h3>

                            <p className="mt-2 text-sm text-gray-500">
                                {resource.error
                                    ? "Refresh to try again."
                                    : "No elections are currently available for these filters."}
                            </p>

                        </div>

                    ) : (

                        <div className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">

                            {resource.elections.map(
                                (election) => (

                                    <MemberElectionCard
                                        key={election.id}
                                        election={election}
                                    />

                                ),
                            )}

                        </div>

                    )}

                <ElectionConfigurationPagination
                    pagination={resource.pagination}
                    loading={resource.loading}
                    onPageChange={resource.setPage}
                />

            </div>

        </>
    );
}