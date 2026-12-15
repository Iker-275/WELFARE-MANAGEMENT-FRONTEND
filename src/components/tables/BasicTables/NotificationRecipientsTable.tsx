import type {
    NotificationRecipient,
} from "../../../types/NotificationType";

import {
    getNotificationUserName,
    formatNotificationDate,
} from "../../../utils/notificationUtils";

import {
    NotificationReadBadge,
    NotificationEmptyState,
} from "../../customComponents/NotificationSharedComponents";

interface Props {
    recipients: NotificationRecipient[];
    loading: boolean;
}

export default function NotificationRecipientsTable({
    recipients,
    loading,
}: Props) {
    if (loading) {
        return (
            <p className="py-10 text-center text-sm text-gray-500">
                Loading recipients...
            </p>
        );
    }

    if (!recipients.length) {
        return (
            <NotificationEmptyState
                title="No recipients found"
                description="Recipient records appear after audience resolution."
            />
        );
    }

    return (
        <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-800">
            <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-xs text-gray-500 dark:bg-white/[0.03]">
                    <tr>
                        {[
                            "Recipient",
                            "Email",
                            "Phone",
                            "Read status",
                            "Delivered at",
                            "Read at",
                            "Created",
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
                    {recipients.map((recipient) => (
                        <tr key={recipient.id}>
                            <td className="whitespace-nowrap p-3 font-medium">
                                {getNotificationUserName(recipient.user)}
                            </td>

                            <td className="p-3">
                                {recipient.user?.email || "—"}
                            </td>

                            <td className="whitespace-nowrap p-3">
                                {recipient.user?.phoneNumber || "—"}
                            </td>

                            <td className="p-3">
                                <NotificationReadBadge
                                    isRead={recipient.isRead}
                                />
                            </td>

                            <td className="whitespace-nowrap p-3 text-xs">
                                {formatNotificationDate(recipient.deliveredAt)}
                            </td>

                            <td className="whitespace-nowrap p-3 text-xs">
                                {formatNotificationDate(recipient.readAt)}
                            </td>

                            <td className="whitespace-nowrap p-3 text-xs">
                                {formatNotificationDate(recipient.createdAt)}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}