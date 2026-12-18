function getDateParts(
    date: Date,
    timezone: string,
) {
    const formatter =
        new Intl.DateTimeFormat(
            "en-GB",
            {
                timeZone: timezone,
                year: "numeric",
                month: "2-digit",
                day: "2-digit",
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
                hourCycle: "h23",
            },
        );

    return Object.fromEntries(
        formatter
            .formatToParts(date)
            .filter(
                (part) =>
                    part.type !== "literal",
            )
            .map((part) => [
                part.type,
                part.value,
            ]),
    );
}

export function toMeetingLocalDateTime(
    value: string | null | undefined,
    timezone: string,
): string {
    if (!value) {
        return "";
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "";
    }

    const parts =
        getDateParts(date, timezone);

    return (
        `${parts.year}-${parts.month}-${parts.day}` +
        `T${parts.hour}:${parts.minute}`
    );
}

export function fromMeetingLocalDateTime(
    value: string,
    timezone: string,
): string {
    if (
        !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/
            .test(value)
    ) {
        throw new Error(
            "Enter a valid meeting date and time.",
        );
    }

    const target =
        new Date(`${value}:00Z`).getTime();

    if (!Number.isFinite(target)) {
        throw new Error(
            "Invalid meeting date.",
        );
    }

    let candidate = target;

    for (let attempt = 0; attempt < 4; attempt++) {
        const parts = getDateParts(
            new Date(candidate),
            timezone,
        );

        const represented = Date.UTC(
            Number(parts.year),
            Number(parts.month) - 1,
            Number(parts.day),
            Number(parts.hour),
            Number(parts.minute),
            Number(parts.second),
        );

        const difference =
            target - represented;

        if (difference === 0) {
            break;
        }

        candidate += difference;
    }

    const result =
        new Date(candidate).toISOString();

    if (
        toMeetingLocalDateTime(
            result,
            timezone,
        ) !== value
    ) {
        throw new Error(
            "The selected time does not exist in this timezone.",
        );
    }

    return result;
}