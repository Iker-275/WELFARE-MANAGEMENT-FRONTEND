import { Link } from "react-router-dom";

import type {
    NotificationTemplate,
} from "../../../types/NotificationTemplateType";

import {
    formatNotificationDate,
    formatNotificationEnum,
} from "../../../utils/notificationUtils";

import {
    NotificationEmptyState,
    NotificationPriorityBadge,
} from "../../customComponents/NotificationSharedComponents";

import {
    TemplateActiveBadge,
} from "../../customComponents/NotificationTemplateSharedComponents";

interface Props {
    templates: NotificationTemplate[];
    loading: boolean;
}

export default function NotificationTemplatesTable({
    templates,
    loading,
}: Props) {
    if (loading) {
        return (
            <p className="py-12 text-center text-sm text-gray-500">
                Loading templates...
            </p>
        );
    }

    if (!templates.length) {
        return (
            <NotificationEmptyState
                title="No notification templates"
                description="Create a template or change the current filters."
            />
        );
    }

    return (
        <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-800">
            <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-xs text-gray-500 dark:bg-white/[0.03]">
                    <tr>
                        {[
                            "Template",
                            "Type",
                            "Priority",
                            "Versions",
                            "Status",
                            "Updated",
                            "Actions",
                        ].map((heading) => (
                            <th
                                key={heading}
                                className="whitespace-nowrap p-4 font-medium"
                            >
                                {heading}
                            </th>
                        ))}
                    </tr>
                </thead>

                <tbody className="divide-y divide-gray-100 dark:divide-gray-800 dark:text-gray-300">
                    {templates.map((template) => (
                        <tr
                            key={template.id}
                            className="hover:bg-gray-50 dark:hover:bg-white/[0.02]"
                        >
                            <td className="min-w-[200px] p-4">
                                <p className="font-medium text-gray-800 dark:text-white">
                                    {template.name}
                                </p>

                                <p className="mt-1 break-all font-mono text-xs text-gray-500">
                                    {template.code}
                                </p>

                                {template.isSystem && (
                                    <span className="mt-2 inline-flex rounded bg-gray-100 px-2 py-1 text-xs dark:bg-gray-800">
                                        System template
                                    </span>
                                )}
                            </td>

                            <td className="whitespace-nowrap p-4">
                                {formatNotificationEnum(
                                    template.type,
                                )}
                            </td>

                            <td className="p-4">
                                <NotificationPriorityBadge
                                    priority={template.defaultPriority}
                                />
                            </td>

                            <td className="p-4">
                                {template._count?.versions ??
                                    template.versions?.length ??
                                    "—"}
                            </td>

                            <td className="p-4">
                                <TemplateActiveBadge
                                    isActive={template.isActive}
                                />
                            </td>

                            <td className="whitespace-nowrap p-4 text-xs text-gray-500">
                                {formatNotificationDate(
                                    template.updatedAt,
                                )}
                            </td>

                            <td className="p-4">
                                <div className="flex gap-3">
                                    <Link
                                        to={`/notification-templates/${template.id}`}
                                        className="font-medium text-brand-500"
                                    >
                                        View
                                    </Link>

                                    <Link
                                        to={`/notification-templates/${template.id}/edit`}
                                        className="font-medium text-gray-500"
                                    >
                                        Edit
                                    </Link>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}