import { useState } from "react";

import type {
    ConfigurationObject,
    TriggerRecipientStrategy,
} from "../../types/NotificationTriggerType";

import type {
    NotificationAudience,
} from "../../types/NotificationType";

import NotificationAudienceBuilder from
    "./NotificationAudienceBuilder";

import NotificationConfigurationJsonEditor from
    "../customComponents/NotificationConfigurationJsonEditor";

import {
    NotificationField,
    NotificationFeedback,
    notificationInputClass,
    notificationSecondaryButtonClass,
} from "../customComponents/NotificationSharedComponents";

import {
    formatConfigurationJson,
    parseConfigurationObject,
} from "../../utils/notificationTriggerUtils";

export function defaultRecipientConfiguration(
    strategy: TriggerRecipientStrategy,
): ConfigurationObject {
    switch (strategy) {
        case "EVENT_USERS":
            return { userIdPath: "" };

        case "EVENT_MEMBERS":
            return { memberIdPath: "" };

        case "EVENT_ACTOR":
            return {};

        case "EVENT_ENTITY_OWNER":
        case "CUSTOM_RESOLVER":
            return {
                resolverKey: "",
                config: {},
            };

        case "AUDIENCE":
            return {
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

                eventMappings: [],
            };
    }
}

interface Props {
    strategy: TriggerRecipientStrategy;
    value: ConfigurationObject;
    onChange: (value: ConfigurationObject) => void;
    disabled?: boolean;
}

