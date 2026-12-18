import { Link } from "react-router-dom";

import MeetingStatusBadge
    from "../../meetings/MeetingStatusBadge";

import {
    formatMeetingDate,
    getMeetingTypeLabel,
    getMeetingModeLabel,
} from "../../../utils/meetingUtils";

import type {
    Meeting,
} from "../../../types/MeetingType";

interface Props {
    meetings: Meeting[];
    loading: boolean;
    canUpdate: boolean;
}

const headerClass =
    "whitespace-nowrap px-5 py-3 text-left " +
    "text-xs font-medium uppercase " +
    "text-gray-500 dark:text-gray-400";

const cellClass =
    "px-5 py-4 text-sm text-gray-700 " +
    "dark:text-gray-300";

export default function MeetingsTable({
    meetings,
    loading,
    canUpdate,
}: Props) {
    return (
        <div className="
            overflow-hidden rounded-xl
            border border-gray-200
            dark:border-gray-800
        ">
            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead className="
                        border-b border-gray-200
                        bg-gray-50
                        dark:border-gray-800
                        dark:bg-gray-900
                    ">
                        <tr>
                            <th className={headerClass}>
                                Meeting
                            </th>

                            <th className={headerClass}>
                                Type
                            </th>

                            <th className={headerClass}>
                                Scheduled Date
                            </th>

                            <th className={headerClass}>
                                Mode
                            </th>

                            <th className={headerClass}>
                                Participants
                            </th>

                            <th className={headerClass}>
                                Status
                            </th>

                            <th className={headerClass}>
                                Actions
                            </th>
                        </tr>
                    </thead>

                    <tbody className="
                        divide-y divide-gray-100
                        dark:divide-gray-800
                    ">
                        {loading ? (
                            <tr>
                                <td
                                    colSpan={7}
                                    className="
                                        px-5 py-12
                                        text-center
                                        text-sm text-gray-500
                                    "
                                >
                                    Loading meetings...
                                </td>
                            </tr>
                        ) : meetings.length === 0 ? (
                            <tr>
                                <td
                                    colSpan={7}
                                    className="
                                        px-5 py-12
                                        text-center
                                        text-sm text-gray-500
                                    "
                                >
                                    No meetings found.
                                </td>
                            </tr>
                        ) : (
                            meetings.map((meeting) => (
                                <tr
                                    key={meeting.id}
                                    className="
                                        hover:bg-gray-50
                                        dark:hover:bg-white/[0.02]
                                    "
                                >
                                    <td className={cellClass}>
                                        <Link
                                            to={`/meetings/${meeting.id}`}
                                            className="
                                                font-medium
                                                text-gray-800
                                                hover:text-brand-500
                                                dark:text-white/90
                                            "
                                        >
                                            {meeting.title}
                                        </Link>

                                        <p className="
                                            mt-1 text-xs
                                            text-gray-500
                                        ">
                                            {meeting.meetingNumber}
                                        </p>
                                    </td>

                                    <td className={cellClass}>
                                        {getMeetingTypeLabel(
                                            meeting.type,
                                        )}
                                    </td>

                                    <td className={cellClass}>
                                        <div className="whitespace-nowrap">
                                            {formatMeetingDate(
                                                meeting.scheduledStartAt,
                                                meeting.timezone,
                                            )}
                                        </div>

                                        <p className="
                                            mt-1 text-xs
                                            text-gray-500
                                        ">
                                            {meeting.timezone}
                                        </p>
                                    </td>

                                    <td className={cellClass}>
                                        {getMeetingModeLabel(
                                            meeting.mode,
                                        )}
                                    </td>

                                    <td className={cellClass}>
                                        {meeting._count
                                            ?.participants ??
                                            meeting.eligibleMemberCount ??
                                            "—"}
                                    </td>

                                    <td className={cellClass}>
                                        <MeetingStatusBadge
                                            status={meeting.status}
                                        />
                                    </td>

                                    <td className={cellClass}>
                                        <div className="
                                            flex items-center
                                            gap-3
                                        ">
                                            <Link
                                                to={`/meetings/${meeting.id}`}
                                                className="
                                                    font-medium
                                                    text-brand-500
                                                    hover:underline
                                                "
                                            >
                                                View
                                            </Link>

                                            {canUpdate &&
                                                meeting.status ===
                                                    "DRAFT" && (
                                                <Link
                                                    to={`/meetings/edit/${meeting.id}`}
                                                    className="
                                                        font-medium
                                                        text-gray-600
                                                        hover:underline
                                                        dark:text-gray-400
                                                    "
                                                >
                                                    Edit
                                                </Link>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}