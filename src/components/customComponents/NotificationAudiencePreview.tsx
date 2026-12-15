import type {
    NotificationAudiencePreview as AudiencePreview,
} from "../../types/NotificationType";

import {
    formatNotificationDate,
    getNotificationUserName,
} from "../../utils/notificationUtils";

import {
    NotificationFeedback,
    NotificationPaginationControls,
    NotificationEmptyState,
} from "./NotificationSharedComponents";

interface Props {
    preview: AudiencePreview | null;
    loading: boolean;
    error: string | null;
    onPageChange: (page: number) => void;
    onLimitChange: (limit: number) => void;
}

export default function NotificationAudiencePreview({
    preview,
    loading,
    error,
    onPageChange,
    onLimitChange,
}: Props) {
    return (
        <div className="space-y-4">
            <NotificationFeedback error={error} />

            {loading ? (
                <p className="py-8 text-center text-sm text-gray-500">
                    Evaluating eligible recipients...
                </p>
            ) : preview ? (
                <>
                    <div className="rounded-xl border border-brand-200 bg-brand-50 p-5 dark:border-brand-500/30 dark:bg-brand-500/10">
                        <p className="text-sm text-gray-600 dark:text-gray-300">
                            Eligible recipients
                        </p>

                        <h3 className="mt-1 text-3xl font-semibold text-brand-600 dark:text-brand-400">
                            {preview.pagination.total.toLocaleString()}
                        </h3>

                        <p className="mt-2 text-xs text-gray-500">
                            Evaluated at{" "}
                            {formatNotificationDate(preview.evaluatedAt)}
                        </p>
                    </div>

                    {preview.recipients.length === 0 ? (
                        <NotificationEmptyState
                            title="No eligible recipients"
                            description="Change your recipient targeting conditions and preview again."
                        />
                    ) : (
                        <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-800">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-gray-50 text-gray-500 dark:bg-white/[0.03]">
                                    <tr>
                                        <th className="p-3">Recipient</th>
                                        <th className="p-3">Email</th>
                                        <th className="p-3">Phone</th>
                                        <th className="p-3">User type</th>
                                        <th className="p-3">Account status</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-gray-100 dark:divide-gray-800 dark:text-gray-300">
                                    {preview.recipients.map((recipient) => (
                                        <tr key={recipient.id}>
                                            <td className="p-3 font-medium">
                                                {getNotificationUserName(recipient)}
                                            </td>
                                            <td className="p-3">
                                                {recipient.email || "—"}
                                            </td>
                                            <td className="p-3">
                                                {recipient.phoneNumber || "—"}
                                            </td>
                                            <td className="p-3">
                                                {recipient.userType}
                                            </td>
                                            <td className="p-3">
                                                {recipient.accountStatus}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>

                            <NotificationPaginationControls
                                pagination={preview.pagination}
                                loading={loading}
                                onPageChange={onPageChange}
                                onLimitChange={onLimitChange}
                            />
                        </div>
                    )}

                    <p className="text-xs text-gray-500">
                        Audience eligibility may change between preview
                        and actual notification processing.
                    </p>
                </>
            ) : (
                <NotificationEmptyState
                    title="Preview your audience"
                    description="Evaluate your targeting conditions to see the eligible recipients."
                />
            )}
        </div>
    );
}