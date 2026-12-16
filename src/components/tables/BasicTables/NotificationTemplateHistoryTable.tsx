import type {
    NotificationTemplateHistory,
} from "../../../types/NotificationTemplateType";

import {
    formatNotificationDate,
    formatNotificationEnum,
} from "../../../utils/notificationUtils";

import {
    NotificationEmptyState,
} from "../../customComponents/NotificationSharedComponents";

interface Props {
    history: NotificationTemplateHistory[];
    loading: boolean;
}

export default function NotificationTemplateHistoryTable({
    history,
    loading,
}: Props) {
    if (loading) {
        return (
            <p className="py-10 text-center text-sm text-gray-500">
                Loading template history...
            </p>
        );
    }

    if (!history.length) {
        return (
            <NotificationEmptyState
                title="No history records"
            />
        );
    }

    return (
        <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-800">
            <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-xs text-gray-500 dark:bg-white/[0.03]">
                    <tr>
                        {[
                            "Action",
                            "Description",
                            "Actor",
                            "Date",
                        ].map((heading) => (
                            <th
                                key={heading}
                                className="whitespace-nowrap p-3 font-medium"
                            >
                                {heading}
                            </th>
                        ))}
                    </tr>
                </thead>

                <tbody className="divide-y divide-gray-100 dark:divide-gray-800 dark:text-gray-300">
                    {history.map((record) => (
                        <tr key={record.id}>
                            <td className="whitespace-nowrap p-3 font-medium">
                                {formatNotificationEnum(
                                    record.action,
                                )}
                            </td>

                            <td className="min-w-[200px] p-3">
                                {record.description || "—"}

                                {record.templateVersionId && (
                                    <p className="mt-1 break-all text-xs text-gray-500">
                                        Version ID:{" "}
                                        {record.templateVersionId}
                                    </p>
                                )}
                            </td>

                            <td className="max-w-[180px] break-all p-3 text-xs">
                                {record.actorId ?? "System"}
                            </td>

                            <td className="whitespace-nowrap p-3 text-xs">
                                {formatNotificationDate(
                                    record.createdAt,
                                )}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}