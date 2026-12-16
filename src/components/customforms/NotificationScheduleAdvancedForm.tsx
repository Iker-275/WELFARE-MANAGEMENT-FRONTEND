import type {
    NotificationScheduleVersionConfiguration,
} from "../../types/NotificationScheduleType";

import {
    NotificationField,
    notificationInputClass,
} from "../customComponents/NotificationSharedComponents";

export interface ScheduleAdvancedValues {
    templateVariables: string;
    channelConfig: string;
    resolverConfig: string;
    eventPayload: string;
    conditions: string;
    metadata: string;
}

function stringify(value: unknown): string {
    return value == null
        ? ""
        : JSON.stringify(value, null, 2);
}

export function createScheduleAdvancedValues(
    configuration: NotificationScheduleVersionConfiguration,
): ScheduleAdvancedValues {
    const recipient = configuration.recipientConfig;

    return {
        templateVariables:
            stringify(configuration.templateVariables),

        channelConfig:
            stringify(configuration.channelConfig),

        resolverConfig:
            recipient && "resolverKey" in recipient
                ? stringify(recipient.config)
                : "",

        eventPayload:
            stringify(configuration.eventPayload),

        conditions:
            stringify(configuration.conditions),

        metadata:
            stringify(configuration.metadata),
    };
}

interface Props {
    configuration: NotificationScheduleVersionConfiguration;

    value: ScheduleAdvancedValues;

    onChange: (value: ScheduleAdvancedValues) => void;

    onConfigurationChange: (
        value: NotificationScheduleVersionConfiguration,
    ) => void;

    disabled?: boolean;
}

export default function NotificationScheduleAdvancedForm({
    configuration,
    value,
    onChange,
    onConfigurationChange,
    disabled = false,
}: Props) {
    function editor(
        key: keyof ScheduleAdvancedValues,
        label: string,
        description: string,
        placeholder: string,
    ) {
        return (
            <NotificationField label={label}>
                <textarea
                    rows={7}
                    spellCheck={false}
                    className={`${notificationInputClass} font-mono text-xs`}
                    value={value[key]}
                    placeholder={placeholder}
                    onChange={(event) =>
                        onChange({
                            ...value,
                            [key]: event.target.value,
                        })
                    }
                />

                <p className="mt-1 text-xs text-gray-500">
                    {description}
                </p>
            </NotificationField>
        );
    }

    return (
        <fieldset
            disabled={disabled}
            className="space-y-5"
        >
            {configuration.executionMode ===
                "TEMPLATE_NOTIFICATION" &&
                editor(
                    "templateVariables",
                    "Template variables",
                    "Supply manual template variables using their registered keys. Values must be strings, numbers or booleans.",
                    '{\n  "reminderTitle": "Monthly contribution"\n}',
                )}

            {configuration.executionMode ===
                "CUSTOM_NOTIFICATION" &&
                editor(
                    "channelConfig",
                    "Channel-specific content",
                    "Optional JSON array of channel overrides. Supported properties are channel, subject, message and htmlContent.",
                    '[\n  {\n    "channel": "EMAIL",\n    "subject": "Contribution reminder"\n  }\n]',
                )}

            {configuration.recipientStrategy ===
                "CUSTOM_RESOLVER" &&
                editor(
                    "resolverConfig",
                    "Recipient resolver configuration",
                    "Configuration accepted by the registered backend recipient resolver.",
                    "{}",
                )}

            {configuration.executionMode === "PUBLISH_EVENT" &&
                !configuration.eventPayloadResolverKey &&
                editor(
                    "eventPayload",
                    "Static event payload",
                    "The payload must satisfy the selected event definition schema.",
                    "{}",
                )}

            <NotificationField label="Condition resolver key">
                <input
                    className={notificationInputClass}
                    value={
                        configuration.conditionResolverKey ?? ""
                    }
                    onChange={(event) =>
                        onConfigurationChange({
                            ...configuration,

                            conditionResolverKey:
                                event.target.value || null,
                        })
                    }
                    placeholder="Optional registered condition resolver"
                />
            </NotificationField>

            {editor(
                "conditions",
                "Execution conditions",
                "Optional condition tree. A registered condition resolver is required when conditions are supplied.",
                "{}",
            )}

            {editor(
                "metadata",
                "Version metadata",
                "Optional structured metadata.",
                "{}",
            )}

            <NotificationField label="Change notes">
                <textarea
                    rows={3}
                    className={notificationInputClass}
                    value={configuration.changeNotes ?? ""}
                    onChange={(event) =>
                        onConfigurationChange({
                            ...configuration,

                            changeNotes:
                                event.target.value || null,
                        })
                    }
                />
            </NotificationField>
        </fieldset>
    );
}