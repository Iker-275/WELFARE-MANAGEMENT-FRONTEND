import type {
    NotificationScheduleVersion,
    NotificationScheduleVersionConfiguration,
    NotificationScheduleExecutionMode,
    NotificationScheduleFrequency,
    NotificationScheduleRecurrenceConfig,
    ScheduleJsonObject,
} from "../types/NotificationScheduleType";

import {
    SCHEDULE_DEFAULTS,
    SCHEDULE_LIMITS,
} from "../constants/NotificationScheduleConstants";

export function createScheduleVersionConfiguration():
    NotificationScheduleVersionConfiguration {
    return {
        executionMode: "CUSTOM_NOTIFICATION",

        frequency: "ONCE",

        interval: SCHEDULE_DEFAULTS.INTERVAL,

        timezone: SCHEDULE_DEFAULTS.TIMEZONE,

        startsAt: new Date(
            Date.now() + 3600000,
        ).toISOString(),

        endsAt: null,

        maxOccurrences: null,

        recurrenceRule: null,

        recurrenceConfig: null,

        misfirePolicy:
            SCHEDULE_DEFAULTS.MISFIRE_POLICY,

        misfireGraceSeconds:
            SCHEDULE_DEFAULTS.MISFIRE_GRACE_SECONDS,

        maxCatchUpOccurrences:
            SCHEDULE_DEFAULTS.MAX_CATCH_UP_OCCURRENCES,

        overlapPolicy:
            SCHEDULE_DEFAULTS.OVERLAP_POLICY,

        priority: SCHEDULE_DEFAULTS.PRIORITY,

        notificationType: "REMINDER",

        title: "",

        message: "",

        channels: ["SYSTEM"],

        channelConfig: null,

        recipientStrategy: "AUDIENCE",

        recipientConfig: {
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
        },

        templateId: null,

        templateVersionId: null,

        templateSelection: null,

        templateVariables: null,

        eventDefinitionId: null,

        eventPayload: null,

        eventPayloadResolverKey: null,

        conditions: null,

        conditionResolverKey: null,

        maxExecutionAttempts:
            SCHEDULE_DEFAULTS.MAX_EXECUTION_ATTEMPTS,

        executionTimeoutSeconds:
            SCHEDULE_DEFAULTS.EXECUTION_TIMEOUT_SECONDS,

        changeNotes: null,

        metadata: null,
    };
}

export function extractScheduleVersionConfiguration(
    version: NotificationScheduleVersion,
): NotificationScheduleVersionConfiguration {
    return {
        executionMode: version.executionMode,

        frequency: version.frequency,

        interval: version.interval,

        timezone: version.timezone,

        startsAt: version.startsAt,

        endsAt: version.endsAt,

        maxOccurrences: version.maxOccurrences,

        recurrenceRule: version.recurrenceRule,

        recurrenceConfig: version.recurrenceConfig,

        misfirePolicy: version.misfirePolicy,

        misfireGraceSeconds: version.misfireGraceSeconds,

        maxCatchUpOccurrences:
            version.maxCatchUpOccurrences,

        overlapPolicy: version.overlapPolicy,

        priority: version.priority,

        notificationType: version.notificationType,

        title: version.title,

        message: version.message,

        channels: version.channels,

        channelConfig: version.channelConfig,

        recipientStrategy: version.recipientStrategy,

        recipientConfig: version.recipientConfig,

        templateId: version.templateId,

        templateVersionId: version.templateVersionId,

        templateSelection: version.templateSelection,

        templateVariables: version.templateVariables,

        eventDefinitionId: version.eventDefinitionId,

        eventPayload: version.eventPayload,

        eventPayloadResolverKey:
            version.eventPayloadResolverKey,

        conditions: version.conditions,

        conditionResolverKey:
            version.conditionResolverKey,

        maxExecutionAttempts:
            version.maxExecutionAttempts,

        executionTimeoutSeconds:
            version.executionTimeoutSeconds,

        changeNotes: version.changeNotes,

        metadata: version.metadata,
    };
}

export function isCalendarFrequency(
    frequency: NotificationScheduleFrequency,
): boolean {
    return [
        "DAILY",
        "WEEKLY",
        "MONTHLY",
        "YEARLY",
    ].includes(frequency);
}

export function createRecurrenceConfiguration(
    frequency: NotificationScheduleFrequency,
): NotificationScheduleRecurrenceConfig | null {
    if (!isCalendarFrequency(frequency)) {
        return null;
    }

    const configuration:
        NotificationScheduleRecurrenceConfig = {
            dstGapPolicy: "SKIP",

            dstOverlapPolicy: "EARLIER",
        };

    if (frequency === "WEEKLY") {
        configuration.weekdays = ["MONDAY"];
    }

    if (
        frequency === "MONTHLY" ||
        frequency === "YEARLY"
    ) {
        configuration.monthDay = 1;

        configuration.monthDayPolicy = "SKIP";
    }

    if (frequency === "YEARLY") {
        configuration.month = 1;
    }

    return configuration;
}

export function changeScheduleFrequency(
    configuration: NotificationScheduleVersionConfiguration,
    frequency: NotificationScheduleFrequency,
): NotificationScheduleVersionConfiguration {
    return {
        ...configuration,

        frequency,

        interval: 1,

        recurrenceRule: null,

        recurrenceConfig:
            createRecurrenceConfiguration(frequency),

        maxOccurrences:
            frequency === "ONCE"
                ? null
                : configuration.maxOccurrences,
    };
}

