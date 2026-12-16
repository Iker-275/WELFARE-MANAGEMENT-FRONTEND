import { useState } from "react";

import NotificationTemplateChannelForm from
    "../customforms/NotificationTemplateChannelForm";

import {
    TEMPLATE_CHANNELS,
} from "../../types/NotificationTemplateType";

import type {
    NotificationTemplateVersion,
    NotificationTemplateChannel,
    TemplateChannel,
} from "../../types/NotificationTemplateType";

import {
    useNotificationTemplateBuilder,
} from "../../hooks/useNotificationTemplateBuilder";

import {
    NotificationConfirmation,
    NotificationEmptyState,
    notificationButtonClass,
    notificationSecondaryButtonClass,
} from "./NotificationSharedComponents";

import {
    TemplateActiveBadge,
} from "./NotificationTemplateSharedComponents";

interface Props {
    version: NotificationTemplateVersion;
}

export default function NotificationTemplateChannelsPanel({
    version,
}: Props) {
    const {
        canEdit,
        submitting,
        configureChannel,
        removeChannel,
        clearMessage,
    } = useNotificationTemplateBuilder();

    const [form, setForm] = useState<
        "create" | NotificationTemplateChannel | null
    >(null);

    const [removing, setRemoving] =
        useState<TemplateChannel | null>(null);

    const availableChannels = TEMPLATE_CHANNELS.filter(
        (channel) =>
            !version.channels.some(
                (item) => item.channel === channel,
            ),
    );

    return (
        <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h3 className="font-semibold text-gray-800 dark:text-white">
                        Delivery channels
                    </h3>

                    <p className="mt-1 text-sm text-gray-500">
                        Configure the content for each delivery channel.
                    </p>
                </div>

                {canEdit && availableChannels.length > 0 && (
                    <button
                        type="button"
                        disabled={submitting}
                        className={notificationButtonClass}
                        onClick={() => {
                            clearMessage();
                            setForm("create");
                        }}
                    >
                        + Add channel
                    </button>
                )}
            </div>

            {canEdit && form && (
                <div className="rounded-xl border border-gray-200 p-5 dark:border-gray-800">
                    <NotificationTemplateChannelForm
                        key={
                            form === "create"
                                ? "new-channel"
                                : form.id
                        }
                        initialData={
                            form === "create"
                                ? undefined
                                : form
                        }
                        availableChannels={availableChannels}
                        submitting={submitting}
                        onSubmit={async (channel, payload) => {
                            const success =
                                await configureChannel(
                                    channel,
                                    payload,
                                );

                            if (success) {
                                setForm(null);
                            }

                            return success;
                        }}
                        onCancel={() => setForm(null)}
                    />
                </div>
            )}

            {!version.channels.length ? (
                <NotificationEmptyState
                    title="No delivery channels"
                    description="Configure at least one active delivery channel before publishing."
                />
            ) : (
                <div className="grid gap-4 lg:grid-cols-2">
                    {version.channels.map((channel) => (
                        <div
                            key={channel.id}
                            className="space-y-4 rounded-xl border border-gray-200 p-5 dark:border-gray-800"
                        >
                            <div className="flex items-center justify-between">
                                <h4 className="font-semibold text-gray-800 dark:text-white">
                                    {channel.channel}
                                </h4>

                                <TemplateActiveBadge
                                    isActive={channel.isActive}
                                />
                            </div>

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

                            <p className="whitespace-pre-wrap break-words text-sm leading-6 text-gray-600 dark:text-gray-300">
                                {channel.message}
                            </p>

                            {channel.htmlContent && (
                                <details>
                                    <summary className="cursor-pointer text-xs text-brand-500">
                                        HTML content configured
                                    </summary>

                                    <pre className="mt-2 max-h-64 overflow-auto whitespace-pre-wrap break-all rounded-lg bg-gray-50 p-3 text-xs dark:bg-gray-800 dark:text-gray-300">
                                        {channel.htmlContent}
                                    </pre>
                                </details>
                            )}

                            {canEdit && (
                                <div className="flex gap-3 border-t border-gray-100 pt-4 dark:border-gray-800">
                                    <button
                                        type="button"
                                        disabled={submitting}
                                        className={notificationSecondaryButtonClass}
                                        onClick={() => {
                                            clearMessage();
                                            setForm(channel);
                                        }}
                                    >
                                        Edit
                                    </button>

                                    <button
                                        type="button"
                                        disabled={submitting}
                                        className="text-sm font-medium text-red-500"
                                        onClick={() => {
                                            clearMessage();
                                            setRemoving(channel.channel);
                                        }}
                                    >
                                        Remove
                                    </button>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}

            {canEdit && removing && (
                <NotificationConfirmation
                    title="Remove delivery channel"
                    description={`Remove the ${removing} channel configuration from this draft version?`}
                    confirmLabel="Remove channel"
                    onConfirm={async () => {
                        const success =
                            await removeChannel(removing);

                        if (success) {
                            setRemoving(null);
                            setForm(null);
                        }

                        return success;
                    }}
                    onClose={() => setRemoving(null)}
                />
            )}
        </div>
    );
}