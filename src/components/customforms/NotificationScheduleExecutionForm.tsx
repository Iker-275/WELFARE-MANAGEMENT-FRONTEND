import { useEffect, useState } from "react";

import NotificationAudienceBuilder from
    "./NotificationAudienceBuilder";

import NotificationTemplateDropdown from
    "../customDropdowns/NotificationTemplateDropdown";

import NotificationEventDefinitionDropdown from
    "../customDropdowns/NotificationEventDefinitionDropdown";

import notificationTemplateService from
    "../../api/NotificationTemplateApi";

import type {
    NotificationTemplateVersion,
} from "../../types/NotificationTemplateType";

import type {
    NotificationAudience,
    NotificationChannel,
} from "../../types/NotificationType";

import type {
    NotificationScheduleVersionConfiguration,
    NotificationScheduleExecutionMode,
    NotificationScheduleRecipientStrategy,
    NotificationScheduleTemplateSelection,
} from "../../types/NotificationScheduleType";

import {
    NOTIFICATION_CHANNELS,
    NOTIFICATION_CHANNEL_LABELS,
    MANUAL_NOTIFICATION_TYPES,
} from "../../constants/NotificationConstants";

import {
    SCHEDULE_EXECUTION_MODES,
    SCHEDULE_RECIPIENT_STRATEGIES,
} from "../../constants/NotificationScheduleConstants";

import {
    changeScheduleExecutionMode,
} from "../../utils/notificationScheduleConfigurationUtils";

import {
    formatScheduleEnum,
} from "../../utils/notificationScheduleUtils";

import {
    NotificationField,
    NotificationFeedback,
    notificationInputClass,
} from "../customComponents/NotificationSharedComponents";

interface Props {
    value: NotificationScheduleVersionConfiguration;

    onChange: (
        value: NotificationScheduleVersionConfiguration,
    ) => void;

    disabled?: boolean;
}

