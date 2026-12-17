const UUID_PATTERN =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const EMBEDDED_UUID_PATTERN =
    /\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi;

export function isInternalIdentifier(
    value: unknown,
): boolean {
    return (
        typeof value === "string" &&
        UUID_PATTERN.test(value.trim())
    );
}

export function getDisplayValue(
    value: unknown,
    fallback = "—",
): string {
    if (typeof value === "number") {
        return Number.isFinite(value)
            ? String(value)
            : fallback;
    }

    if (typeof value !== "string") {
        return fallback;
    }

    const text = value.trim();

    if (!text || isInternalIdentifier(text)) {
        return fallback;
    }

    const sanitized = text
        .replace(EMBEDDED_UUID_PATTERN, "")
        .replace(/\(\s*\)/g, "")
        .replace(/\s{2,}/g, " ")
        .trim();

    return sanitized || fallback;
}

export function getFirstDisplayValue(
    values: unknown[],
    fallback = "—",
): string {
    for (const value of values) {
        const text = getDisplayValue(value, "");

        if (text) {
            return text;
        }
    }

    return fallback;
}

export function sanitizeDisplayMessage(
    message: unknown,
    fallback = "Unable to complete the request.",
): string {
    if (typeof message !== "string") {
        return fallback;
    }

    const sanitized = message
        .replace(
            EMBEDDED_UUID_PATTERN,
            "[internal reference]",
        )
        .trim();

    return sanitized || fallback;
}