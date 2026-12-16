import type {
    NotificationResponse,
    NotificationPagination,
} from "../types/NotificationType";

import type {
    ConfigurationObject,
    ConfigurationJson,
    ConfigurationPagination,
    CreateTriggerVersionDto,
    NotificationTriggerVersion,
} from "../types/NotificationTriggerType";

export function unwrapConfiguration<T>(
    response: NotificationResponse<T>,
): T {
    if (!response.success) {
        throw new Error(response.message);
    }

    return response.data;
}

export function configurationPagination(
    pagination: ConfigurationPagination,
): NotificationPagination {
    return {
        ...pagination,

        hasNext:
            pagination.page < pagination.totalPages,

        hasPrevious:
            pagination.page > 1,
    };
}

export function emptyConfigurationPagination(
    limit = 20,
): NotificationPagination {
    return {
        page: 1,
        limit,
        total: 0,
        totalPages: 0,
        hasNext: false,
        hasPrevious: false,
    };
}

export function formatConfigurationJson(
    value: unknown,
): string {
    return JSON.stringify(value ?? {}, null, 2);
}

// ======================================================
// SAFE JSON INPUT
// ======================================================

const forbiddenKeys = new Set([
    "__proto__",
    "prototype",
    "constructor",
]);

function validateJsonValue(
    value: unknown,
): asserts value is ConfigurationJson {
    if (
        value === null ||
        typeof value === "string" ||
        typeof value === "boolean"
    ) {
        return;
    }

    if (
        typeof value === "number" &&
        Number.isFinite(value)
    ) {
        return;
    }

    if (Array.isArray(value)) {
        value.forEach(validateJsonValue);

        return;
    }

    if (
        typeof value === "object" &&
        value !== null
    ) {
        for (const [key, child] of Object.entries(value)) {
            if (forbiddenKeys.has(key)) {
                throw new Error(
                    `Unsupported JSON property: ${key}`,
                );
            }

            validateJsonValue(child);
        }

        return;
    }

    throw new Error("Invalid JSON value.");
}

export function parseConfigurationObject(
    text: string,
    label: string,
): ConfigurationObject {
    let value: unknown;

    try {
        value = JSON.parse(text);
    } catch {
        throw new Error(`${label} contains invalid JSON.`);
    }

    if (
        !value ||
        typeof value !== "object" ||
        Array.isArray(value)
    ) {
        throw new Error(
            `${label} must be a JSON object.`,
        );
    }

    validateJsonValue(value);

    return value as ConfigurationObject;
}

export function parseOptionalConfigurationObject(
    text: string,
    label: string,
): ConfigurationObject | null {
    if (!text.trim() || text.trim() === "null") {
        return null;
    }

    return parseConfigurationObject(text, label);
}

export function isConfigurationPath(
    path: string,
): boolean {
    return (
        /^[A-Za-z_][A-Za-z0-9_]*(\.[A-Za-z_][A-Za-z0-9_]*)*$/.test(
            path,
        ) &&
        !path.split(".").some(
            (segment) => forbiddenKeys.has(segment),
        )
    );
}

// ======================================================
// VERSION CONFIGURATION
// ======================================================

export function getTriggerVersionPayload(
    version: NotificationTriggerVersion,
): CreateTriggerVersionDto {
    return {
        templateId: version.templateId,
        templateVersionId: version.templateVersionId,
        templateSelection: version.templateSelection,

        channels: [...version.channels],

        recipientStrategy: version.recipientStrategy,
        recipientConfig: version.recipientConfig,

        conditions: version.conditions,
        variableMappings: version.variableMappings,

        priority: version.priority,

        executionOrder: version.executionOrder,
        delaySeconds: version.delaySeconds,

        changeNotes: version.changeNotes,
        metadata: version.metadata,
    };
}

export function validateTriggerVersionPayload(
    payload: CreateTriggerVersionDto,
): void {
    if (!payload.templateId) {
        throw new Error("Select a notification template.");
    }

    if (
        payload.templateSelection === "FIXED_VERSION" &&
        !payload.templateVersionId
    ) {
        throw new Error("Select a fixed template version.");
    }

    if (
        payload.templateSelection === "LATEST_PUBLISHED" &&
        payload.templateVersionId != null
    ) {
        throw new Error(
            "Latest published selection cannot contain a fixed version ID.",
        );
    }

    if (!payload.channels.length) {
        throw new Error(
            "Select at least one delivery channel.",
        );
    }

    const order = payload.executionOrder ?? 100;

    if (
        !Number.isInteger(order) ||
        order < 1 ||
        order > 10000
    ) {
        throw new Error(
            "Execution order must be between 1 and 10000.",
        );
    }

    const delay = payload.delaySeconds ?? 0;

    if (
        !Number.isInteger(delay) ||
        delay < 0 ||
        delay > 2592000
    ) {
        throw new Error(
            "Delay must be between 0 and 2592000 seconds.",
        );
    }

    for (const [key, mapping] of Object.entries(
        payload.variableMappings ?? {},
    )) {
        if (
            mapping.source === "EVENT" &&
            !isConfigurationPath(mapping.path)
        ) {
            throw new Error(
                `Invalid event path for variable ${key}.`,
            );
        }
    }
}