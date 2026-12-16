import { Link } from "react-router-dom";

import type {
    NotificationTriggerVersion,
} from "../../../types/NotificationTriggerType";

import {
    TemplateVersionBadge,
} from "../../customComponents/NotificationTemplateSharedComponents";

import {
    NotificationEmptyState,
} from "../../customComponents/NotificationSharedComponents";

import {
    formatNotificationDate,
    formatNotificationEnum,
} from "../../../utils/notificationUtils";

interface Props {
    triggerId: string;
    versions: NotificationTriggerVersion[];
    loading: boolean;
}

export default function NotificationTriggerVersionsTable({
    triggerId,
    versions,
    loading,
}: Props) {
    if (loading) {
        return (
            <p className="py-10 text-center text-sm text-gray-500">
                Loading trigger versions...
            </p>
        );
    }

    if (!versions.length) {
        return (
            <NotificationEmptyState
                title="No trigger versions"
                description="Create a draft version to configure notification execution."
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
                            "Recipient strategy",
                            "Channels",
                            "Order",
                            "Delay",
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
                            <td className="p-3 font-medium">
                                V{version.versionNumber}
                            </td>

                            <td className="p-3">
                                {formatNotificationEnum(
                                    version.recipientStrategy,
                                )}
                            </td>

                            <td className="p-3">
                                {version.channels.join(", ")}
                            </td>

                            <td className="p-3">
                                {version.executionOrder}
                            </td>

                            <td className="p-3">
                                {version.delaySeconds}s
                            </td>

                            <td className="p-3">
                                <TemplateVersionBadge
                                    status={version.status}
                                />
                            </td>

                            <td className="whitespace-nowrap p-3 text-xs">
                                {formatNotificationDate(
                                    version.publishedAt,
                                )}
                            </td>

                            <td className="p-3">
                                <Link
                                    to={`/notification-triggers/${triggerId}/versions/${version.id}`}
                                    className="font-medium text-brand-500"
                                >
                                    {version.status === "DRAFT"
                                        ? "Configure"
                                        : "View"}
                                </Link>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}