export default function NotificationScheduleExecutionForm({
    value,
    onChange,
    disabled = false,
}: Props) {
    const [versions, setVersions] =
        useState<NotificationTemplateVersion[]>([]);

    const [loadingVersions, setLoadingVersions] =
        useState(false);

    const [versionError, setVersionError] =
        useState<string | null>(null);

    const templateId = value.templateId;

    useEffect(() => {
        let active = true;

        setVersions([]);
        setVersionError(null);
        setLoadingVersions(false);

        if (!templateId) return;

        setLoadingVersions(true);

        notificationTemplateService
            .getVersions(templateId)
            .then((response) => {
                if (!active) return;

                if (!response.success) {
                    throw new Error(response.message);
                }

                setVersions(response.data);
            })
            .catch((error: unknown) => {
                if (!active) return;

                setVersionError(
                    error instanceof Error
                        ? error.message
                        : "Unable to load template versions.",
                );
            })
            .finally(() => {
                if (active) {
                    setLoadingVersions(false);
                }
            });

        return () => {
            active = false;
        };
    }, [templateId]);

    function update<
        K extends keyof NotificationScheduleVersionConfiguration,
    >(
        key: K,
        next: NotificationScheduleVersionConfiguration[K],
    ) {
        onChange({
            ...value,
            [key]: next,
        });
    }

    function toggleChannel(channel: NotificationChannel) {
        const channels = value.channels ?? [];

        const selected = channels.includes(channel);

        onChange({
            ...value,

            channels: selected
                ? channels.filter((item) => item !== channel)
                : [...channels, channel],

            channelConfig: selected
                ? value.channelConfig?.filter(
                    (item) => item.channel !== channel,
                ) ?? null
                : value.channelConfig,
        });
    }

    function changeRecipientStrategy(
        strategy: NotificationScheduleRecipientStrategy,
    ) {
        onChange({
            ...value,

            recipientStrategy: strategy,

            recipientConfig:
                strategy === "AUDIENCE"
                    ? {
                        audience: {
                            mode: "FILTERED",
                            groupOperator: "OR",
                            groups: [
                                {
                                    operator: "AND",
                                    criteria: [
                                        {
                                            type: "USER_IDS",
                                            values: [],
                                        },
                                    ],
                                },
                            ],
                        },
                    }
                    : {
                        resolverKey: "",
                        config: {},
                    },
        });
    }

    const audience =
        value.recipientConfig &&
        "audience" in value.recipientConfig
            ? value.recipientConfig.audience
            : null;

    const resolver =
        value.recipientConfig &&
        "resolverKey" in value.recipientConfig
            ? value.recipientConfig
            : null;

    const custom =
        value.executionMode === "CUSTOM_NOTIFICATION";

    const template =
        value.executionMode === "TEMPLATE_NOTIFICATION";

    const publishEvent =
        value.executionMode === "PUBLISH_EVENT";

    return (
        <fieldset
            disabled={disabled}
            className="space-y-6"
        >
            <NotificationField label="Execution mode" required>
                <div className="space-y-3">
                    {SCHEDULE_EXECUTION_MODES.map((mode) => (
                        <label
                            key={mode.value}
                            className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 ${
                                value.executionMode === mode.value
                                    ? "border-brand-500"
                                    : "border-gray-200 dark:border-gray-800"
                            }`}
                        >
                            <input
                                type="radio"
                                name="schedule-execution-mode"
                                checked={
                                    value.executionMode === mode.value
                                }
                                onChange={() =>
                                    onChange(
                                        changeScheduleExecutionMode(
                                            value,
                                            mode.value as
                                                NotificationScheduleExecutionMode,
                                        ),
                                    )
                                }
                            />

                            <div>
                                <p className="text-sm font-medium dark:text-white">
                                    {mode.label}
                                </p>

                                <p className="mt-1 text-xs text-gray-500">
                                    {mode.description}
                                </p>
                            </div>
                        </label>
                    ))}
                </div>
            </NotificationField>

            {custom && (
                <div className="space-y-4">
                    <NotificationField
                        label="Notification type"
                        required
                    >
                        <select
                            className={notificationInputClass}
                            value={value.notificationType ?? "REMINDER"}
                            onChange={(event) =>
                                update(
                                    "notificationType",
                                    event.target.value as
                                        NonNullable<
                                            NotificationScheduleVersionConfiguration["notificationType"]
                                        >,
                                )
                            }
                        >
                            {MANUAL_NOTIFICATION_TYPES.map((type) => (
                                <option key={type} value={type}>
                                    {formatScheduleEnum(type)}
                                </option>
                            ))}
                        </select>
                    </NotificationField>

                    <NotificationField label="Title" required>
                        <input
                            required
                            className={notificationInputClass}
                            value={value.title ?? ""}
                            onChange={(event) =>
                                update("title", event.target.value)
                            }
                        />
                    </NotificationField>

                    <NotificationField label="Message" required>
                        <textarea
                            required
                            rows={6}
                            className={notificationInputClass}
                            value={value.message ?? ""}
                            onChange={(event) =>
                                update("message", event.target.value)
                            }
                        />
                    </NotificationField>
                </div>
            )}

            {template && (
                <div className="space-y-4">
                    <NotificationTemplateDropdown
                        value={value.templateId ?? ""}
                        required
                        disabled={disabled}
                        onChange={(id) =>
                            onChange({
                                ...value,
                                templateId: id || null,
                                templateVersionId: null,
                                templateVariables: {},
                            })
                        }
                    />

                    <NotificationField
                        label="Template version selection"
                        required
                    >
                        <select
                            className={notificationInputClass}
                            value={
                                value.templateSelection ??
                                "LATEST_PUBLISHED"
                            }
                            onChange={(event) =>
                                onChange({
                                    ...value,

                                    templateSelection:
                                        event.target.value as
                                            NotificationScheduleTemplateSelection,

                                    templateVersionId: null,
                                })
                            }
                        >
                            <option value="LATEST_PUBLISHED">
                                Latest published version
                            </option>

                            <option value="FIXED_VERSION">
                                Fixed published version
                            </option>
                        </select>
                    </NotificationField>

                    <NotificationFeedback error={versionError} />

                    {value.templateSelection === "FIXED_VERSION" && (
                        <NotificationField
                            label="Published template version"
                            required
                        >
                            <select
                                required
                                disabled={
                                    disabled ||
                                    loadingVersions ||
                                    !templateId
                                }
                                className={notificationInputClass}
                                value={value.templateVersionId ?? ""}
                                onChange={(event) =>
                                    update(
                                        "templateVersionId",
                                        event.target.value || null,
                                    )
                                }
                            >
                                <option value="">
                                    {loadingVersions
                                        ? "Loading versions..."
                                        : "Select published version"}
                                </option>

                                {versions
                                    .filter(
                                        (version) =>
                                            version.status === "PUBLISHED" ||
                                            version.id === value.templateVersionId,
                                    )
                                    .map((version) => (
                                        <option
                                            key={version.id}
                                            value={version.id}
                                        >
                                            Version {version.versionNumber}
                                            {" — "}
                                            {version.status}
                                        </option>
                                    ))}
                            </select>
                        </NotificationField>
                    )}
                </div>
            )}

            {!publishEvent && (
                <>
                    <NotificationField
                        label="Delivery channels"
                        required
                    >
                        <div className="grid gap-3 sm:grid-cols-3">
                            {NOTIFICATION_CHANNELS.map((channel) => (
                                <label
                                    key={channel}
                                    className="flex items-center gap-3 rounded-lg border border-gray-200 p-4 text-sm dark:border-gray-800 dark:text-gray-300"
                                >
                                    <input
                                        type="checkbox"
                                        checked={
                                            value.channels?.includes(channel) ??
                                            false
                                        }
                                        onChange={() =>
                                            toggleChannel(channel)
                                        }
                                    />

                                    {NOTIFICATION_CHANNEL_LABELS[channel]}
                                </label>
                            ))}
                        </div>
                    </NotificationField>

                    <NotificationField
                        label="Recipient strategy"
                        required
                    >
                        <select
                            className={notificationInputClass}
                            value={
                                value.recipientStrategy ??
                                "AUDIENCE"
                            }
                            onChange={(event) =>
                                changeRecipientStrategy(
                                    event.target.value as
                                        NotificationScheduleRecipientStrategy,
                                )
                            }
                        >
                            {SCHEDULE_RECIPIENT_STRATEGIES.map(
                                (strategy) => (
                                    <option
                                        key={strategy.value}
                                        value={strategy.value}
                                    >
                                        {strategy.label}
                                    </option>
                                ),
                            )}
                        </select>
                    </NotificationField>

                    {value.recipientStrategy === "AUDIENCE" &&
                        audience && (
                            <NotificationAudienceBuilder
                                value={audience}
                                disabled={disabled}
                                onChange={(next: NotificationAudience) =>
                                    update("recipientConfig", {
                                        audience: next,
                                    })
                                }
                            />
                        )}

                    {value.recipientStrategy === "CUSTOM_RESOLVER" && (
                        <NotificationField
                            label="Registered recipient resolver key"
                            required
                        >
                            <input
                                required
                                className={notificationInputClass}
                                value={resolver?.resolverKey ?? ""}
                                onChange={(event) =>
                                    update("recipientConfig", {
                                        resolverKey: event.target.value,
                                        config: resolver?.config ?? {},
                                    })
                                }
                            />

                            <p className="mt-1 text-xs text-gray-500">
                                Use a resolver registered by the backend.
                                Additional resolver configuration is available
                                under advanced configuration.
                            </p>
                        </NotificationField>
                    )}
                </>
            )}

            {publishEvent && (
                <div className="space-y-4">
                    <NotificationEventDefinitionDropdown
                        value={value.eventDefinitionId ?? ""}
                        activeOnly={!disabled}
                        onChange={(id) =>
                            update("eventDefinitionId", id || null)
                        }
                    />

                    <NotificationField label="Event payload resolver key">
                        <input
                            className={notificationInputClass}
                            value={value.eventPayloadResolverKey ?? ""}
                            onChange={(event) =>
                                onChange({
                                    ...value,

                                    eventPayloadResolverKey:
                                        event.target.value || null,

                                    eventPayload:
                                        event.target.value
                                            ? null
                                            : {},
                                })
                            }
                            placeholder="Optional registered resolver"
                        />

                        <p className="mt-1 text-xs text-gray-500">
                            Leave empty to configure a static event payload
                            under advanced configuration.
                        </p>
                    </NotificationField>
                </div>
            )}
        </fieldset>
    );
}