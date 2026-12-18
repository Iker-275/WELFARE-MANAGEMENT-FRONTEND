import {
    useCallback,
    useState,
} from "react";

import {
    Link,
} from "react-router-dom";

import memberMeetingService
    from "../../api/MemberMeetingApi";

import {
    useMeetingResource,
} from "../../hooks/useMeetingResource";

import type {
    MeetingStatus,
} from "../../types/MeetingType";

import MemberMeetingCard
    from "../../components/meetings/MemberMeetingCard";

import {
    MemberMeetingHeader,
    MemberMeetingFeedback,
    MemberMeetingEmpty,
    MemberMeetingPagination,
    memberButtonClass,
    memberInputClass,
} from "../../components/meetings/MemberMeetingUI";

type MemberStatusFilter =
    Exclude<MeetingStatus, "DRAFT"> | "";

export default function MyMeetingsPage() {
    const [page, setPage] = useState(1);

    const [status, setStatus] =
        useState<MemberStatusFilter>("");

    const [searchInput, setSearchInput] =
        useState("");

    const [search, setSearch] =
        useState("");

    const loader = useCallback(
        () =>
            memberMeetingService.getMyMeetings({
                page,
                limit: 12,
                status: status || undefined,
                search: search || undefined,
            }),
        [page, status, search],
    );

    const resource =
        useMeetingResource(loader);

    return (
        <div className="space-y-6">
            <MemberMeetingHeader
                title="My Meetings"
                description="
                    View your meeting invitations,
                    schedules and attendance records.
                "
                actions={
                    <Link
                        to="/my-meeting-minutes"
                        className={memberButtonClass}
                    >
                        Meeting minutes
                    </Link>
                }
            />

            <form
                className="
                    grid gap-3 sm:grid-cols-[1fr_200px_auto]
                "
                onSubmit={(event) => {
                    event.preventDefault();

                    setPage(1);
                    setSearch(searchInput.trim());
                }}
            >
                <input
                    type="search"
                    aria-label="Search meetings"
                    placeholder="Search by title or meeting number"
                    className={memberInputClass}
                    value={searchInput}
                    onChange={(event) =>
                        setSearchInput(event.target.value)
                    }
                />

                <select
                    aria-label="Meeting status"
                    className={memberInputClass}
                    value={status}
                    onChange={(event) => {
                        setPage(1);

                        setStatus(
                            event.target.value as
                                MemberStatusFilter,
                        );
                    }}
                >
                    <option value="">
                        All statuses
                    </option>

                    <option value="SCHEDULED">
                        Upcoming
                    </option>

                    <option value="IN_PROGRESS">
                        In progress
                    </option>

                    <option value="COMPLETED">
                        Completed
                    </option>

                    <option value="CANCELLED">
                        Cancelled
                    </option>
                </select>

                <button
                    type="submit"
                    className={memberButtonClass}
                >
                    Search
                </button>
            </form>

            <MemberMeetingFeedback
                loading={resource.loading}
                error={resource.error}
                onRetry={() =>
                    void resource.refresh()
                }
            />

            {!resource.loading &&
                !resource.error &&
                resource.data?.data.length === 0 && (
                    <MemberMeetingEmpty
                        title="No meetings found"
                        description="
                            You do not have any meetings
                            matching the selected filters.
                        "
                    />
                )}

            {!resource.loading &&
                !resource.error &&
                resource.data && (
                    <>
                        <div className="
                            grid gap-4
                            md:grid-cols-2
                            2xl:grid-cols-3
                        ">
                            {resource.data.data.map(
                                (participation) => (
                                    <MemberMeetingCard
                                        key={participation.id}
                                        participation={
                                            participation
                                        }
                                    />
                                ),
                            )}
                        </div>

                        <MemberMeetingPagination
                            pagination={resource.data}
                            onPageChange={setPage}
                        />
                    </>
                )}
        </div>
    );
}