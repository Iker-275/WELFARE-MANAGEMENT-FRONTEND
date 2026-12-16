import { useState } from "react";
import type { FormEvent } from "react";

import NotificationRecurrenceBuilder from
    "./NotificationRecurrenceBuilder";

import NotificationSchedulePolicyForm from
    "./NotificationSchedulePolicyForm";

import NotificationScheduleExecutionForm from
    "./NotificationScheduleExecutionForm";

import NotificationScheduleAdvancedForm, {
    createScheduleAdvancedValues,
} from "./NotificationScheduleAdvancedForm";

import type {
    ScheduleAdvancedValues,
} from "./NotificationScheduleAdvancedForm";

import type {
    NotificationScheduleVersion,
    NotificationScheduleVersionConfiguration,
    NotificationScheduleChannelConfig,
    NotificationScheduleTemplateVariables,
} from "../../types/NotificationScheduleType";

import {
    createScheduleVersionConfiguration,
    extractScheduleVersionConfiguration,
    parseScheduleJsonObject,
    parseOptionalScheduleJsonObject,
    validateScheduleTiming,
    validateSchedulePolicies,
} from "../../utils/notificationScheduleConfigurationUtils";

import {
    NotificationFeedback,
    notificationButtonClass,
    notificationSecondaryButtonClass,
} from "../customComponents/NotificationSharedComponents";

interface Props {
    initialData?: NotificationScheduleVersion;

    submitting?: boolean;

    readOnly?: boolean;

    onSubmit: (
        payload: NotificationScheduleVersionConfiguration,
    ) => Promise<boolean>;

    onCancel: () => void;
}

function parseTemplateVariables(
    text: string,
): NotificationScheduleTemplateVariables {
    const parsed = parseScheduleJsonObject(
        text.trim() || "{}",
        "Template variables",
    );

    const result: NotificationScheduleTemplateVariables = {};

    for (const [key, value] of Object.entries(parsed)) {
        if (!/^[A-Za-z][A-Za-z0-9_]{0,99}$/.test(key)) {
            throw new Error(
                `Invalid template variable key: ${key}.`,
            );
        }

        if (
            typeof value !== "string" &&
            typeof value !== "number" &&
            typeof value !== "boolean"
        ) {
            throw new Error(
                `Template variable ${key} must be a string, number or boolean.`,
            );
        }

        if (
            typeof value === "number" &&
            !Number.isFinite(value)
        ) {
            throw new Error(
                `Template variable ${key} must be a finite number.`,
            );
        }

        result[key] = value;
    }

    return result;
}

function parseChannelConfig(
    text: string,
    channels: string[],
): NotificationScheduleChannelConfig[] | null {
    if (!text.trim()) return null;

    let parsed: unknown;

    try {
        parsed = JSON.parse(text);
    } catch {
        throw new Error(
            "Channel configuration must contain valid JSON.",
        );
    }

    if (!Array.isArray(parsed)) {
        throw new Error(
            "Channel configuration must be a JSON array.",
        );
    }

    const seen = new Set<string>();

    const result = parsed.map((item: unknown) => {
        if (
            !item ||
            typeof item !== "object" ||
            Array.isArray(item)
        ) {
            throw new Error(
                "Every channel override must be an object.",
            );
        }

        const record = item as Record<string, unknown>;

        const allowedKeys = [
            "channel",
            "subject",
            "message",
            "htmlContent",
        ];

        if (
            Object.keys(record).some(
                (key) => !allowedKeys.includes(key),
            )
        ) {
            throw new Error(
                "Unsupported channel configuration property.",
            );
        }

        if (
            typeof record.channel !== "string" ||
            !channels.includes(record.channel)
        ) {
            throw new Error(
                "Channel overrides must reference selected channels.",
            );
        }

        if (seen.has(record.channel)) {
            throw new Error(
                "Duplicate channel configuration.",
            );
        }

        seen.add(record.channel);

        for (const key of [
            "subject",
            "message",
            "htmlContent",
        ]) {
            const value = record[key];

            if (
                value != null &&
                typeof value !== "string"
            ) {
                throw new Error(
                    `${key} must be a string or null.`,
                );
            }
        }

        return record as unknown as
            NotificationScheduleChannelConfig;
    });

    return result.length ? result : null;
}

