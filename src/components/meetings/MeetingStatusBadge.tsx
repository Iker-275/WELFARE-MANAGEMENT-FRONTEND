import {
    MEETING_STATUS_CLASSES,
} from "../../constants/meetingConstants";

import {
    getMeetingStatusLabel,
} from "../../utils/meetingUtils";

import type {
    MeetingStatus,
} from "../../types/MeetingType";

interface Props {
    status: MeetingStatus;
}

export default function MeetingStatusBadge({
    status,
}: Props) {
    return (
        <span
            className={`
                inline-flex
                items-center
                rounded-full
                px-3
                py-1
                text-xs
                font-medium
                ${MEETING_STATUS_CLASSES[status] ??
                    "bg-gray-100 text-gray-700"}
            `}
        >
            {getMeetingStatusLabel(status)}
        </span>
    );
}