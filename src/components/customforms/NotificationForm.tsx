import { useRef, useState } from "react";

import type {
    CreateNotificationDto,
    NotificationAudience,
    NotificationChannel,
    NotificationPriority,
    NotificationType,
} from "../../types/NotificationType";

import {
    NOTIFICATION_CHANNELS,
    NOTIFICATION_CHANNEL_LABELS,
    NOTIFICATION_PRIORITIES,
    MANUAL_NOTIFICATION_TYPES,
} from "../../constants/NotificationConstants";

import { useNotification } from "../../hooks/useNotification";

import {
    normalizeNotificationAudience,
    validateNotificationAudience,
} from "../../utils/notificationAudienceUtils";

import {
    formatNotificationEnum,
} from "../../utils/notificationUtils";

import NotificationAudienceBuilder from "./NotificationAudienceBuilder";

import NotificationAudiencePreview from
    "../customComponents/NotificationAudiencePreview";

import {
    NotificationField,
    NotificationFeedback,
    NotificationConfirmation,
    notificationInputClass,
    notificationButtonClass,
    notificationSecondaryButtonClass,
} from "../customComponents/NotificationSharedComponents";

interface Props {
    onSuccess: () => void;
    onCancel: () => void;
}

export default function NotificationForm({
    onSuccess,
    onCancel,
}: Props) {
    const {
        createNotification,
        createDraft,
        previewAudience,
        clearAudiencePreview,
        audiencePreview,
        previewLoading,
        previewError,
        submitting,
        message: successMessage,
        error,
    } = useNotification();

    const [title, setTitle] = useState("");
    const [message, setMessage] = useState("");

    const [type, setType] = useState<
        Exclude<NotificationType, "OTP">
    >("ANNOUNCEMENT");

    const [priority, setPriority] =
        useState<NotificationPriority>("NORMAL");

    const [channels, setChannels] =
        useState<NotificationChannel[]>(["SYSTEM"]);

    const [scheduledAt, setScheduledAt] = useState("");

    const [audience, setAudience] =
        useState<NotificationAudience>({
            mode: "FILTERED",
            groupOperator: "OR",
            groups: [{
                operator: "AND",
                criteria: [{
                    type: "USER_IDS",
                    values: [],
                }],
            }],
        });

    const [validationError, setValidationError] =
        useState<string | null>(null);

    const [confirmation, setConfirmation] =
        useState<"draft" | "send" | null>(null);

    const submissionRef = useRef<{
        fingerprint: string;
        key: string;
    } | null>(null);

    const busy = submitting || confirmation !== null;

    function updateAudience(value: NotificationAudience) {
        setAudience(value);
        clearAudiencePreview();
        setValidationError(null);
    }

    function toggleChannel(channel: NotificationChannel) {
        setChannels((current) =>
            current.includes(channel)
                ? current.filter((item) => item !== channel)
                : [...current, channel],
        );
    }

    async function loadPreview(
        page = 1,
        limit = 20,
    ) {
        setValidationError(null);

        const normalized = normalizeNotificationAudience(audience);

        const invalid = validateNotificationAudience(normalized);

        if (invalid) {
            setValidationError(invalid);
            return;
        }

        await previewAudience({
            audience: normalized,
            page,
            limit,
        });
    }

    function buildPayload(): CreateNotificationDto | null {
        setValidationError(null);

        if (!title.trim() || !message.trim()) {
            setValidationError("Title and message are required.");
            return null;
        }

        if (!channels.length) {
            setValidationError("Select at least one delivery channel.");
            return null;
        }

        const normalized = normalizeNotificationAudience(audience);

        const invalid = validateNotificationAudience(normalized);

        if (invalid) {
            setValidationError(invalid);
            return null;
        }

        let schedule: string | null = null;

        if (scheduledAt) {
            const date = new Date(scheduledAt);

            if (
                !Number.isFinite(date.getTime()) ||
                date.getTime() <= Date.now()
            ) {
                setValidationError(
                    "Scheduled delivery must be in the future.",
                );
                return null;
            }

            schedule = date.toISOString();
        }

        return {
            contentMode: "CUSTOM",
            title: title.trim(),
            message: message.trim(),
            type,
            priority,
            channels,
            audience: normalized,
            scheduledAt: schedule,
        };
    }

    function prepareSubmission(mode: "draft" | "send") {
        if (!buildPayload()) return;

        if (
            mode === "send" &&
            (
                !audiencePreview ||
                audiencePreview.pagination.total === 0 ||
                previewLoading
            )
        ) {
            setValidationError(
                "Preview an audience with eligible recipients before sending.",
            );
            return;
        }

        setConfirmation(mode);
    }

    async function submit(): Promise<boolean> {
        const payload = buildPayload();

        if (!payload || !confirmation) return false;

        const fingerprint = JSON.stringify({
            mode: confirmation,
            payload,
        });

        if (submissionRef.current?.fingerprint !== fingerprint) {
            submissionRef.current = {
                fingerprint,
                key: crypto.randomUUID(),
            };
        }

        const request = {
            ...payload,
            idempotencyKey: submissionRef.current.key,
        };

        const success =
            confirmation === "draft"
                ? await createDraft(request)
                : await createNotification(request);

        if (success) {
            submissionRef.current = null;
            setConfirmation(null);
            clearAudiencePreview();
            onSuccess();
        }

        return success;
    }

    return (
        <div className="space-y-6">
            <NotificationFeedback
                message={successMessage}
                error={validationError || error}
            />

            <fieldset disabled={busy} className="space-y-5">
                <NotificationField label="Notification title" required>
                    <input
                        className={notificationInputClass}
                        value={title}
                        onChange={(event) => setTitle(event.target.value)}
                        placeholder="Enter notification title"
                    />
                </NotificationField>

                <NotificationField label="Message" required>
                    <textarea
                        rows={7}
                        className={notificationInputClass}
                        value={message}
                        onChange={(event) => setMessage(event.target.value)}
                        placeholder="Write your notification message"
                    />

                    <p className="mt-1 text-xs text-gray-500">
                        {message.length} characters
                    </p>
                </NotificationField>

                <div className="grid gap-4 md:grid-cols-2">
                    <NotificationField label="Notification type" required>
                        <select
                            className={notificationInputClass}
                            value={type}
                            onChange={(event) =>
                                setType(
                                    event.target.value as Exclude<
                                        NotificationType,
                                        "OTP"
                                    >,
                                )
                            }
                        >
                            {MANUAL_NOTIFICATION_TYPES.map((item) => (
                                <option key={item} value={item}>
                                    {formatNotificationEnum(item)}
                                </option>
                            ))}
                        </select>
                    </NotificationField>

                    <NotificationField label="Priority" required>
                        <select
                            className={notificationInputClass}
                            value={priority}
                            onChange={(event) =>
                                setPriority(
                                    event.target.value as NotificationPriority,
                                )
                            }
                        >
                            {NOTIFICATION_PRIORITIES.map((item) => (
                                <option key={item} value={item}>
                                    {formatNotificationEnum(item)}
                                </option>
                            ))}
                        </select>
                    </NotificationField>
                </div>

                <NotificationField label="Delivery channels" required>
                    <div className="grid gap-3 sm:grid-cols-3">
                        {NOTIFICATION_CHANNELS.map((channel) => (
                            <label
                                key={channel}
                                className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 text-sm dark:text-gray-300 ${
                                    channels.includes(channel)
                                        ? "border-brand-500 bg-brand-50 dark:bg-brand-500/10"
                                        : "border-gray-200 dark:border-gray-700"
                                }`}
                            >
                                <input
                                    type="checkbox"
                                    checked={channels.includes(channel)}
                                    onChange={() => toggleChannel(channel)}
                                />
                                {NOTIFICATION_CHANNEL_LABELS[channel]}
                            </label>
                        ))}
                    </div>
                </NotificationField>

                <NotificationField label="Scheduled delivery">
                    <input
                        type="datetime-local"
                        className={notificationInputClass}
                        value={scheduledAt}
                        onChange={(event) =>
                            setScheduledAt(event.target.value)
                        }
                    />

                    <p className="mt-1 text-xs text-gray-500">
                        Leave empty to queue immediately.
                        The selected time uses your local timezone.
                    </p>
                </NotificationField>

                <div className="border-t border-gray-200 pt-6 dark:border-gray-800">
                    <h3 className="mb-4 font-semibold text-gray-800 dark:text-white">
                        Configure recipients
                    </h3>

                    <NotificationAudienceBuilder
                        value={audience}
                        onChange={updateAudience}
                        disabled={busy}
                    />
                </div>

                <button
                    type="button"
                    className={notificationSecondaryButtonClass}
                    disabled={previewLoading}
                    onClick={() => void loadPreview()}
                >
                    {previewLoading
                        ? "Evaluating audience..."
                        : "Preview recipients"}
                </button>
            </fieldset>

            <NotificationAudiencePreview
                preview={audiencePreview}
                loading={previewLoading}
                error={previewError}
                onPageChange={(page) =>
                    void loadPreview(
                        page,
                        audiencePreview?.pagination.limit ?? 20,
                    )
                }
                onLimitChange={(limit) =>
                    void loadPreview(1, limit)
                }
            />

            <div className="flex flex-wrap justify-end gap-3 border-t border-gray-200 pt-5 dark:border-gray-800">
                <button
                    type="button"
                    disabled={busy}
                    className={notificationSecondaryButtonClass}
                    onClick={onCancel}
                >
                    Cancel
                </button>

                <button
                    type="button"
                    disabled={busy || previewLoading}
                    className={notificationSecondaryButtonClass}
                    onClick={() => prepareSubmission("draft")}
                >
                    Save draft
                </button>

                <button
                    type="button"
                    disabled={busy || previewLoading}
                    className={notificationButtonClass}
                    onClick={() => prepareSubmission("send")}
                >
                    {scheduledAt
                        ? "Schedule notification"
                        : "Send notification"}
                </button>
            </div>

            {confirmation && (
                <NotificationConfirmation
                    title={
                        confirmation === "draft"
                            ? "Save notification draft"
                            : "Confirm notification delivery"
                    }
                    description={
                        confirmation === "draft"
                            ? "Save this notification without starting delivery?"
                            : `Confirm delivery to the configured audience. The preview contains ${audiencePreview?.pagination.total ?? 0} eligible recipients.`
                    }
                    confirmLabel={
                        confirmation === "draft"
                            ? "Save draft"
                            : scheduledAt
                                ? "Schedule"
                                : "Send notification"
                    }
                    onConfirm={submit}
                    onClose={() => setConfirmation(null)}
                />
            )}
        </div>
    );
}