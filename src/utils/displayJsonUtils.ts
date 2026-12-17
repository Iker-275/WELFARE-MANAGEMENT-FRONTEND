const UUID_PATTERN =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const EMBEDDED_UUID_PATTERN =
    /\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi;

const PRIVATE_FIELD_PATTERN =
    /^(password|passwordHash|accessToken|refreshToken|token|secret|clientSecret|apiKey|authorization|otp|otpCode|pin)$/i;

const INTERNAL_FIELD_PATTERN =
    /^(id|ids|uuid|uuids|.*Id|.*Ids|.*UUID|.*UUIDs)$/;

export function formatDisplayJson(
    value: unknown,
): string {
    try {
        return JSON.stringify(
            value ?? {},
            (key, currentValue) => {
                if (
                    PRIVATE_FIELD_PATTERN.test(key) ||
                    INTERNAL_FIELD_PATTERN.test(key) ||
                    UUID_PATTERN.test(key)
                ) {
                    return undefined;
                }

                if (
                    typeof currentValue === "string"
                ) {
                    return currentValue.replace(
                        EMBEDDED_UUID_PATTERN,
                        "[hidden]",
                    );
                }

                return currentValue;
            },
            2,
        ) ?? "{}";
    } catch {
        return "Details unavailable.";
    }
}