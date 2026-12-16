import type {
    NotificationTemplateVersion,
} from "../../types/NotificationTemplateType";

import {
    getUndefinedTemplateVariables,
    getActiveTemplateChannels,
} from "../../utils/notificationTemplateUtils";

export default function NotificationTemplateReadiness({
    version,
}: {
    version: NotificationTemplateVersion;
}) {
    const missingVariables =
        getUndefinedTemplateVariables(version);

    const activeChannels =
        getActiveTemplateChannels(version);

    const checks = [
        {
            label: "Default title configured",
            passed: Boolean(version.title?.trim()),
        },
        {
            label: "Default message configured",
            passed: Boolean(version.message?.trim()),
        },
        {
            label: "At least one active delivery channel",
            passed: activeChannels.length > 0,
        },
        {
            label: "All detected placeholders configured",
            passed: missingVariables.length === 0,
        },
        {
            label: "Active channels contain message content",
            passed:
                activeChannels.length > 0 &&
                activeChannels.every(
                    (channel) =>
                        Boolean(channel.message?.trim()),
                ),
        },
    ];

    const passed = checks.filter(
        (check) => check.passed,
    ).length;

    return (
        <div className="space-y-4 rounded-xl border border-gray-200 p-5 dark:border-gray-800">
            <div className="flex items-center justify-between">
                <h3 className="font-semibold text-gray-800 dark:text-white">
                    Publication checklist
                </h3>

                <span className="text-xs text-gray-500">
                    {passed} / {checks.length}
                </span>
            </div>

            <div className="h-2 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                <div
                    className="h-full rounded-full bg-brand-500 transition-all"
                    style={{
                        width: `${(passed / checks.length) * 100}%`,
                    }}
                />
            </div>

            <div className="space-y-3">
                {checks.map((check) => (
                    <div
                        key={check.label}
                        className="flex items-center gap-3 text-sm"
                    >
                        <span
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs ${
                                check.passed
                                    ? "bg-green-100 text-green-700 dark:bg-green-500/10 dark:text-green-400"
                                    : "bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400"
                            }`}
                        >
                            {check.passed ? "✓" : "!"}
                        </span>

                        <span className="text-gray-600 dark:text-gray-300">
                            {check.label}
                        </span>
                    </div>
                ))}
            </div>

            {missingVariables.length > 0 && (
                <p className="break-words text-xs text-amber-600 dark:text-amber-400">
                    Missing variables: {missingVariables.join(", ")}
                </p>
            )}

            <p className="text-xs text-gray-500">
                Final publication validation is performed by the backend.
            </p>
        </div>
    );
}