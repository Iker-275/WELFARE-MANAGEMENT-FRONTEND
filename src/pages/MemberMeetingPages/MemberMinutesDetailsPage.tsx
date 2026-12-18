import {
    useCallback,
} from "react";

import {
    Link,
    useParams,
} from "react-router-dom";

import memberMeetingService
    from "../../api/MemberMeetingApi";

import {
    useMeetingResource,
} from "../../hooks/useMeetingResource";

import MemberMinutesDocuments
    from "../../components/meetings/MemberMinutesDocuments";

import {
    MemberMeetingHeader,
    MemberMeetingPanel,
    MemberMeetingFeedback,
    MemberMeetingBadge,
    formatMemberMeetingDate,
    memberButtonClass,
} from "../../components/meetings/MemberMeetingUI";

export default function MemberMinutesDetailsPage() {
    const { meetingId = "" } = useParams();

    const loader = useCallback(
        () =>
            memberMeetingService.getMeetingMinutes(
                meetingId,
            ),
        [meetingId],
    );

    const resource = useMeetingResource(
        loader,
        Boolean(meetingId),
    );

    const minutes = resource.data;

    return (
        <div className="space-y-6">
            <Link
                to="/my-meeting-minutes"
                className={memberButtonClass}
            >
                Back to meeting minutes
            </Link>

            <MemberMeetingFeedback
                loading={resource.loading}
                error={resource.error}
                onRetry={() =>
                    void resource.refresh()
                }
            />

            {minutes &&
                !resource.loading &&
                !resource.error && (
                    <>
                        <MemberMeetingHeader
                            title={minutes.meeting.title}
                            description={
                                `${minutes.meeting.meetingNumber} · Official meeting minutes`
                            }
                            actions={
                                <MemberMeetingBadge
                                    value={minutes.status}
                                />
                            }
                        />

                        <MemberMeetingPanel>
                            <div className="
                                grid gap-4 text-sm
                                sm:grid-cols-2
                            ">
                                <div>
                                    <p className="text-gray-500">
                                        Meeting date
                                    </p>

                                    <p className="
                                        mt-1 text-gray-800
                                        dark:text-gray-200
                                    ">
                                        {formatMemberMeetingDate(
                                            minutes.meeting.scheduledStartAt,
                                            minutes.meeting.timezone,
                                        )}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-gray-500">
                                        Published on
                                    </p>

                                    <p className="
                                        mt-1 text-gray-800
                                        dark:text-gray-200
                                    ">
                                        {formatMemberMeetingDate(
                                            minutes.publishedAt,
                                            minutes.meeting.timezone,
                                        )}
                                    </p>
                                </div>
                            </div>
                        </MemberMeetingPanel>

                        <MemberMeetingPanel
                            title="Written minutes"
                        >
                            {minutes.content?.trim() ? (
                                <div className="
                                    whitespace-pre-wrap
                                    break-words
                                    text-sm leading-7
                                    text-gray-700
                                    dark:text-gray-300
                                ">
                                    {minutes.content}
                                </div>
                            ) : (
                                <p className="
                                    text-sm text-gray-500
                                ">
                                    The official minutes are
                                    provided in the attached
                                    documents below.
                                </p>
                            )}
                        </MemberMeetingPanel>

                        <MemberMinutesDocuments
                            meetingId={minutes.meetingId}
                            documents={minutes.documents}
                        />
                    </>
                )}
        </div>
    );
}