export function prepareScheduleVersionPayload(
    configuration: NotificationScheduleVersionConfiguration,
    advanced: ScheduleAdvancedValues,
): NotificationScheduleVersionConfiguration {
    const payload = {
        ...configuration,
    };

    validateScheduleTiming(payload);
    validateSchedulePolicies(payload);

    // Require an explicit UTC offset to avoid interpreting
    // schedule times in the administrator's browser timezone.

    const offsetPattern = /(?:Z|[+-]\d{2}:\d{2})$/i;

    if (!offsetPattern.test(payload.startsAt)) {
        throw new Error(
            "Start date must include Z or an explicit UTC offset.",
        );
    }

    if (
        payload.endsAt &&
        !offsetPattern.test(payload.endsAt)
    ) {
        throw new Error(
            "End date must include Z or an explicit UTC offset.",
        );
    }

    payload.startsAt =
        new Date(payload.startsAt).toISOString();

    payload.endsAt =
        payload.endsAt
            ? new Date(payload.endsAt).toISOString()
            : null;

    payload.conditions =
        parseOptionalScheduleJsonObject(
            advanced.conditions,
            "Conditions",
        );

    payload.conditionResolverKey =
        payload.conditionResolverKey?.trim() || null;

    if (
        payload.conditions &&
        !payload.conditionResolverKey
    ) {
        throw new Error(
            "A condition resolver key is required when conditions are configured.",
        );
    }

    payload.metadata =
        parseOptionalScheduleJsonObject(
            advanced.metadata,
            "Metadata",
        );

    payload.changeNotes =
        payload.changeNotes?.trim() || null;

    if (payload.executionMode === "PUBLISH_EVENT") {
        if (!payload.eventDefinitionId) {
            throw new Error(
                "Select an event definition.",
            );
        }

        payload.notificationType = null;
        payload.title = null;
        payload.message = null;
        payload.channels = [];
        payload.channelConfig = null;
        payload.recipientStrategy = null;
        payload.recipientConfig = null;
        payload.templateId = null;
        payload.templateVersionId = null;
        payload.templateSelection = null;
        payload.templateVariables = null;

        payload.eventPayloadResolverKey =
            payload.eventPayloadResolverKey?.trim() || null;

        payload.eventPayload =
            payload.eventPayloadResolverKey
                ? null
                : parseScheduleJsonObject(
                    advanced.eventPayload.trim() || "{}",
                    "Event payload",
                );

        return payload;
    }

    // Notification execution modes cannot publish events.

    payload.eventDefinitionId = null;
    payload.eventPayload = null;
    payload.eventPayloadResolverKey = null;

    if (!payload.channels?.length) {
        throw new Error(
            "Select at least one notification channel.",
        );
    }

    if (payload.recipientStrategy === "AUDIENCE") {
        const recipient = payload.recipientConfig;

        if (!recipient || !("audience" in recipient)) {
            throw new Error(
                "Configure a notification audience.",
            );
        }

        if (recipient.audience.mode === "FILTERED") {
            if (!recipient.audience.groups.length) {
                throw new Error(
                    "Add at least one audience group.",
                );
            }

            for (const group of recipient.audience.groups) {
                if (
                    !group.criteria.length ||
                    group.criteria.some(
                        (criterion) =>
                            !criterion.values.length,
                    )
                ) {
                    throw new Error(
                        "Complete all audience criteria before saving.",
                    );
                }
            }
        }
    } else if (
        payload.recipientStrategy === "CUSTOM_RESOLVER"
    ) {
        const recipient = payload.recipientConfig;

        if (
            !recipient ||
            !("resolverKey" in recipient) ||
            !recipient.resolverKey.trim()
        ) {
            throw new Error(
                "Enter a registered recipient resolver key.",
            );
        }

        payload.recipientConfig = {
            resolverKey: recipient.resolverKey.trim(),

            config: parseScheduleJsonObject(
                advanced.resolverConfig.trim() || "{}",
                "Recipient resolver configuration",
            ),
        };
    } else {
        throw new Error(
            "Select a recipient strategy.",
        );
    }

    if (payload.executionMode === "CUSTOM_NOTIFICATION") {
        if (
            !payload.notificationType ||
            !payload.title?.trim() ||
            !payload.message?.trim()
        ) {
            throw new Error(
                "Notification type, title and message are required.",
            );
        }

        payload.title = payload.title.trim();
        payload.message = payload.message.trim();

        payload.channelConfig = parseChannelConfig(
            advanced.channelConfig,
            payload.channels,
        );

        payload.templateId = null;
        payload.templateVersionId = null;
        payload.templateSelection = null;
        payload.templateVariables = null;
    }

    if (payload.executionMode === "TEMPLATE_NOTIFICATION") {
        if (!payload.templateId) {
            throw new Error(
                "Select a notification template.",
            );
        }

        payload.templateSelection =
            payload.templateSelection ?? "LATEST_PUBLISHED";

        if (
            payload.templateSelection === "FIXED_VERSION" &&
            !payload.templateVersionId
        ) {
            throw new Error(
                "Select a published template version.",
            );
        }

        if (
            payload.templateSelection === "LATEST_PUBLISHED"
        ) {
            payload.templateVersionId = null;
        }

        payload.templateVariables =
            parseTemplateVariables(
                advanced.templateVariables,
            );

        payload.notificationType = null;
        payload.title = null;
        payload.message = null;
        payload.channelConfig = null;
    }

    return payload;
}