export function changeScheduleExecutionMode(
    configuration: NotificationScheduleVersionConfiguration,
    executionMode: NotificationScheduleExecutionMode,
): NotificationScheduleVersionConfiguration {
    const defaults =
        createScheduleVersionConfiguration();

    const updated:
        NotificationScheduleVersionConfiguration = {
            ...configuration,

            executionMode,

            notificationType: null,

            title: null,

            message: null,

            channels: [],

            channelConfig: null,

            recipientStrategy: null,

            recipientConfig: null,

            templateId: null,

            templateVersionId: null,

            templateSelection: null,

            templateVariables: null,

            eventDefinitionId: null,

            eventPayload: null,

            eventPayloadResolverKey: null,
        };

    if (executionMode === "PUBLISH_EVENT") {
        return {
            ...updated,

            eventPayload: {},
        };
    }

    updated.channels = ["SYSTEM"];

    updated.recipientStrategy =
        configuration.recipientStrategy ??
        defaults.recipientStrategy;

    updated.recipientConfig =
        configuration.recipientConfig ??
        defaults.recipientConfig;

    if (executionMode === "CUSTOM_NOTIFICATION") {
        return {
            ...updated,

            notificationType: "REMINDER",

            title: "",

            message: "",
        };
    }

    return {
        ...updated,

        templateSelection: "LATEST_PUBLISHED",

        templateVariables: {},
    };
}

export function parseScheduleJsonObject(
    value: string,
    label: string,
): ScheduleJsonObject {
    let parsed: unknown;

    try {
        parsed = JSON.parse(value);
    } catch {
        throw new Error(
            `${label} must contain valid JSON.`,
        );
    }

    if (
        parsed === null ||
        typeof parsed !== "object" ||
        Array.isArray(parsed)
    ) {
        throw new Error(
            `${label} must be a JSON object.`,
        );
    }

    return parsed as ScheduleJsonObject;
}

export function parseOptionalScheduleJsonObject(
    value: string,
    label: string,
): ScheduleJsonObject | null {
    if (!value.trim()) {
        return null;
    }

    return parseScheduleJsonObject(value, label);
}

export function assertScheduleInteger(
    value: number | undefined,
    minimum: number,
    maximum: number,
    label: string,
): void {
    if (
        value === undefined ||
        !Number.isSafeInteger(value) ||
        value < minimum ||
        value > maximum
    ) {
        throw new Error(
            `${label} must be an integer between ${minimum} and ${maximum}.`,
        );
    }
}

export function validateScheduleTiming(
    configuration: NotificationScheduleVersionConfiguration,
): void {
    const startsAt = new Date(
        configuration.startsAt,
    );

    if (Number.isNaN(startsAt.getTime())) {
        throw new Error(
            "A valid start date is required.",
        );
    }

    if (configuration.endsAt) {
        const endsAt = new Date(
            configuration.endsAt,
        );

        if (
            Number.isNaN(endsAt.getTime()) ||
            endsAt.getTime() < startsAt.getTime()
        ) {
            throw new Error(
                "End date cannot precede the start date.",
            );
        }
    }

    try {
        new Intl.DateTimeFormat("en-KE", {
            timeZone:
                configuration.timezone ??
                SCHEDULE_DEFAULTS.TIMEZONE,
        }).format(startsAt);
    } catch {
        throw new Error(
            "Enter a valid IANA time zone.",
        );
    }

    assertScheduleInteger(
        configuration.interval ?? 1,
        1,
        SCHEDULE_LIMITS.MAX_INTERVAL,
        "Recurrence interval",
    );

    if (configuration.maxOccurrences != null) {
        assertScheduleInteger(
            configuration.maxOccurrences,
            1,
            SCHEDULE_LIMITS.MAX_OCCURRENCES,
            "Maximum occurrences",
        );
    }

    if (
        configuration.frequency === "CUSTOM" &&
        !configuration.recurrenceRule?.trim()
    ) {
        throw new Error(
            "A custom recurrence rule is required.",
        );
    }

    const recurrence =
        configuration.recurrenceConfig;

    if (
        configuration.frequency === "WEEKLY" &&
        recurrence?.weekdays &&
        !recurrence.weekdays.length
    ) {
        throw new Error(
            "Select at least one weekday.",
        );
    }

    if (recurrence?.monthDay !== undefined) {
        assertScheduleInteger(
            recurrence.monthDay,
            1,
            31,
            "Day of month",
        );
    }

    if (recurrence?.month !== undefined) {
        assertScheduleInteger(
            recurrence.month,
            1,
            12,
            "Month",
        );
    }
}

export function validateSchedulePolicies(
    configuration: NotificationScheduleVersionConfiguration,
): void {
    assertScheduleInteger(
        configuration.misfireGraceSeconds ??
            SCHEDULE_DEFAULTS.MISFIRE_GRACE_SECONDS,

        0,

        SCHEDULE_LIMITS.MAX_MISFIRE_GRACE_SECONDS,

        "Misfire grace period",
    );

    assertScheduleInteger(
        configuration.maxCatchUpOccurrences ??
            SCHEDULE_DEFAULTS.MAX_CATCH_UP_OCCURRENCES,

        1,

        SCHEDULE_LIMITS.MAX_CATCH_UP_OCCURRENCES,

        "Maximum catch-up occurrences",
    );

    assertScheduleInteger(
        configuration.maxExecutionAttempts ??
            SCHEDULE_DEFAULTS.MAX_EXECUTION_ATTEMPTS,

        1,

        SCHEDULE_LIMITS.MAX_EXECUTION_ATTEMPTS,

        "Maximum execution attempts",
    );

    assertScheduleInteger(
        configuration.executionTimeoutSeconds ??
            SCHEDULE_DEFAULTS.EXECUTION_TIMEOUT_SECONDS,

        SCHEDULE_LIMITS.MIN_EXECUTION_TIMEOUT_SECONDS,

        SCHEDULE_LIMITS.MAX_EXECUTION_TIMEOUT_SECONDS,

        "Execution timeout",
    );
}