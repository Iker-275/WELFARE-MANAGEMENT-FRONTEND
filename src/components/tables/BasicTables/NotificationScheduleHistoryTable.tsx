
import type {
    NotificationScheduleHistory,
} from "../../../types/NotificationScheduleType";

import {
    NotificationEmptyState,
} from "../../customComponents/NotificationSharedComponents";

import {
    formatScheduleDate,
    formatScheduleEnum,
} from "../../../utils/notificationScheduleUtils";

import {
    formatDisplayJson,
} from "../../../utils/displayJsonUtils";

interface Props {
    history: NotificationScheduleHistory[];
    loading?: boolean;
}

export default function NotificationScheduleHistoryTable({
    history,
    loading = false,
}: Props) {
    if (loading) {
        return (
            <p className="py-8 text-center text-sm text-gray-500">
                Loading audit history...
            </p>
        );
    }

    if (!history.length) {
        return (
            <NotificationEmptyState
                title="No audit records"
                description="Schedule configuration and lifecycle changes will appear here."
            />
        );
    }

    return (
        <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">

                <thead className="bg-gray-50 text-xs text-gray-500 dark:bg-gray-800">
                    <tr>
                        {[
                            "Action",
                            "Actor",
                            "Date",
                            "Details",
                        ].map((heading) => (
                            <th
                                key={heading}
                                className="p-3"
                            >
                                {heading}
                            </th>
                        ))}
                    </tr>
                </thead>

                <tbody className="divide-y divide-gray-100 dark:divide-gray-800 dark:text-gray-300">

                    {history.map((record) => (
                        <tr
                            key={record.id}
                            className="align-top"
                        >

                            <td className="p-3 font-medium">
                                {formatScheduleEnum(
                                    record.action,
                                )}
                            </td>

                            <td className="p-3 text-xs">
                                {record.actorId
                                    ? "User"
                                    : "System"}
                            </td>

                            <td className="whitespace-nowrap p-3">
                                {formatScheduleDate(
                                    record.createdAt,
                                )}
                            </td>

                            <td className="p-3">
                                <details>

                                    <summary className="cursor-pointer text-brand-500">
                                        View audit details
                                    </summary>

                                    <pre className="mt-3 max-h-80 max-w-[500px] overflow-auto rounded-lg bg-gray-50 p-3 text-xs dark:bg-gray-800">
                                        {formatDisplayJson(
                                            record,
                                        )}
                                    </pre>

                                </details>
                            </td>

                        </tr>
                    ))}

                </tbody>
            </table>
        </div>
    );
}