export default function NotificationScheduleVersionForm({
    initialData,
    submitting = false,
    readOnly = false,
    onSubmit,
    onCancel,
}: Props) {
    const [configuration, setConfiguration] =
        useState<NotificationScheduleVersionConfiguration>(
            () =>
                initialData
                    ? extractScheduleVersionConfiguration(
                        initialData,
                    )
                    : createScheduleVersionConfiguration(),
        );

    const [advanced, setAdvanced] =
        useState<ScheduleAdvancedValues>(
            () =>
                createScheduleAdvancedValues(configuration),
        );

    const [error, setError] =
        useState<string | null>(null);

    const [saving, setSaving] =
        useState(false);

    const disabled =
        submitting || saving || readOnly;

    function updateConfiguration(
        next: NotificationScheduleVersionConfiguration,
    ) {
        if (
            next.executionMode !== configuration.executionMode
        ) {
            const defaults =
                createScheduleAdvancedValues(next);

            setAdvanced((previous) => ({
                ...defaults,
                conditions: previous.conditions,
                metadata: previous.metadata,
            }));
        } else if (
            next.templateId !== configuration.templateId
        ) {
            setAdvanced((previous) => ({
                ...previous,
                templateVariables: "{}",
            }));
        }

        setConfiguration(next);
        setError(null);
    }

    async function handleSubmit(
        event: FormEvent<HTMLFormElement>,
    ) {
        event.preventDefault();

        if (disabled) return;

        setError(null);
        setSaving(true);

        try {
            const payload =
                prepareScheduleVersionPayload(
                    configuration,
                    advanced,
                );

            await onSubmit(payload);
        } catch (error: unknown) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Unable to save schedule configuration.",
            );
        } finally {
            setSaving(false);
        }
    }

    return (
        <form
            onSubmit={handleSubmit}
            className="space-y-8"
        >
            <NotificationFeedback error={error} />

            <section className="space-y-4">
                <h3 className="text-base font-semibold dark:text-white">
                    Recurrence and timing
                </h3>

                <NotificationRecurrenceBuilder
                    value={configuration}
                    onChange={updateConfiguration}
                    disabled={disabled}
                />
            </section>

            <section className="space-y-4 border-t border-gray-200 pt-6 dark:border-gray-800">
                <h3 className="text-base font-semibold dark:text-white">
                    Notification execution
                </h3>

                <NotificationScheduleExecutionForm
                    value={configuration}
                    onChange={updateConfiguration}
                    disabled={disabled}
                />
            </section>

            <section className="space-y-4 border-t border-gray-200 pt-6 dark:border-gray-800">
                <h3 className="text-base font-semibold dark:text-white">
                    Execution policies
                </h3>

                <NotificationSchedulePolicyForm
                    value={configuration}
                    onChange={updateConfiguration}
                    disabled={disabled}
                />
            </section>

            <details className="rounded-xl border border-gray-200 p-5 dark:border-gray-800">
                <summary className="cursor-pointer font-medium dark:text-white">
                    Advanced configuration
                </summary>

                <div className="mt-5">
                    <NotificationScheduleAdvancedForm
                        configuration={configuration}
                        value={advanced}
                        onChange={setAdvanced}
                        onConfigurationChange={updateConfiguration}
                        disabled={disabled}
                    />
                </div>
            </details>

            <NotificationFeedback error={error} />

            <div className="flex flex-wrap justify-end gap-3">
                <button
                    type="button"
                    disabled={saving || submitting}
                    className={notificationSecondaryButtonClass}
                    onClick={onCancel}
                >
                    {readOnly ? "Back" : "Cancel"}
                </button>

                {!readOnly && (
                    <button
                        type="submit"
                        disabled={disabled}
                        className={notificationButtonClass}
                    >
                        {saving || submitting
                            ? "Saving..."
                            : "Save draft configuration"}
                    </button>
                )}
            </div>
        </form>
    );
}