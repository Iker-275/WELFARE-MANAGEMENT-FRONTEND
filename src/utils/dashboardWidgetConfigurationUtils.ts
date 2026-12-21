import type {
    DashboardDefinition,
    DashboardWidgetPayload,
} from "../types/DashboardAdminType";

const UUID_PATTERN =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const DATE_PATTERN =
    /^\d{4}-\d{2}-\d{2}$/;

const FORMAT_TYPES = new Set([
    "NUMBER",
    "CURRENCY",
    "PERCENTAGE",
    "DURATION",
    "TEXT",
    "DATE",
    "DATETIME",
]);
const PROVIDER_FORMAT_TYPES: Record<string, string> = {
    NUMBER: "NUMBER",
    MONEY: "CURRENCY",
    PERCENTAGE: "PERCENTAGE",
    DURATION: "DURATION",
};

const FILTER_ENUMS: Record<string, string[]> = {
    claimType: [
        "MEDICAL",
        "FUNERAL",
        "EMERGENCY",
        "EDUCATION",
        "OTHER",
    ],

    gender: [
        "MALE",
        "FEMALE",
        "OTHER",
        "PREFER_NOT_TO_SAY",
    ],

    channel: [
        "EMAIL",
        "SMS",
        "PUSH",
        "SYSTEM",
    ],
};

function validDate(value: unknown): boolean {
    if (
        typeof value !== "string" ||
        !DATE_PATTERN.test(value)
    ) {
        return false;
    }

    const date =
        new Date(`${value}T00:00:00.000Z`);

    return (
        Number.isFinite(date.getTime()) &&
        date.toISOString().slice(0, 10) === value
    );
}

function validTimezone(
    value: unknown,
): boolean {
    if (
        typeof value !== "string" ||
        !value.trim()
    ) {
        return false;
    }

    try {
        new Intl.DateTimeFormat(
            "en",
            {
                timeZone: value,
            },
        );

        return true;

    } catch {
        return false;
    }
}

export function validateWidgetConfiguration(
    widget: DashboardWidgetPayload,
    definition: DashboardDefinition,
): string | null {

    const filterConfig =
        widget.filterConfig ?? {};

    const enabled =
        new Set<string>(
            filterConfig.enabledFilters ?? [],
        );

    const supported =
        new Set<string>(
            definition.supportedFilters,
        );

    const defaults =
        filterConfig.defaults ?? {};

    for (const key of enabled) {
        if (!supported.has(key)) {
            return `Unsupported filter ${key} for ${widget.title}.`;
        }
    }

    for (
        const [key, value]
        of Object.entries(defaults)
    ) {
        if (!supported.has(key)) {
            return `Unsupported default filter ${key} for ${widget.title}.`;
        }

        if (!enabled.has(key)) {
            return `Enable ${key} before assigning its default value.`;
        }

        if (
            key.endsWith("Id") &&
            (
                typeof value !== "string" ||
                !UUID_PATTERN.test(value)
            )
        ) {
            return `Invalid ${key} for ${widget.title}.`;
        }

        if (
            ["dateFrom", "dateTo"].includes(key) &&
            !validDate(value)
        ) {
            return `Invalid ${key} for ${widget.title}.`;
        }

        if (
            key === "timezone" &&
            !validTimezone(value)
        ) {
            return `Invalid timezone for ${widget.title}.`;
        }

        if (
            FILTER_ENUMS[key] &&
            !FILTER_ENUMS[key].includes(
                String(value),
            )
        ) {
            return `Invalid ${key} for ${widget.title}.`;
        }
    }

    if (
        Boolean(defaults.dateFrom) !==
        Boolean(defaults.dateTo)
    ) {
        return `Provide both date boundaries for ${widget.title}.`;
    }

    if (
        defaults.dateFrom &&
        defaults.dateTo &&
        defaults.dateFrom > defaults.dateTo
    ) {
        return `Invalid date range for ${widget.title}.`;
    }

    const format =
        widget.formatConfig ?? {};

    const expectedFormat =
        PROVIDER_FORMAT_TYPES[
        definition.resultType
        ] ?? "TEXT";

    if (
        format.type &&
        format.type !== expectedFormat
    ) {
        return (
            `${widget.title} requires ` +
            `${expectedFormat} formatting.`
        );
    }

    if (
        format.currency !== undefined &&
        expectedFormat !== "CURRENCY"
    ) {
        return (
            `Currency formatting is only valid ` +
            `for monetary widgets: ${widget.title}.`
        );
    }

    if (
        format.type &&
        !FORMAT_TYPES.has(format.type)
    ) {
        return `Invalid display format for ${widget.title}.`;
    }

    if (
        format.currency !== undefined &&
        !/^[A-Z]{3}$/.test(format.currency)
    ) {
        return `Invalid currency code for ${widget.title}.`;
    }

    if (
        format.decimalPlaces !== undefined &&
        (
            !Number.isInteger(format.decimalPlaces) ||
            format.decimalPlaces < 0 ||
            format.decimalPlaces > 6
        )
    ) {
        return `Invalid decimal places for ${widget.title}.`;
    }

    if (
        format.compact !== undefined &&
        typeof format.compact !== "boolean"
    ) {
        return `Invalid compact format for ${widget.title}.`;
    }

    return null;
}