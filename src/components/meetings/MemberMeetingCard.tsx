import {
    Link,
} from "react-router-dom";

import type {
    MemberMeetingParticipation,
} from "../../types/MemberMeetingType";

import {
    MemberMeetingPanel,
    MemberMeetingBadge,
    formatMemberMeetingDate,
    meetingLabel,
    memberButtonClass,
} from "./MemberMeetingUI";

export default function MemberMeetingCard({
    participation,
}: {
    participation: MemberMeetingParticipation;
}) {
    const { meeting } = participation;

    return (
        <MemberMeetingPanel>
            <div className="space-y-4">
                <div className="
                    flex items-start
                    justify-between gap-3
                ">
                    <div>
                        <p className="text-xs text-gray-500">
                            {meeting.meetingNumber}
                        </p>

                        <h2 className="
                            mt-1 font-semibold
                            text-gray-800 dark:text-white
                        ">
                            {meeting.title}
                        </h2>
                    </div>

                    <MemberMeetingBadge
                        value={meeting.status}
                    />
                </div>

                <div className="
                    space-y-2 text-sm text-gray-600
                    dark:text-gray-400
                ">
                    <p>
                        {meetingLabel(meeting.type)}
                        {" · "}
                        {meetingLabel(meeting.mode)}
                    </p>

                    <p>
                        <strong>Starts:</strong>{" "}
                        {formatMemberMeetingDate(
                            meeting.scheduledStartAt,
                            meeting.timezone,
                        )}
                    </p>

                    <p className="text-xs">
                        {meeting.timezone}
                    </p>

                    {meeting.venue && (
                        <p>
                            <strong>Venue:</strong>{" "}
                            {meeting.venue}
                        </p>
                    )}
                </div>

                <div className="
                    flex flex-wrap gap-2
                    border-t border-gray-100 pt-3
                    dark:border-gray-800
                ">
                    <MemberMeetingBadge
                        value={participation.invitationStatus}
                    />

                    <MemberMeetingBadge
                        value={participation.attendanceStatus}
                    />
                </div>

                <Link
                    className={memberButtonClass}
                    to={`/my-meetings/${meeting.id}`}
                >
                    View meeting
                </Link>
            </div>
        </MemberMeetingPanel>
    );
}