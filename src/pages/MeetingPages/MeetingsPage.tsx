import {
    useEffect,
    useState,
} from "react";

import {
    Link,
} from "react-router-dom";

import PageMeta
    from "../../components/common/PageMeta";

import PageBreadcrumb
    from "../../components/common/PageBreadCrumb";

import ComponentCard
    from "../../components/common/ComponentCard";

import MeetingFilters
    from "../../components/meetings/MeetingFilters";

import MeetingsTable
    from "../../components/tables/BasicTables/MeetingsTable";

import {
    useMeeting,
} from "../../hooks/useMeeting";

import type {
    MeetingFilters as Filters,
} from "../../types/MeetingType";

export default function MeetingsPage() {
    const {
        meetings,
        pagination,
        loading,
        error,
        fetchMeetings,
    } = useMeeting();

    const [filters, setFilters] =
        useState<Filters>({
            page: 1,
            limit: 20,
        });

    useEffect(() => {
        const timeout = window.setTimeout(
            () => {
                void fetchMeetings(filters);
            },
            300,
        );

        return () =>
            window.clearTimeout(timeout);
    }, [filters, fetchMeetings]);

    return (
        <>
            <PageMeta
                title="Meetings"
                description="Manage association meetings"
            />

            <PageBreadcrumb
                pageTitle="Meetings"
            />

            <div className="space-y-6">
                <div className="
                    flex flex-wrap items-center
                    justify-between gap-4
                ">
                    <div>
                        <h2 className="
                            text-xl font-semibold
                            text-gray-800
                            dark:text-white/90
                        ">
                            Meeting Management
                        </h2>

                        <p className="
                            mt-1 text-sm text-gray-500
                        ">
                            Organize meetings and manage
                            association proceedings.
                        </p>
                    </div>

                    <Link
                        to="/meetings/create"
                        className="
                            rounded-lg bg-brand-500
                            px-5 py-3 text-sm
                            font-medium text-white
                            hover:bg-brand-600
                        "
                    >
                        + Create Meeting
                    </Link>
                </div>

                {error && (
                    <div
                        role="alert"
                        className="
                            rounded-lg bg-red-50
                            p-4 text-sm text-red-600
                            dark:bg-red-500/10
                        "
                    >
                        {error}
                    </div>
                )}

                <ComponentCard title="Meeting Filters">
                    <MeetingFilters
                        filters={filters}
                        onChange={setFilters}
                        loading={loading}
                    />
                </ComponentCard>

                <ComponentCard title="Meetings">
                    <MeetingsTable
                        meetings={meetings}
                        loading={loading}
                        canUpdate={true}
                    />

                    <div className="
                        mt-4 flex flex-wrap
                        items-center justify-between
                        gap-4
                    ">
                        <p className="
                            text-sm text-gray-500
                        ">
                            {pagination.total === 0
                                ? "No meetings"
                                : `Showing ${
                                    (
                                        pagination.page - 1
                                    ) *
                                    pagination.limit + 1
                                }–${Math.min(
                                    pagination.page *
                                    pagination.limit,
                                    pagination.total,
                                )} of ${pagination.total} meetings`}
                        </p>

                        <div className="
                            flex items-center gap-3
                        ">
                            <button
                                type="button"
                                disabled={
                                    loading ||
                                    !pagination.hasPrevious
                                }
                                onClick={() =>
                                    setFilters(
                                        (previous) => ({
                                            ...previous,

                                            page:
                                                pagination.page - 1,
                                        }),
                                    )
                                }
                                className="
                                    rounded-lg border
                                    border-gray-300
                                    px-3 py-2 text-sm
                                    disabled:opacity-40
                                    dark:border-gray-700
                                    dark:text-gray-300
                                "
                            >
                                Previous
                            </button>

                            <span className="
                                text-sm text-gray-600
                                dark:text-gray-400
                            ">
                                {pagination.page} / {
                                    Math.max(
                                        pagination.totalPages,
                                        1,
                                    )
                                }
                            </span>

                            <button
                                type="button"
                                disabled={
                                    loading ||
                                    !pagination.hasNext
                                }
                                onClick={() =>
                                    setFilters(
                                        (previous) => ({
                                            ...previous,

                                            page:
                                                pagination.page + 1,
                                        }),
                                    )
                                }
                                className="
                                    rounded-lg border
                                    border-gray-300
                                    px-3 py-2 text-sm
                                    disabled:opacity-40
                                    dark:border-gray-700
                                    dark:text-gray-300
                                "
                            >
                                Next
                            </button>
                        </div>
                    </div>
                </ComponentCard>
            </div>
        </>
    );
}