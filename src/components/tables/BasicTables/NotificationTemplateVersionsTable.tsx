import { Link } from "react-router-dom";

import type {
    NotificationTemplateVersion,
} from "../../../types/NotificationTemplateType";

import {
    formatNotificationDate,
} from "../../../utils/notificationUtils";

import {
    NotificationEmptyState,
} from "../../customComponents/NotificationSharedComponents";

import {
    TemplateVersionBadge,
} from "../../customComponents/NotificationTemplateSharedComponents";

interface Props {
    templateId: string;
    versions: NotificationTemplateVersion[];
    loading: boolean;
}

export default function NotificationTemplateVersionsTable({
    templateId,
    versions,
    loading,
}: Props) {
    if (loading) {
        return (
            <p className="py-10 text-center text-sm text-gray-500">
                Loading versions...
            </p>
        );
    }

    const records = versions
        .filter((version) => version.templateId === templateId)
        .sort(
            (first, second) =>
                second.versionNumber - first.versionNumber,
        );

    if (!records.length) {
        return (
            <NotificationEmptyState
                title="No template versions"
                description="Create the first draft version to configure notification content."
            />
        );
    }

    return (
        <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-800">
            <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-xs text-gray-500 dark:bg-white/[0.03]">
                    <tr>
                        {[
                            "Version",
                            "Title",
                            "Status",
                            "Created",
                            "Published",
                            "Actions",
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
                    {records.map((version) => (
                        <tr key={version.id}>
                            <td className="whitespace-nowrap p-3 font-medium">
                                Version {version.versionNumber}
                            </td>

                            <td className="min-w-[180px] p-3">
                                <p className="font-medium">
                                    {version.title}
                                </p>

                                {version.changeNotes && (
                                    <p className="mt-1 line-clamp-2 text-xs text-gray-500">
                                        {version.changeNotes}
                                    </p>
                                )}
                            </td>

                            <td className="p-3">
                                <TemplateVersionBadge
                                    status={version.status}
                                />
                            </td>

                            <td className="whitespace-nowrap p-3 text-xs">
                                {formatNotificationDate(
                                    version.createdAt,
                                )}
                            </td>

                            <td className="whitespace-nowrap p-3 text-xs">
                                {formatNotificationDate(
                                    version.publishedAt,
                                )}
                            </td>

                            <td className="whitespace-nowrap p-3">
                                <Link
                                    to={`/notification-templates/${templateId}/versions/${version.id}`}
                                    className="font-medium text-brand-500"
                                >
                                    {version.status === "DRAFT"
                                        ? "Open builder"
                                        : "View version"}
                                </Link>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}