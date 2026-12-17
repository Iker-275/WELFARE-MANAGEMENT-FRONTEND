
import type {
    NotificationTriggerHistory,
} from "../../../types/NotificationTriggerType";

import {
    formatNotificationDate,
    formatNotificationEnum,
} from "../../../utils/notificationUtils";

import {
    getDisplayValue,
} from "../../../utils/displayValueUtils";

import {
    NotificationEmptyState,
} from "../../customComponents/NotificationSharedComponents";

interface Props {
    history: NotificationTriggerHistory[];
    loading: boolean;
}

export default function NotificationTriggerHistoryTable({
    history,
    loading,
}: Props) {
    if (loading) {
        return (
            <p className="py-10 text-center text-sm text-gray-500">
                Loading trigger history...
            </p>
        );
    }

    if (!history.length) {
        return (
            <NotificationEmptyState
                title="No trigger history records"
            />
        );
    }

    return (
        <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">

                <thead className="bg-gray-50 text-xs text-gray-500 dark:bg-gray-800">
                    <tr>
                        <th className="p-3">
                            Action
                        </th>

                        <th className="p-3">
                            Description
                        </th>

                        <th className="p-3">
                            Actor
                        </th>

                        <th className="p-3">
                            Date
                        </th>
                    </tr>
                </thead>

                <tbody className="divide-y divide-gray-100 dark:divide-gray-800 dark:text-gray-300">

                    {history.map((item) => (
                        <tr key={item.id}>

                            <td className="p-3 font-medium">
                                {formatNotificationEnum(
                                    item.action,
                                )}
                            </td>

                            <td className="p-3">
                                {getDisplayValue(
                                    item.description,
                                )}
                            </td>

                            <td className="p-3 text-xs">
                                {item.actorId
                                    ? "User"
                                    : "System"}
                            </td>

                            <td className="whitespace-nowrap p-3 text-xs">
                                {formatNotificationDate(
                                    item.createdAt,
                                )}
                            </td>

                        </tr>
                    ))}

                </tbody>
            </table>
        </div>
    );
}