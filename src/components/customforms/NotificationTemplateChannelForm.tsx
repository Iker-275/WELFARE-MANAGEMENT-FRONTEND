import { useState } from "react";

import type {
    TemplateChannel,
    NotificationTemplateChannel,
    ConfigureTemplateChannelDto,
} from "../../types/NotificationTemplateType";

import {
    TEMPLATE_CHANNELS,
} from "../../types/NotificationTemplateType";

import {
    NotificationField,
    NotificationFeedback,
    notificationInputClass,
    notificationButtonClass,
    notificationSecondaryButtonClass,
} from "../customComponents/NotificationSharedComponents";

interface Props {
    initialData?: NotificationTemplateChannel;

    availableChannels?: readonly TemplateChannel[];

    submitting: boolean;

    onSubmit: (
        channel: TemplateChannel,
        payload: ConfigureTemplateChannelDto,
    ) => Promise<boolean>;

    onCancel: () => void;
}

export default function NotificationTemplateChannelForm({
    initialData,
    availableChannels = TEMPLATE_CHANNELS,
    submitting,
    onSubmit,
    onCancel,
}: Props) {
    const [channel, setChannel] =
        useState<TemplateChannel>(
            initialData?.channel ??
            availableChannels[0] ??
            "SYSTEM",
        );

    const [title, setTitle] =
        useState(initialData?.title ?? "");

    const [subject, setSubject] =
        useState(initialData?.subject ?? "");

    const [message, setMessage] =
        useState(initialData?.message ?? "");

    const [htmlContent, setHtmlContent] =
        useState(initialData?.htmlContent ?? "");

    const [isActive, setIsActive] =
        useState(initialData?.isActive ?? true);

    const [error, setError] =
        useState<string | null>(null);

    const email = channel === "EMAIL";

    return (
        <form
            className="space-y-5"
            onSubmit={async (event) => {
                event.preventDefault();

                if (submitting) return;

                setError(null);

                if (!message.trim()) {
                    setError("Channel message is required.");
                    return;
                }

                await onSubmit(channel, {
                    title: title.trim() || null,
                    subject:
                        email
                            ? subject.trim() || null
                            : null,
                    message: message.trim(),
                    htmlContent:
                        email
                            ? htmlContent.trim() || null
                            : null,
                    isActive,
                });
            }}
        >
            <NotificationFeedback error={error} />

            <fieldset
                disabled={submitting}
                className="space-y-5"
            >
                <NotificationField
                    label="Delivery channel"
                    required
                >
                    <select
                        disabled={Boolean(initialData)}
                        className={notificationInputClass}
                        value={channel}
                        onChange={(event) =>
                            setChannel(
                                event.target.value as TemplateChannel,
                            )
                        }
                    >
                        {(initialData
                            ? [initialData.channel]
                            : availableChannels
                        ).map((item) => (
                            <option key={item} value={item}>
                                {item}
                            </option>
                        ))}
                    </select>
                </NotificationField>

                <NotificationField label="Channel title">
                    <input
                        maxLength={255}
                        className={notificationInputClass}
                        value={title}
                        onChange={(event) =>
                            setTitle(event.target.value)
                        }
                        placeholder="Optional title override"
                    />
                </NotificationField>

                {email && (
                    <NotificationField label="Email subject">
                        <input
                            maxLength={255}
                            className={notificationInputClass}
                            value={subject}
                            onChange={(event) =>
                                setSubject(event.target.value)
                            }
                        />
                    </NotificationField>
                )}

                <NotificationField
                    label="Channel message"
                    required
                >
                    <textarea
                        required
                        rows={7}
                        maxLength={100000}
                        className={notificationInputClass}
                        value={message}
                        onChange={(event) =>
                            setMessage(event.target.value)
                        }
                    />
                </NotificationField>

                {channel === "SMS" && (
                    <p className="text-xs text-gray-500">
                        {message.length} template characters.
                        Actual SMS length depends on rendered values.
                    </p>
                )}

                {email && (
                    <NotificationField label="HTML email content">
                        <textarea
                            rows={8}
                            maxLength={500000}
                            className={`${notificationInputClass} font-mono`}
                            value={htmlContent}
                            onChange={(event) =>
                                setHtmlContent(event.target.value)
                            }
                        />

                        <p className="mt-1 text-xs text-gray-500">
                            Restricted HTML only. The backend rejects
                            scripts, attributes, links, images and
                            unsupported markup.
                        </p>
                    </NotificationField>
                )}

                <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                    <input
                        type="checkbox"
                        checked={isActive}
                        onChange={(event) =>
                            setIsActive(event.target.checked)
                        }
                    />

                    Enable this delivery channel
                </label>
            </fieldset>

            <div className="flex justify-end gap-3">
                <button
                    type="button"
                    disabled={submitting}
                    className={notificationSecondaryButtonClass}
                    onClick={onCancel}
                >
                    Cancel
                </button>

                <button
                    type="submit"
                    disabled={submitting}
                    className={notificationButtonClass}
                >
                    {submitting
                        ? "Saving..."
                        : "Save channel"}
                </button>
            </div>
        </form>
    );
}