export default function NotificationTriggerRecipientBuilder({
    strategy,
    value,
    onChange,
    disabled = false,
}: Props) {
    const [json, setJson] =
        useState(
            formatConfigurationJson(value.config ?? {}),
        );

    const [error, setError] =
        useState<string | null>(null);

    if (
        strategy === "EVENT_USERS" ||
        strategy === "EVENT_MEMBERS"
    ) {
        const singular =
            strategy === "EVENT_USERS"
                ? "userIdPath"
                : "memberIdPath";

        const plural =
            strategy === "EVENT_USERS"
                ? "userIdsPath"
                : "memberIdsPath";

        
                const selectedKey =
    Object.prototype.hasOwnProperty.call(value, plural)
        ? plural
        : singular;

        return (
            <div className="space-y-4">
                <NotificationField label="Payload value type">
                    <select
                        disabled={disabled}
                        className={notificationInputClass}
                        value={selectedKey}
                        onChange={(event) =>
                            onChange({
                                [event.target.value]: "",
                            })
                        }
                    >
                        <option value={singular}>
                            Single ID
                        </option>

                        <option value={plural}>
                            Array of IDs
                        </option>
                    </select>
                </NotificationField>

                <NotificationField
                    label="Event payload path"
                    required
                >
                    <input
                        disabled={disabled}
                        className={notificationInputClass}
                        value={String(value[selectedKey] ?? "")}
                        onChange={(event) =>
                            onChange({
                                [selectedKey]:
                                    event.target.value,
                            })
                        }
                        placeholder={
                            strategy === "EVENT_USERS"
                                ? "userId"
                                : "memberId"
                        }
                    />

                    <p className="mt-1 text-xs text-gray-500">
                        Use a path from the registered event payload.
                    </p>
                </NotificationField>
            </div>
        );
    }

    if (strategy === "EVENT_ACTOR") {
        return (
            <p className="rounded-lg bg-gray-50 p-4 text-sm text-gray-600 dark:bg-white/[0.03] dark:text-gray-300">
                The backend resolves the authenticated actor
                associated with the event. No additional
                configuration is required.
            </p>
        );
    }

    if (
        strategy === "EVENT_ENTITY_OWNER" ||
        strategy === "CUSTOM_RESOLVER"
    ) {
        return (
            <div className="space-y-4">
                <NotificationField
                    label="Registered resolver key"
                    required
                >
                    <input
                        disabled={disabled}
                        className={notificationInputClass}
                        value={String(value.resolverKey ?? "")}
                        onChange={(event) =>
                            onChange({
                                ...value,

                                resolverKey:
                                    event.target.value.toUpperCase(),
                            })
                        }
                    />
                </NotificationField>

                <NotificationConfigurationJsonEditor
                    label="Resolver configuration"
                    value={json}
                    disabled={disabled}
                    onChange={setJson}
                    rows={5}
                />

                <button
                    type="button"
                    disabled={disabled}
                    className={notificationSecondaryButtonClass}
                    onClick={() => {
                        try {
                            onChange({
                                ...value,

                                config:
                                    parseConfigurationObject(
                                        json,
                                        "Resolver configuration",
                                    ),
                            });

                            setError(null);
                        } catch (exception) {
                            setError(
                                exception instanceof Error
                                    ? exception.message
                                    : "Invalid configuration.",
                            );
                        }
                    }}
                >
                    Apply resolver configuration
                </button>

                <NotificationFeedback error={error} />
            </div>
        );
    }

    const audience =
        value.audience as unknown as NotificationAudience;

    const mappings = Array.isArray(value.eventMappings)
        ? value.eventMappings
        : [];

    return (
        <div className="space-y-5">
            <NotificationAudienceBuilder
                value={audience}
                disabled={disabled}
                onChange={(updated) =>
                    onChange({
                        ...value,

                        audience:
                            updated as unknown as ConfigurationObject,
                    })
                }
            />

            <div className="space-y-3">
                <h4 className="font-medium text-gray-800 dark:text-white">
                    Dynamic audience mappings
                </h4>

                <p className="text-xs text-gray-500">
                    Map an event payload value to an audience
                    criterion. Group and criterion indexes
                    start at zero.
                </p>

                {mappings.map((raw, index) => {
                    const mapping =
                        raw as ConfigurationObject;

                    return (
                        <div
                            key={index}
                            className="grid gap-3 rounded-lg border border-gray-200 p-3 md:grid-cols-4 dark:border-gray-800"
                        >
                            <NotificationField label="Group index">
                                <input
                                    type="number"
                                    min={0}
                                    disabled={disabled}
                                    className={notificationInputClass}
                                    value={Number(
                                        mapping.groupIndex ?? 0,
                                    )}
                                    onChange={(event) =>
                                        onChange({
                                            ...value,

                                            eventMappings:
                                                mappings.map((item, i) =>
                                                    i === index
                                                        ? {
                                                            ...mapping,

                                                            groupIndex:
                                                                Number(event.target.value),
                                                        }
                                                        : item,
                                                ),
                                        })
                                    }
                                />
                            </NotificationField>

                            <NotificationField label="Criterion index">
                                <input
                                    type="number"
                                    min={0}
                                    disabled={disabled}
                                    className={notificationInputClass}
                                    value={Number(
                                        mapping.criteriaIndex ?? 0,
                                    )}
                                    onChange={(event) =>
                                        onChange({
                                            ...value,

                                            eventMappings:
                                                mappings.map((item, i) =>
                                                    i === index
                                                        ? {
                                                            ...mapping,

                                                            criteriaIndex:
                                                                Number(event.target.value),
                                                        }
                                                        : item,
                                                ),
                                        })
                                    }
                                />
                            </NotificationField>

                            <NotificationField label="Event path">
                                <input
                                    disabled={disabled}
                                    className={notificationInputClass}
                                    value={String(mapping.path ?? "")}
                                    onChange={(event) =>
                                        onChange({
                                            ...value,

                                            eventMappings:
                                                mappings.map((item, i) =>
                                                    i === index
                                                        ? {
                                                            ...mapping,

                                                            path:
                                                                event.target.value,
                                                        }
                                                        : item,
                                                ),
                                        })
                                    }
                                />
                            </NotificationField>

                            <button
                                type="button"
                                disabled={disabled}
                                className="self-end p-2 text-sm text-red-500"
                                onClick={() =>
                                    onChange({
                                        ...value,

                                        eventMappings:
                                            mappings.filter(
                                                (_, i) => i !== index,
                                            ),
                                    })
                                }
                            >
                                Remove
                            </button>
                        </div>
                    );
                })}

                <button
                    type="button"
                    disabled={disabled}
                    className={notificationSecondaryButtonClass}
                    onClick={() =>
                        onChange({
                            ...value,

                            eventMappings: [
                                ...mappings,
                                {
                                    groupIndex: 0,
                                    criteriaIndex: 0,
                                    path: "",
                                },
                            ],
                        })
                    }
                >
                    + Add event mapping
                </button>
            </div>
        </div>
    );
}