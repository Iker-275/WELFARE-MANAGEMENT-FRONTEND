import { Link } from "react-router-dom";

import type {
    NotificationSchedule,
} from "../../../types/NotificationScheduleType";

import {
    NotificationScheduleStatusBadge,
} from "../../customComponents/NotificationScheduleSharedComponents";

import {
    NotificationEmptyState,
} from "../../customComponents/NotificationSharedComponents";

import {
    formatScheduleDate,
    formatScheduleEnum,
} from "../../../utils/notificationScheduleUtils";

interface Props {
    schedules: NotificationSchedule[];

    loading?: boolean;
}

export default function NotificationSchedulesTable({
    schedules,
    loading = false,
}: Props) {
    if (loading) {
        return (
            <p className="py-10 text-center text-sm text-gray-500">
                Loading schedules...
            </p>
        );
    }

    if (!schedules.length) {
        return (
            <NotificationEmptyState
                title="No schedules found"
                description="Create a notification schedule to automate recurring notifications."
            />
        );
    }

    return (
        <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-xs text-gray-500 dark:bg-gray-800">
                    <tr>
                        {[
                            "Schedule",
                            "Frequency",
                            "Version",
                            "Next execution",
                            "Occurrences",
                            "Status",
                            "Actions",
                        ].map((heading) => (
                            <th
                                key={heading}
                                className="whitespace-nowrap p-3"
                            >
                                {heading}
                            </th>
                        ))}
                    </tr>
                </thead>

                <tbody className="divide-y divide-gray-100 dark:divide-gray-800 dark:text-gray-300">
                    {schedules.map((schedule) => (
                        <tr key={schedule.id}>
                            <td className="p-3">
                                <p className="font-medium">
                                    {schedule.name}
                                </p>

                                <p className="mt-1 font-mono text-xs text-gray-500">
                                    {schedule.code}
                                </p>

                                {schedule.isSystem && (
                                    <p className="mt-1 text-xs text-gray-500">
                                        System schedule
                                    </p>
                                )}
                            </td>

                            <td className="p-3">
                                {formatScheduleEnum(
                                    schedule.currentVersion?.frequency,
                                )}
                            </td>

                            <td className="p-3">
                                {schedule.currentVersion
                                    ? `V${schedule.currentVersion.versionNumber}`
                                    : "—"}
                            </td>

                            <td className="whitespace-nowrap p-3">
                                {formatScheduleDate(
                                    schedule.nextExecutionAt,
                                    schedule.currentVersion?.timezone,
                                )}
                            </td>

                            <td className="p-3">
                                {schedule.occurrenceCount}
                            </td>

                            <td className="p-3">
                                <NotificationScheduleStatusBadge
                                    status={schedule.status}
                                />
                            </td>

                            <td className="p-3">
                                <Link
                                    to={`/notification-schedules/${schedule.id}`}
                                    className="font-medium text-brand-500"
                                >
                                    Manage
                                </Link>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}