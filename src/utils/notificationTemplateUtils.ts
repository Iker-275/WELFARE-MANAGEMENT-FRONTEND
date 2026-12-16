import type {
    NotificationTemplateVersion,
    NotificationTemplateVariable,
    TemplateVersionStatus,
    TemplateScalar,
} from "../types/NotificationTemplateType";

export function canEditTemplateVersion(
    status: TemplateVersionStatus,
): boolean {
    return status === "DRAFT";
}

export function canPublishTemplateVersion(
    status: TemplateVersionStatus,
): boolean {
    return status === "DRAFT";
}

export function canRetireTemplateVersion(
    status: TemplateVersionStatus,
    templateIsActive: boolean,
): boolean {
    return status === "PUBLISHED" && !templateIsActive;
}

export function extractTemplatePlaceholders(
    content: string,
): string[] {
    const expression =
        /\{\{\s*([A-Za-z][A-Za-z0-9_]*)\s*\}\}/g;

    const keys = Array.from(
        content.matchAll(expression),
        (match) => match[1],
    );

    return [...new Set(keys)];
}

export function getVersionPlaceholders(
    version: NotificationTemplateVersion,
): string[] {
    const content = [
        version.title,
        version.message,
    ];

    for (const channel of version.channels) {
        if (!channel.isActive) continue;

        content.push(
            channel.title ?? "",
            channel.subject ?? "",
            channel.message,
            channel.htmlContent ?? "",
        );
    }

    return [
        ...new Set(
            content.flatMap(extractTemplatePlaceholders),
        ),
    ];
}

export function getUndefinedTemplateVariables(
    version: NotificationTemplateVersion,
): string[] {
    const configured = new Set(
        version.variables.map((variable) => variable.key),
    );

    return getVersionPlaceholders(version).filter(
        (key) => !configured.has(key),
    );
}

export function getActiveTemplateChannels(
    version: NotificationTemplateVersion,
) {
    return version.channels.filter(
        (channel) => channel.isActive,
    );
}

export function formatTemplateScalar(
    value: TemplateScalar | null | undefined,
): string {
    if (value === null || value === undefined) {
        return "";
    }

    return String(value);
}

export function formatVariableSource(
    variable: NotificationTemplateVariable,
): string {
    if (variable.source === "MANUAL") {
        return `Manual: ${variable.key}`;
    }

    return `${variable.source}: ${variable.sourcePath ?? "—"}`;
}

export function parseTemplateScalar(
    value: string,
): TemplateScalar {
    const parsed: unknown = JSON.parse(value);

    if (
        typeof parsed !== "string" &&
        typeof parsed !== "number" &&
        typeof parsed !== "boolean"
    ) {
        throw new Error(
            "Enter a JSON string, number or boolean.",
        );
    }

    if (
        typeof parsed === "number" &&
        !Number.isFinite(parsed)
    ) {
        throw new Error("Enter a finite number.");
    }

    return parsed;
}