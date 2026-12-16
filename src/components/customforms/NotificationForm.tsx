import { useRef, useState } from "react";

import type {
    CreateNotificationDto,
    NotificationAudience,
    NotificationChannel,
    NotificationContentMode,
    NotificationPriority,
    NotificationType,
} from "../../types/NotificationType";

import type {
    NotificationTemplateContent,
} from "../../types/NotificationTemplateSelectionType";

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

import NotificationTemplateContentForm from
    "./NotificationTemplateContentForm";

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

type SubmissionMode = "draft" | "send";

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

    // ==================================================
    // CONTENT MODE
    // ==================================================

    const [contentMode, setContentMode] =
        useState<NotificationContentMode>("CUSTOM");

    const [templateContent, setTemplateContent] =
        useState<NotificationTemplateContent | null>(null);

    // ==================================================
    // CUSTOM NOTIFICATION CONTENT
    // ==================================================

    const [title, setTitle] = useState("");

    const [message, setMessage] = useState("");

    const [type, setType] = useState<
        Exclude<NotificationType, "OTP">
    >("ANNOUNCEMENT");

    const [priority, setPriority] =
        useState<NotificationPriority>("NORMAL");

    const [channels, setChannels] =
        useState<NotificationChannel[]>(["SYSTEM"]);

    // ==================================================
    // TEMPLATE PRIORITY
    // ==================================================

    const [templatePriority, setTemplatePriority] =
        useState<NotificationPriority | "">("");

    // ==================================================
    // SCHEDULING
    // ==================================================

    const [scheduledAt, setScheduledAt] =
        useState("");

    // ==================================================
    // AUDIENCE
    // ==================================================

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

    // ==================================================
    // VALIDATION AND SUBMISSION
    // ==================================================

    const [validationError, setValidationError] =
        useState<string | null>(null);

    const [confirmation, setConfirmation] =
        useState<SubmissionMode | null>(null);

    const submissionRef = useRef<{
        fingerprint: string;
        key: string;
    } | null>(null);

    const submissionLock = useRef(false);

    const busy =
        submitting || confirmation !== null;

    // ==================================================
    // CONTENT MODE MANAGEMENT
    // ==================================================

    function updateContentMode(
        value: NotificationContentMode,
    ) {
        if (busy || value === contentMode) {
            return;
        }

        setContentMode(value);
        setValidationError(null);

        setTemplateContent(null);
        setTemplatePriority("");

        clearAudiencePreview();
    }

    // ==================================================
    // AUDIENCE MANAGEMENT
    // ==================================================

    function updateAudience(
        value: NotificationAudience,
    ) {
        setAudience(value);

        clearAudiencePreview();

        setValidationError(null);
    }

    // ==================================================
    // CUSTOM CHANNEL MANAGEMENT
    // ==================================================

    function toggleChannel(
        channel: NotificationChannel,
    ) {
        setChannels((current) =>
            current.includes(channel)
                ? current.filter(
                    (item) => item !== channel,
                )
                : [...current, channel],
        );

        setValidationError(null);
    }

    // ==================================================
    // AUDIENCE PREVIEW
    // ==================================================

    async function loadPreview(
        page = 1,
        limit = 20,
    ) {
        if (busy) return;

        setValidationError(null);

        const normalized =
            normalizeNotificationAudience(audience);

        const invalid =
            validateNotificationAudience(normalized);

        if (invalid) {
            clearAudiencePreview();

            setValidationError(invalid);

            return;
        }

        await previewAudience({
            audience: normalized,
            page,
            limit,
        });
    }

    // ==================================================
    // BUILD NOTIFICATION PAYLOAD
    // ==================================================

    function buildPayload():
        CreateNotificationDto | null {
        setValidationError(null);

        // ----------------------------------------------
        // VALIDATE CONTENT
        // ----------------------------------------------

        if (contentMode === "CUSTOM") {
            if (!title.trim() || !message.trim()) {
                setValidationError(
                    "Title and message are required.",
                );

                return null;
            }

            if (!channels.length) {
                setValidationError(
                    "Select at least one delivery channel.",
                );

                return null;
            }
        }

        if (contentMode === "TEMPLATE") {
            if (!templateContent) {
                setValidationError(
                    "Select a published notification template and complete its required configuration.",
                );

                return null;
            }

            if (!templateContent.channels.length) {
                setValidationError(
                    "Select at least one template delivery channel.",
                );

                return null;
            }
        }

        // ----------------------------------------------
        // VALIDATE AUDIENCE
        // ----------------------------------------------

        const normalized =
            normalizeNotificationAudience(audience);

        const invalid =
            validateNotificationAudience(normalized);

        if (invalid) {
            setValidationError(invalid);

            return null;
        }

        // ----------------------------------------------
        // VALIDATE SCHEDULE
        // ----------------------------------------------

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

        // ----------------------------------------------
        // TEMPLATE NOTIFICATION
        // ----------------------------------------------

        if (contentMode === "TEMPLATE") {
            if (!templateContent) {
                return null;
            }

            return {
                contentMode: "TEMPLATE",

                template: templateContent.template,

                templateVariables: {
                    ...templateContent.templateVariables,
                },

                channels: [
                    ...templateContent.channels,
                ],

                ...(templatePriority
                    ? {
                        priority: templatePriority,
                    }
                    : {}),

                audience: normalized,

                scheduledAt: schedule,
            };
        }

        // ----------------------------------------------
        // CUSTOM NOTIFICATION
        // ----------------------------------------------

        return {
            contentMode: "CUSTOM",

            title: title.trim(),

            message: message.trim(),

            type,

            priority,

            channels: [...channels],

            audience: normalized,

            scheduledAt: schedule,
        };
    }

    // ==================================================
    // PREPARE SUBMISSION
    // ==================================================

    function prepareSubmission(
        mode: SubmissionMode,
    ) {
        if (
            busy ||
            previewLoading ||
            submissionLock.current
        ) {
            return;
        }

        if (!buildPayload()) {
            return;
        }

        if (
            mode === "send" &&
            (
                !audiencePreview ||
                audiencePreview.pagination.total === 0 ||
                previewLoading ||
                Boolean(previewError)
            )
        ) {
            setValidationError(
                "Preview an audience with eligible recipients before sending.",
            );

            return;
        }

        setConfirmation(mode);
    }

    // ==================================================
    // SUBMIT NOTIFICATION
    // ==================================================

    async function submit(): Promise<boolean> {
        if (
            submitting ||
            submissionLock.current ||
            !confirmation
        ) {
            return false;
        }

        const payload = buildPayload();

        if (!payload) {
            return false;
        }

        const mode = confirmation;

        if (
            mode === "send" &&
            (
                !audiencePreview ||
                audiencePreview.pagination.total === 0 ||
                previewLoading ||
                Boolean(previewError)
            )
        ) {
            setValidationError(
                "A valid audience preview is required before sending.",
            );

            return false;
        }

        submissionLock.current = true;

        try {
            // ------------------------------------------
            // IDEMPOTENCY
            // ------------------------------------------

            const fingerprint = JSON.stringify({
                mode,
                payload,
            });

            if (
                submissionRef.current?.fingerprint !==
                fingerprint
            ) {
                submissionRef.current = {
                    fingerprint,
                    key: crypto.randomUUID(),
                };
            }

            const request: CreateNotificationDto = {
                ...payload,

                idempotencyKey:
                    submissionRef.current.key,
            };

            // ------------------------------------------
            // CREATE DRAFT OR SEND
            // ------------------------------------------

            const success =
                mode === "draft"
                    ? await createDraft(request)
                    : await createNotification(request);

            if (success) {
                submissionRef.current = null;

                setConfirmation(null);

                setTemplateContent(null);

                clearAudiencePreview();

                onSuccess();
            }

            return success;
        } catch (exception) {
            setValidationError(
                exception instanceof Error
                    ? exception.message
                    : "Unable to submit notification.",
            );

            return false;
        } finally {
            submissionLock.current = false;
        }
    }

    // ==================================================
    // DISPLAY VALUES
    // ==================================================

    const selectedChannels =
        contentMode === "CUSTOM"
            ? channels
            : templateContent?.channels ?? [];

    const contentReady =
        contentMode === "CUSTOM"
            ? Boolean(
                title.trim() &&
                message.trim() &&
                channels.length,
            )
            : Boolean(
                templateContent &&
                templateContent.channels.length,
            );

    const recipientCount =
        audiencePreview?.pagination.total ?? 0;

    // ==================================================
    // RENDER
    // ==================================================

    return (
        <div className="space-y-6">
            <NotificationFeedback
                message={successMessage}
                error={validationError || error}
            />

            <fieldset
                disabled={busy}
                className="space-y-6"
            >
                {/* ====================================== */}
                {/* CONTENT MODE SELECTION                 */}
                {/* ====================================== */}

                <div className="space-y-3">
                    <h3 className="font-semibold text-gray-800 dark:text-white">
                        Notification content
                    </h3>

                    <div className="grid gap-4 md:grid-cols-2">
                        <button
                            type="button"
                            aria-pressed={
                                contentMode === "CUSTOM"
                            }
                            className={`rounded-xl border p-5 text-left transition ${
                                contentMode === "CUSTOM"
                                    ? "border-brand-500 bg-brand-50 dark:bg-brand-500/10"
                                    : "border-gray-200 hover:border-gray-300 dark:border-gray-700"
                            }`}
                            onClick={() =>
                                updateContentMode("CUSTOM")
                            }
                        >
                            <div className="flex items-center justify-between gap-3">
                                <span className="font-semibold text-gray-800 dark:text-white">
                                    Custom notification
                                </span>

                                <span
                                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                                        contentMode === "CUSTOM"
                                            ? "border-brand-500 bg-brand-500 text-white"
                                            : "border-gray-300 dark:border-gray-600"
                                    }`}
                                >
                                    {contentMode === "CUSTOM" && (
                                        <span className="text-xs">
                                            ✓
                                        </span>
                                    )}
                                </span>
                            </div>

                            <p className="mt-2 text-sm leading-6 text-gray-500 dark:text-gray-400">
                                Write your own title and message,
                                select a notification type and
                                configure delivery channels.
                            </p>
                        </button>

                        <button
                            type="button"
                            aria-pressed={
                                contentMode === "TEMPLATE"
                            }
                            className={`rounded-xl border p-5 text-left transition ${
                                contentMode === "TEMPLATE"
                                    ? "border-brand-500 bg-brand-50 dark:bg-brand-500/10"
                                    : "border-gray-200 hover:border-gray-300 dark:border-gray-700"
                            }`}
                            onClick={() =>
                                updateContentMode("TEMPLATE")
                            }
                        >
                            <div className="flex items-center justify-between gap-3">
                                <span className="font-semibold text-gray-800 dark:text-white">
                                    Use a template
                                </span>

                                <span
                                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                                        contentMode === "TEMPLATE"
                                            ? "border-brand-500 bg-brand-500 text-white"
                                            : "border-gray-300 dark:border-gray-600"
                                    }`}
                                >
                                    {contentMode === "TEMPLATE" && (
                                        <span className="text-xs">
                                            ✓
                                        </span>
                                    )}
                                </span>
                            </div>

                            <p className="mt-2 text-sm leading-6 text-gray-500 dark:text-gray-400">
                                Select a published template
                                with predefined content,
                                channels and dynamic variables.
                            </p>
                        </button>
                    </div>
                </div>

                {/* ====================================== */}
                {/* CUSTOM NOTIFICATION CONTENT            */}
                {/* ====================================== */}

                {contentMode === "CUSTOM" && (
                    <div className="space-y-5 rounded-xl border border-gray-200 p-5 dark:border-gray-800">
                        <NotificationField
                            label="Notification title"
                            required
                        >
                            <input
                                className={notificationInputClass}
                                value={title}
                                onChange={(event) => {
                                    setTitle(event.target.value);

                                    setValidationError(null);
                                }}
                                placeholder="Enter notification title"
                            />
                        </NotificationField>

                        <NotificationField
                            label="Message"
                            required
                        >
                            <textarea
                                rows={7}
                                className={notificationInputClass}
                                value={message}
                                onChange={(event) => {
                                    setMessage(event.target.value);

                                    setValidationError(null);
                                }}
                                placeholder="Write your notification message"
                            />

                            <p className="mt-1 text-xs text-gray-500">
                                {message.length} characters
                            </p>
                        </NotificationField>

                        <div className="grid gap-4 md:grid-cols-2">
                            <NotificationField
                                label="Notification type"
                                required
                            >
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
                                    {MANUAL_NOTIFICATION_TYPES.map(
                                        (item) => (
                                            <option
                                                key={item}
                                                value={item}
                                            >
                                                {formatNotificationEnum(item)}
                                            </option>
                                        ),
                                    )}
                                </select>
                            </NotificationField>

                            <NotificationField
                                label="Priority"
                                required
                            >
                                <select
                                    className={notificationInputClass}
                                    value={priority}
                                    onChange={(event) =>
                                        setPriority(
                                            event.target.value as NotificationPriority,
                                        )
                                    }
                                >
                                    {NOTIFICATION_PRIORITIES.map(
                                        (item) => (
                                            <option
                                                key={item}
                                                value={item}
                                            >
                                                {formatNotificationEnum(item)}
                                            </option>
                                        ),
                                    )}
                                </select>
                            </NotificationField>
                        </div>

                        <NotificationField
                            label="Delivery channels"
                            required
                        >
                            <div className="grid gap-3 sm:grid-cols-3">
                                {NOTIFICATION_CHANNELS.map(
                                    (channel) => (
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
                                                checked={
                                                    channels.includes(channel)
                                                }
                                                onChange={() =>
                                                    toggleChannel(channel)
                                                }
                                            />

                                            {
                                                NOTIFICATION_CHANNEL_LABELS[
                                                    channel
                                                ]
                                            }
                                        </label>
                                    ),
                                )}
                            </div>
                        </NotificationField>
                    </div>
                )}

                {/* ====================================== */}
                {/* TEMPLATE NOTIFICATION CONTENT          */}
                {/* ====================================== */}

                {contentMode === "TEMPLATE" && (
                    <div className="space-y-5 rounded-xl border border-gray-200 p-5 dark:border-gray-800">
                        <NotificationTemplateContentForm
                            disabled={busy}
                            onChange={setTemplateContent}
                        />

                        <NotificationField label="Priority override">
                            <select
                                className={notificationInputClass}
                                value={templatePriority}
                                onChange={(event) =>
                                    setTemplatePriority(
                                        event.target.value as
                                            | NotificationPriority
                                            | "",
                                    )
                                }
                            >
                                <option value="">
                                    Use template default priority
                                </option>

                                {NOTIFICATION_PRIORITIES.map(
                                    (item) => (
                                        <option
                                            key={item}
                                            value={item}
                                        >
                                            {formatNotificationEnum(item)}
                                        </option>
                                    ),
                                )}
                            </select>

                            <p className="mt-1 text-xs text-gray-500">
                                Leave this unchanged to use the
                                priority configured on the template.
                            </p>
                        </NotificationField>

                        <div className="rounded-lg bg-gray-50 p-4 text-sm leading-6 text-gray-600 dark:bg-white/[0.03] dark:text-gray-400">
                            The notification type and content
                            are resolved from the selected
                            template version. Recipient-specific
                            variables are resolved by the backend.
                        </div>
                    </div>
                )}

                {/* ====================================== */}
                {/* DELIVERY SCHEDULE                      */}
                {/* ====================================== */}

                <div className="space-y-4 border-t border-gray-200 pt-6 dark:border-gray-800">
                    <h3 className="font-semibold text-gray-800 dark:text-white">
                        Delivery schedule
                    </h3>

                    <NotificationField label="Scheduled delivery">
                        <input
                            type="datetime-local"
                            className={notificationInputClass}
                            value={scheduledAt}
                            onChange={(event) => {
                                setScheduledAt(
                                    event.target.value,
                                );

                                setValidationError(null);
                            }}
                        />

                        <p className="mt-1 text-xs text-gray-500">
                            Leave empty to queue immediately.
                            The selected time uses your local
                            timezone.
                        </p>
                    </NotificationField>

                    {scheduledAt && (
                        <button
                            type="button"
                            className="text-sm font-medium text-brand-500"
                            onClick={() => {
                                setScheduledAt("");

                                setValidationError(null);
                            }}
                        >
                            Clear schedule
                        </button>
                    )}
                </div>

                {/* ====================================== */}
                {/* AUDIENCE CONFIGURATION                 */}
                {/* ====================================== */}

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
                    disabled={busy || previewLoading}
                    onClick={() => void loadPreview()}
                >
                    {previewLoading
                        ? "Evaluating audience..."
                        : "Preview recipients"}
                </button>
            </fieldset>

            {/* ========================================== */}
            {/* AUDIENCE PREVIEW                           */}
            {/* ========================================== */}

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

            {/* ========================================== */}
            {/* NOTIFICATION SUMMARY                       */}
            {/* ========================================== */}

            <div className="space-y-4 rounded-xl border border-gray-200 p-5 dark:border-gray-800">
                <h3 className="font-semibold text-gray-800 dark:text-white">
                    Notification summary
                </h3>

                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                    <div>
                        <p className="text-xs text-gray-500">
                            Content mode
                        </p>

                        <p className="mt-1 text-sm font-medium text-gray-800 dark:text-white">
                            {contentMode === "CUSTOM"
                                ? "Custom notification"
                                : "Published template"}
                        </p>
                    </div>

                    <div>
                        <p className="text-xs text-gray-500">
                            Delivery channels
                        </p>

                        <p className="mt-1 text-sm font-medium text-gray-800 dark:text-white">
                            {selectedChannels.length
                                ? selectedChannels
                                    .map(
                                        (channel) =>
                                            NOTIFICATION_CHANNEL_LABELS[
                                                channel
                                            ],
                                    )
                                    .join(", ")
                                : "Not configured"}
                        </p>
                    </div>

                    <div>
                        <p className="text-xs text-gray-500">
                            Eligible recipients
                        </p>

                        <p className="mt-1 text-sm font-medium text-gray-800 dark:text-white">
                            {audiencePreview &&
                            !previewError
                                ? recipientCount.toLocaleString()
                                : "Preview required"}
                        </p>
                    </div>

                    <div>
                        <p className="text-xs text-gray-500">
                            Delivery
                        </p>

                        <p className="mt-1 text-sm font-medium text-gray-800 dark:text-white">
                            {scheduledAt
                                ? "Scheduled"
                                : "Immediate queue"}
                        </p>
                    </div>
                </div>

                {contentMode === "TEMPLATE" &&
                    templateContent &&
                    templateContent.template.selection ===
                        "FIXED_VERSION" && (
                    <div className="border-t border-gray-100 pt-4 dark:border-gray-800">
                        <p className="text-xs text-gray-500">
                            Selected template version ID
                        </p>

                        <p className="mt-1 break-all font-mono text-xs text-gray-700 dark:text-gray-300">
                            {
                                templateContent.template
                                    .templateVersionId
                            }
                        </p>
                    </div>
                )}

                {!contentReady && (
                    <p className="text-xs text-amber-600 dark:text-amber-400">
                        Complete the notification content
                        before submitting.
                    </p>
                )}
            </div>

            {/* ========================================== */}
            {/* FORM ACTIONS                               */}
            {/* ========================================== */}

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
                    onClick={() =>
                        prepareSubmission("draft")
                    }
                >
                    Save draft
                </button>

                <button
                    type="button"
                    disabled={busy || previewLoading}
                    className={notificationButtonClass}
                    onClick={() =>
                        prepareSubmission("send")
                    }
                >
                    {submitting
                        ? "Submitting..."
                        : scheduledAt
                            ? "Schedule notification"
                            : "Send notification"}
                </button>
            </div>

            {/* ========================================== */}
            {/* SUBMISSION CONFIRMATION                    */}
            {/* ========================================== */}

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
                            : `Confirm ${
                                contentMode === "TEMPLATE"
                                    ? "template-based"
                                    : "custom"
                            } notification delivery through ${
                                selectedChannels.join(", ")
                            }. The audience preview contains ${
                                recipientCount.toLocaleString()
                            } eligible recipients.`
                    }
                    confirmLabel={
                        confirmation === "draft"
                            ? "Save draft"
                            : scheduledAt
                                ? "Schedule"
                                : "Send notification"
                    }
                    onConfirm={submit}
                    onClose={() => {
                        if (
                            !submitting &&
                            !submissionLock.current
                        ) {
                            setConfirmation(null);
                        }
                    }}
                />
            )}
        </div>
    );
}