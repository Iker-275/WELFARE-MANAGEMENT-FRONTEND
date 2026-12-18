import type {
    MemberMeetingParticipation,
} from "../../types/MemberMeetingType";

import {
    MemberMeetingPanel,
    MemberMeetingBadge,
    formatMemberMeetingDate,
} from "./MemberMeetingUI";

export default function MemberMeetingAttendance({
    participation,
}: {
    participation: MemberMeetingParticipation;
}) {
    const timezone =
        participation.meeting.timezone;

    return (
        <MemberMeetingPanel title="Your attendance">
            <div className="space-y-4">
                <MemberMeetingBadge
                    value={participation.attendanceStatus}
                />

                <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                        <p className="text-xs text-gray-500">
                            Checked in
                        </p>

                        <p className="
                            mt-1 text-sm text-gray-800
                            dark:text-gray-200
                        ">
                            {formatMemberMeetingDate(
                                participation.checkedInAt,
                                timezone,
                            )}
                        </p>
                    </div>

                    <div>
                        <p className="text-xs text-gray-500">
                            Checked out
                        </p>

                        <p className="
                            mt-1 text-sm text-gray-800
                            dark:text-gray-200
                        ">
                            {formatMemberMeetingDate(
                                participation.checkedOutAt,
                                timezone,
                            )}
                        </p>
                    </div>
                </div>

                {participation.attendanceStatus ===
                    "NOT_RECORDED" && (
                    <p className="text-sm text-gray-500">
                        Attendance has not yet been recorded
                        by the meeting administrator.
                    </p>
                )}
            </div>
        </MemberMeetingPanel>
    );
}