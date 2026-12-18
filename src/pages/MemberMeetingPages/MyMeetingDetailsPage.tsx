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

import MemberMeetingResponse
    from "../../components/meetings/MemberMeetingResponse";

import MemberMeetingAttendance
    from "../../components/meetings/MemberMeetingAttendance";

import {
    MemberMeetingHeader,
    MemberMeetingPanel,
    MemberMeetingFeedback,
    MemberMeetingBadge,
    formatMemberMeetingDate,
    meetingLabel,
    memberButtonClass,
    memberPrimaryButtonClass,
} from "../../components/meetings/MemberMeetingUI";

function safeMeetingUrl(
    value: string | null,
): string | null {
    if (!value) {
        return null;
    }

    try {
        const url = new URL(value);

        if (
            url.protocol !== "https:" ||
            url.username ||
            url.password
        ) {
            return null;
        }

        return url.href;
    } catch {
        return null;
    }
}

export default function MyMeetingDetailsPage() {
    const { meetingId = "" } = useParams();

    const loader = useCallback(
        () =>
            memberMeetingService.getMyMeeting(
                meetingId,
            ),
        [meetingId],
    );

    const resource = useMeetingResource(
        loader,
        Boolean(meetingId),
    );

    const participation = resource.data;

    const meeting = participation?.meeting;

    const meetingUrl = safeMeetingUrl(
        meeting?.virtualMeetingUrl ?? null,
    );

    const canJoin =
        Boolean(meetingUrl) &&
        (
            meeting?.status === "SCHEDULED" ||
            meeting?.status === "IN_PROGRESS"
        );

    return (
        <div className="space-y-6">
            <Link
                to="/my-meetings"
                className={memberButtonClass}
            >
                Back to my meetings
            </Link>

            <MemberMeetingFeedback
                loading={resource.loading}
                error={resource.error}
                message={resource.message}
                onRetry={() =>
                    void resource.refresh()
                }
            />

            {meeting && participation &&
                !resource.loading && (
                    <>
                        <MemberMeetingHeader
                            title={meeting.title}
                            description={meeting.meetingNumber}
                            actions={
                                <MemberMeetingBadge
                                    value={meeting.status}
                                />
                            }
                        />

                        <div className="
                            grid gap-6
                            xl:grid-cols-[2fr_1fr]
                        ">
                            <div className="space-y-6">
                                <MemberMeetingPanel
                                    title="Meeting information"
                                >
                                    <div className="
                                        grid gap-5
                                        text-sm text-gray-700
                                        sm:grid-cols-2
                                        dark:text-gray-300
                                    ">
                                        <div>
                                            <p className="text-gray-500">
                                                Meeting type
                                            </p>

                                            <p className="mt-1">
                                                {meetingLabel(
                                                    meeting.type,
                                                )}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-gray-500">
                                                Meeting mode
                                            </p>

                                            <p className="mt-1">
                                                {meetingLabel(
                                                    meeting.mode,
                                                )}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-gray-500">
                                                Scheduled start
                                            </p>

                                            <p className="mt-1">
                                                {formatMemberMeetingDate(
                                                    meeting.scheduledStartAt,
                                                    meeting.timezone,
                                                )}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-gray-500">
                                                Scheduled end
                                            </p>

                                            <p className="mt-1">
                                                {meeting.scheduledEndAt
                                                    ? formatMemberMeetingDate(
                                                        meeting.scheduledEndAt,
                                                        meeting.timezone,
                                                    )
                                                    : "Not specified"}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-gray-500">
                                                Timezone
                                            </p>

                                            <p className="mt-1">
                                                {meeting.timezone}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-gray-500">
                                                Venue
                                            </p>

                                            <p className="mt-1">
                                                {meeting.venue ||
                                                    "Not applicable"}
                                            </p>
                                        </div>
                                    </div>

                                    {meeting.description && (
                                        <p className="
                                            mt-5 whitespace-pre-wrap
                                            text-sm text-gray-600
                                            dark:text-gray-300
                                        ">
                                            {meeting.description}
                                        </p>
                                    )}

                                    {canJoin && meetingUrl && (
                                        <a
                                            href={meetingUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className={`
                                                ${memberPrimaryButtonClass}
                                                mt-5
                                            `}
                                        >
                                            Join virtual meeting
                                        </a>
                                    )}

                                    {meeting.status ===
                                        "CANCELLED" && (
                                        <div className="
                                            mt-5 rounded-lg
                                            bg-red-50 p-4
                                            text-sm text-red-700
                                            dark:bg-red-950
                                            dark:text-red-300
                                        ">
                                            <strong>
                                                Meeting cancelled
                                            </strong>

                                            <p className="mt-1">
                                                {meeting.cancellationReason ||
                                                    "This meeting has been cancelled."}
                                            </p>
                                        </div>
                                    )}
                                </MemberMeetingPanel>

                                <MemberMeetingPanel
                                    title="Meeting agenda"
                                >
                                    {!meeting.agendaItems?.length ? (
                                        <p className="
                                            text-sm text-gray-500
                                        ">
                                            No agenda has been provided.
                                        </p>
                                    ) : (
                                        <div className="space-y-4">
                                            {[...meeting.agendaItems]
                                                .sort(
                                                    (a, b) =>
                                                        a.itemOrder -
                                                        b.itemOrder,
                                                )
                                                .map((item) => (
                                                    <div
                                                        key={item.id}
                                                        className="
                                                            flex gap-3
                                                            border-b
                                                            border-gray-100
                                                            pb-4
                                                            last:border-0
                                                            dark:border-gray-800
                                                        "
                                                    >
                                                        <span className="
                                                            text-sm text-gray-500
                                                        ">
                                                            {item.itemOrder}.
                                                        </span>

                                                        <div>
                                                            <h3 className="
                                                                text-sm
                                                                font-medium
                                                                text-gray-800
                                                                dark:text-white
                                                            ">
                                                                {item.title}
                                                            </h3>

                                                            {item.description && (
                                                                <p className="
                                                                    mt-1
                                                                    whitespace-pre-wrap
                                                                    text-sm
                                                                    text-gray-500
                                                                ">
                                                                    {item.description}
                                                                </p>
                                                            )}

                                                            {item.durationMinutes !=
                                                                null && (
                                                                <p className="
                                                                    mt-1
                                                                    text-xs
                                                                    text-gray-500
                                                                ">
                                                                    {item.durationMinutes}
                                                                    {" minutes"}
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>
                                                ))}
                                        </div>
                                    )}
                                </MemberMeetingPanel>
                            </div>

                            <div className="space-y-6">
                                <MemberMeetingResponse
                                    participation={participation}
                                    submitting={resource.submitting}
                                    onRespond={(payload) =>
                                        resource.mutate(() =>
                                            memberMeetingService
                                                .respondToInvitation(
                                                    meetingId,
                                                    payload,
                                                ),
                                        )
                                    }
                                />

                                <MemberMeetingAttendance
                                    participation={participation}
                                />

                                {meeting.status ===
                                    "COMPLETED" && (
                                    <MemberMeetingPanel
                                        title="Meeting minutes"
                                    >
                                        <p className="
                                            mb-4 text-sm
                                            text-gray-500
                                        ">
                                            Read the official minutes
                                            once they have been published
                                            and made available to you.
                                        </p>

                                        <Link
                                            to={`/my-meeting-minutes/${meetingId}`}
                                            className={memberButtonClass}
                                        >
                                            Check meeting minutes
                                        </Link>
                                    </MemberMeetingPanel>
                                )}
                            </div>
                        </div>
                    </>
                )}
        </div>
    );
}