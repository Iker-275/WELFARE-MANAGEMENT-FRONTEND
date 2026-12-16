import { Link } from "react-router-dom";

import type {
    NotificationScheduleVersion,
} from "../../../types/NotificationScheduleType";

import {
    NotificationEmptyState,
} from "../../customComponents/NotificationSharedComponents";

import {
    formatScheduleDate,
    formatScheduleEnum,
} from "../../../utils/notificationScheduleUtils";

interface Props {
    scheduleId: string;

    versions: NotificationScheduleVersion[];

    currentVersionId?: string | null;

    loading?: boolean;
}

export default function NotificationScheduleVersionsTable({
    scheduleId,
    versions,
    currentVersionId,
    loading = false,
}: Props) {
    if (loading) {
        return (
            <p className="py-8 text-center text-sm text-gray-500">
                Loading versions...
            </p>
        );
    }

    if (!versions.length) {
        return (
            <NotificationEmptyState
                title="No schedule versions"
                description="Create a version to configure schedule execution."
            />
        );
    }

    return (
        <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-xs text-gray-500 dark:bg-gray-800">
                    <tr>
                        {[
                            "Version",
                            "Execution mode",
                            "Frequency",
                            "Starts at",
                            "Status",
                            "Published",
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
                    {versions.map((version) => (
                        <tr key={version.id}>
                            <td className="p-3">
                                <p className="font-medium">
                                    Version {version.versionNumber}
                                </p>

                                {version.id === currentVersionId && (
                                    <span className="mt-1 inline-flex rounded-full bg-green-50 px-2 py-1 text-xs text-green-700">
                                        Current version
                                    </span>
                                )}
                            </td>

                            <td className="p-3">
                                {formatScheduleEnum(
                                    version.executionMode,
                                )}
                            </td>

                            <td className="p-3">
                                {formatScheduleEnum(
                                    version.frequency,
                                )}
                            </td>

                            <td className="whitespace-nowrap p-3">
                                {formatScheduleDate(
                                    version.startsAt,
                                    version.timezone,
                                )}
                            </td>

                            <td className="p-3">
                                <span
                                    className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                                        version.status === "PUBLISHED"
                                            ? "bg-green-50 text-green-700"
                                            : version.status === "DRAFT"
                                                ? "bg-amber-50 text-amber-700"
                                                : "bg-gray-100 text-gray-600"
                                    }`}
                                >
                                    {formatScheduleEnum(version.status)}
                                </span>
                            </td>

                            <td className="p-3">
                                {formatScheduleDate(
                                    version.publishedAt,
                                )}
                            </td>

                            <td className="p-3">
                                <Link
                                    to={`/notification-schedules/${scheduleId}/versions/${version.id}`}
                                    className="font-medium text-brand-500"
                                >
                                    {version.status === "DRAFT"
                                        ? "Edit configuration"
                                        : "View configuration"}
                                </Link>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}