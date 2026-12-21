import type {
    DashboardProviderData,
    DashboardWidgetFormat,
} from "../types/DashboardRuntimeType";

const LOCALE = "en-KE";

export function resolveDecimalPlaces(
    format: DashboardWidgetFormat,
    fallback = 2,
): number {
    const value =
        format.decimalPlaces ??
        format.decimals ??
        fallback;

    if (
        typeof value !== "number" ||
        !Number.isInteger(value)
    ) {
        return fallback;
    }

    return Math.max(
        0,
        Math.min(6, value),
    );
}

export function formatDashboardNumeric(
    value: number | string,
    format: DashboardWidgetFormat = {},
    fallbackDecimals = 2,
): string {
    if (
        typeof value === "string" &&
        !value.trim()
    ) {
        return "—";
    }

    const numeric = Number(value);

    if (!Number.isFinite(numeric)) {
        return "—";
    }

    const decimalPlaces =
        resolveDecimalPlaces(
            format,
            fallbackDecimals,
        );

    return new Intl.NumberFormat(
        LOCALE,
        {
            notation:
                format.compact
                    ? "compact"
                    : "standard",

            compactDisplay: "short",

            minimumFractionDigits:
                format.compact
                    ? 0
                    : decimalPlaces,

            maximumFractionDigits:
                decimalPlaces,
        },
    ).format(numeric);
}

export function formatDashboardCurrency(
    value: number | string,
    currency: string,
    format: DashboardWidgetFormat = {},
): string {
    const text = String(value).trim();

    if (!/^-?\d+(?:\.\d+)?$/.test(text)) {
        return "—";
    }

    const decimals =
        resolveDecimalPlaces(format, 2);

    if (format.compact) {
        const formatted =
            formatDashboardNumeric(
                text,
                format,
                2,
            );

        return formatted === "—"
            ? formatted
            : `${currency} ${formatted}`;
    }

    // Use integer arithmetic to avoid losing precision
    // when displaying large decimal monetary values.

    const negative =
        text.startsWith("-");

    const [whole, fraction = ""] =
        text.replace(/^-/, "").split(".");

    const paddedFraction =
        fraction.padEnd(
            decimals + 1,
            "0",
        );

    const retainedFraction =
        paddedFraction.slice(
            0,
            decimals,
        );

    const roundingDigit =
        Number(
            paddedFraction[decimals] ?? "0",
        );

    let scaled = BigInt(
        `${whole}${retainedFraction}`,
    );

    if (roundingDigit >= 5) {
        scaled += BigInt(1);
    }

    const digits =
        scaled.toString().padStart(
            decimals + 1,
            "0",
        );

    const wholePart =
        decimals === 0
            ? digits
            : digits.slice(0, -decimals);

    const fractionalPart =
        decimals === 0
            ? ""
            : digits.slice(-decimals);

    const groupedWhole =
        wholePart.replace(
            /\B(?=(\d{3})+(?!\d))/g,
            ",",
        );

    const sign =
        negative && scaled !== BigInt(0)
            ? "-"
            : "";

    return (
        `${sign}${currency} ${groupedWhole}` +
        (
            decimals > 0
                ? `.${fractionalPart}`
                : ""
        )
    );
}

export function formatDashboardElapsedTime(
    seconds: number,
    format: DashboardWidgetFormat = {},
): string {
    if (!Number.isFinite(seconds)) {
        return "—";
    }

    const absolute = Math.abs(seconds);

    let value = seconds;

    let unit = "sec";

    if (absolute >= 86400) {
        value = seconds / 86400;
        unit = "days";

    } else if (absolute >= 3600) {
        value = seconds / 3600;
        unit = "hrs";

    } else if (absolute >= 60) {
        value = seconds / 60;
        unit = "min";
    }

    const formatted =
        formatDashboardNumeric(
            value,
            format,
            unit === "sec" ? 0 : 1,
        );

    return `${formatted} ${unit}`;
}

export function formatDashboardDate(
    value: string | number,
    includeTime = false,
): string {
    const date = new Date(value);

    if (!Number.isFinite(date.getTime())) {
        return "—";
    }

    const options: Intl.DateTimeFormatOptions = {
        year: "numeric",
        month: "short",
        day: "numeric",
    };

    if (includeTime) {
        options.hour = "2-digit";
        options.minute = "2-digit";

    } else if (
        typeof value === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(value)
    ) {
        options.timeZone = "UTC";
    }

    return new Intl.DateTimeFormat(
        LOCALE,
        options,
    ).format(date);
}

export function formatDashboardDisplayValue(
    data: DashboardProviderData,
    format: DashboardWidgetFormat = {},
): string {
    const value = data.value;

    if (
        value === undefined ||
        value === null ||
        (
            typeof value === "string" &&
            !value.trim()
        )
    ) {
        return "—";
    }

    // Actual provider currency takes precedence.
    // Formatting must never imply currency conversion.

    if (
        data.unit === "CURRENCY" ||
        format.type === "CURRENCY"
    ) {
        return formatDashboardCurrency(
            value,

            data.currency ??
                format.currency ??
                "KES",

            format,
        );
    }

    if (
        data.unit === "PERCENTAGE" ||
        format.type === "PERCENTAGE"
    ) {
        const formatted =
            formatDashboardNumeric(
                value,
                {
                    ...format,
                    compact: false,
                },
            );

        return formatted === "—"
            ? formatted
            : `${formatted}%`;
    }

    if (
        data.unit === "SECONDS" ||
        format.type === "DURATION"
    ) {
        return formatDashboardElapsedTime(
            Number(value),
            format,
        );
    }

    if (format.type === "DATE") {
        return formatDashboardDate(value);
    }

    if (format.type === "DATETIME") {
        return formatDashboardDate(
            value,
            true,
        );
    }

    if (format.type === "TEXT") {
        return String(value);
    }

    if (!Number.isFinite(Number(value))) {
        return String(value);
    }

    const formatted =
        formatDashboardNumeric(
            value,
            format,
        );

    if (formatted === "—") {
        return formatted;
    }

    return (
        `${format.prefix ?? ""}` +
        formatted +
        `${format.suffix ?? ""}`
    );
}