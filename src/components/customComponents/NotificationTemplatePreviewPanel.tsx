import { useState } from "react";

import type {
    NotificationTemplateVersion,
    TemplateChannel,
    TemplatePreviewContext,
} from "../../types/NotificationTemplateType";

import {
    useNotificationTemplateBuilder,
} from "../../hooks/useNotificationTemplateBuilder";

import {
    NotificationFeedback,
    NotificationField,
    notificationInputClass,
    notificationButtonClass,
} from "./NotificationSharedComponents";

interface Props {
    version: NotificationTemplateVersion;
}

type ContextSource =
    | "manual"
    | "event"
    | "recipient"
    | "system";

const sources: {
    key: ContextSource;
    label: string;
}[] = [
    { key: "manual", label: "Manual values" },
    { key: "event", label: "Event payload" },
    { key: "recipient", label: "Recipient data" },
    { key: "system", label: "System values" },
];

function parseContext(
    value: string,
): Record<string, unknown> {
    const parsed: unknown = JSON.parse(value || "{}");

    if (
        !parsed ||
        typeof parsed !== "object" ||
        Array.isArray(parsed)
    ) {
        throw new Error(
            "Preview context must be a JSON object.",
        );
    }

    return parsed as Record<string, unknown>;
}

export default function NotificationTemplatePreviewPanel({
    version,
}: Props) {
    const {
        preview,
        previewLoading,
        previewError,
        submitting,
        previewTemplate,
        clearPreview,
    } = useNotificationTemplateBuilder();

    const activeChannels = version.channels
        .filter((item) => item.isActive)
        .map((item) => item.channel);

    const [channels, setChannels] =
        useState<TemplateChannel[]>(activeChannels);

    const [contextValues, setContextValues] =
        useState<Record<ContextSource, string>>(() => {
            const manual: Record<string, unknown> = {};

            for (const variable of version.variables) {
                if (
                    variable.source === "MANUAL" &&
                    !variable.isSensitive
                ) {
                    manual[variable.key] =
                        variable.exampleValue ??
                        variable.defaultValue ??
                        "";
                }
            }

            return {
                manual: JSON.stringify(manual, null, 2),
                event: "{}",
                recipient: "{}",
                system: "{}",
            };
        });

    const [error, setError] =
        useState<string | null>(null);

    function toggleChannel(channel: TemplateChannel) {
        clearPreview();

        setChannels((previous) =>
            previous.includes(channel)
                ? previous.filter(
                    (item) => item !== channel,
                )
                : [...previous, channel],
        );
    }

    return (
        <div className="space-y-6">
            <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 text-sm text-blue-700 dark:border-blue-500/20 dark:bg-blue-500/5 dark:text-blue-400">
                Preview uses the saved template configuration.
                No notification will be created or delivered.
                Use fictional sample values, not real credentials
                or confidential recipient information.
            </div>

            <NotificationFeedback
                error={error || previewError}
            />

            <form
                className="space-y-5"
                onSubmit={async (event) => {
                    event.preventDefault();

                    if (previewLoading || submitting) return;

                    setError(null);
                    clearPreview();

                    try {
                        if (!channels.length) {
                            throw new Error(
                                "Select at least one active channel.",
                            );
                        }

                        const context: TemplatePreviewContext = {
                            manual: parseContext(
                                contextValues.manual,
                            ),
                            event: parseContext(
                                contextValues.event,
                            ),
                            recipient: parseContext(
                                contextValues.recipient,
                            ),
                            system: parseContext(
                                contextValues.system,
                            ),
                        };

                        await previewTemplate({
                            channels,
                            context,
                        });
                    } catch (exception) {
                        setError(
                            exception instanceof Error
                                ? exception.message
                                : "Invalid preview context.",
                        );
                    }
                }}
            >
                <fieldset
                    disabled={previewLoading || submitting}
                    className="space-y-5"
                >
                    <NotificationField
                        label="Preview channels"
                        required
                    >
                        <div className="flex flex-wrap gap-4">
                            {activeChannels.map((channel) => (
                                <label
                                    key={channel}
                                    className="flex items-center gap-2 text-sm dark:text-gray-300"
                                >
                                    <input
                                        type="checkbox"
                                        checked={channels.includes(channel)}
                                        onChange={() =>
                                            toggleChannel(channel)
                                        }
                                    />

                                    {channel}
                                </label>
                            ))}

                            {!activeChannels.length && (
                                <p className="text-sm text-gray-500">
                                    Configure an active delivery channel first.
                                </p>
                            )}
                        </div>
                    </NotificationField>

                    <div className="grid gap-4 lg:grid-cols-2">
                        {sources.map(({ key, label }) => (
                            <NotificationField
                                key={key}
                                label={`${label} (JSON)`}
                            >
                                <textarea
                                    rows={7}
                                    spellCheck={false}
                                    autoComplete="off"
                                    className={`${notificationInputClass} font-mono text-xs`}
                                    value={contextValues[key]}
                                    onChange={(event) => {
                                        clearPreview();

                                        setContextValues(
                                            (previous) => ({
                                                ...previous,
                                                [key]: event.target.value,
                                            }),
                                        );
                                    }}
                                />
                            </NotificationField>
                        ))}
                    </div>
                </fieldset>

                <button
                    type="submit"
                    disabled={
                        previewLoading ||
                        submitting ||
                        !channels.length
                    }
                    className={notificationButtonClass}
                >
                    {previewLoading
                        ? "Rendering preview..."
                        : "Generate preview"}
                </button>
            </form>

            {preview &&
                preview.templateVersionId === version.id && (
                <div className="space-y-5 border-t border-gray-200 pt-5 dark:border-gray-800">
                    <div>
                        <h3 className="font-semibold text-gray-800 dark:text-white">
                            Rendered preview
                        </h3>

                        <p className="mt-1 text-xs text-gray-500">
                            Version {preview.versionNumber}
                        </p>
                    </div>

                    <div className="rounded-xl border border-gray-200 p-5 dark:border-gray-800">
                        <h4 className="font-medium text-gray-800 dark:text-white">
                            {preview.title}
                        </h4>

                        <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6 dark:text-gray-300">
                            {preview.message}
                        </p>
                    </div>

                    {preview.channels.map((channel) => (
                        <div
                            key={channel.channel}
                            className="space-y-4 rounded-xl border border-gray-200 p-5 dark:border-gray-800"
                        >
                            <h4 className="font-semibold text-gray-800 dark:text-white">
                                {channel.channel}
                            </h4>

                            {channel.title && (
                                <p className="font-medium dark:text-gray-300">
                                    {channel.title}
                                </p>
                            )}

                            {channel.subject && (
                                <p className="text-sm dark:text-gray-300">
                                    Subject: {channel.subject}
                                </p>
                            )}

                            <p className="whitespace-pre-wrap break-words text-sm leading-6 dark:text-gray-300">
                                {channel.message}
                            </p>

                            {channel.htmlContent && (
                                <details>
                                    <summary className="cursor-pointer text-sm text-brand-500">
                                        View rendered HTML source
                                    </summary>

                                    <pre className="mt-3 max-h-80 overflow-auto whitespace-pre-wrap break-all rounded-lg bg-gray-50 p-4 text-xs dark:bg-gray-800 dark:text-gray-300">
                                        {channel.htmlContent}
                                    </pre>
                                </details>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}