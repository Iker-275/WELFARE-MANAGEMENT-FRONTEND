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

import {
    MemberMeetingHeader,
    MemberMeetingPanel,
    MemberMeetingFeedback,
    MemberMeetingEmpty,
    MemberMeetingPagination,
    formatMemberMeetingDate,
    meetingLabel,
    memberButtonClass,
    memberInputClass,
} from "../../components/meetings/MemberMeetingUI";

export default function MemberMinutesPage() {
    const [page, setPage] =
        useState(1);

    const [searchInput, setSearchInput] =
        useState("");

    const [search, setSearch] =
        useState("");

    const loader = useCallback(
        () =>
            memberMeetingService.getPublishedMinutes({
                page,
                limit: 12,
                search: search || undefined,
            }),
        [page, search],
    );

    const resource =
        useMeetingResource(loader);

    return (
        <div className="space-y-6">
            <MemberMeetingHeader
                title="Meeting Minutes"
                description="
                    Read published meeting records
                    and official minutes documents.
                "
                actions={
                    <Link
                        to="/my-meetings"
                        className={memberButtonClass}
                    >
                        My meetings
                    </Link>
                }
            />

            <form
                className="flex flex-wrap gap-3"
                onSubmit={(event) => {
                    event.preventDefault();

                    setPage(1);
                    setSearch(searchInput.trim());
                }}
            >
                <div className="min-w-48 flex-1">
                    <input
                        type="search"
                        aria-label="Search meeting minutes"
                        placeholder="Search meeting minutes"
                        className={memberInputClass}
                        value={searchInput}
                        onChange={(event) =>
                            setSearchInput(
                                event.target.value,
                            )
                        }
                    />
                </div>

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
                        title="No published minutes"
                        description="
                            No meeting minutes matching
                            your search are available to you.
                        "
                    />
                )}

            {!resource.loading &&
                !resource.error &&
                resource.data && (
                    <>
                        <div className="
                            grid gap-4 md:grid-cols-2
                        ">
                            {resource.data.data.map(
                                (minutes) => (
                                    <MemberMeetingPanel
                                        key={minutes.id}
                                    >
                                        <div className="space-y-3">
                                            <p className="
                                                text-xs text-gray-500
                                            ">
                                                {minutes.meeting.meetingNumber}
                                            </p>

                                            <h2 className="
                                                font-semibold
                                                text-gray-800
                                                dark:text-white
                                            ">
                                                {minutes.meeting.title}
                                            </h2>

                                            <p className="
                                                text-sm text-gray-500
                                            ">
                                                {meetingLabel(
                                                    minutes.meeting.type,
                                                )}
                                            </p>

                                            <p className="
                                                text-sm text-gray-500
                                            ">
                                                Published:{" "}
                                                {formatMemberMeetingDate(
                                                    minutes.publishedAt,
                                                    minutes.meeting.timezone,
                                                )}
                                            </p>

                                            <p className="
                                                text-sm text-gray-500
                                            ">
                                                {minutes.documents.length}
                                                {" attached document(s)"}
                                            </p>

                                            <Link
                                                to={`/my-meeting-minutes/${minutes.meetingId}`}
                                                className={memberButtonClass}
                                            >
                                                Read minutes
                                            </Link>
                                        </div>
                                    </MemberMeetingPanel>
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