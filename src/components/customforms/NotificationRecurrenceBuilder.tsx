import type {
    NotificationScheduleVersionConfiguration,
    NotificationScheduleFrequency,
    NotificationScheduleRecurrenceConfig,
    NotificationScheduleWeekday,
} from "../../types/NotificationScheduleType";

import {
    SCHEDULE_FREQUENCIES,
    SCHEDULE_WEEKDAYS,
    SCHEDULE_MONTHS,
    SCHEDULE_LIMITS,
    SCHEDULE_DEFAULTS,
} from "../../constants/NotificationScheduleConstants";

import {
    changeScheduleFrequency,
    isCalendarFrequency,
} from "../../utils/notificationScheduleConfigurationUtils";

import {
    formatScheduleDate,
    formatScheduleEnum,
} from "../../utils/notificationScheduleUtils";

import {
    NotificationField,
    notificationInputClass,
} from "../customComponents/NotificationSharedComponents";

interface Props {
    value: NotificationScheduleVersionConfiguration;

    onChange: (
        value: NotificationScheduleVersionConfiguration,
    ) => void;

    disabled?: boolean;
}

export default function NotificationRecurrenceBuilder({
    value,
    onChange,
    disabled = false,
}: Props) {
    const frequency = value.frequency;

    const recurrence =
        value.recurrenceConfig ?? {};

    const calendar =
        isCalendarFrequency(frequency);

    const monthly =
        frequency === "MONTHLY" ||
        frequency === "YEARLY";

    function update<
        K extends keyof NotificationScheduleVersionConfiguration,
    >(
        key: K,
        next: NotificationScheduleVersionConfiguration[K],
    ) {
        onChange({
            ...value,

            [key]: next,
        });
    }

    function updateRecurrence<
        K extends keyof NotificationScheduleRecurrenceConfig,
    >(
        key: K,
        next: NotificationScheduleRecurrenceConfig[K],
    ) {
        update("recurrenceConfig", {
            ...recurrence,

            [key]: next,
        });
    }

    function toggleWeekday(
        weekday: NotificationScheduleWeekday,
    ) {
        const weekdays =
            recurrence.weekdays ?? [];

        updateRecurrence(
            "weekdays",

            weekdays.includes(weekday)
                ? weekdays.filter(
                    (item) => item !== weekday,
                )
                : [...weekdays, weekday],
        );
    }

    return (
        <fieldset
            disabled={disabled}
            className="space-y-5"
        >
            <div className="grid gap-4 md:grid-cols-2">
                <NotificationField
                    label="Recurrence frequency"
                    required
                >
                    <select
                        className={notificationInputClass}
                        value={frequency}
                        onChange={(event) =>
                            onChange(
                                changeScheduleFrequency(
                                    value,

                                    event.target.value as
                                        NotificationScheduleFrequency,
                                ),
                            )
                        }
                    >
                        {SCHEDULE_FREQUENCIES.map(
                            (item) => (
                                <option
                                    key={item}
                                    value={item}
                                >
                                    {formatScheduleEnum(item)}
                                </option>
                            ),
                        )}
                    </select>
                </NotificationField>

                {frequency !== "ONCE" &&
                    frequency !== "CUSTOM" && (
                        <NotificationField
                            label="Repeat interval"
                            required
                        >
                            <input
                                type="number"
                                min={1}
                                max={SCHEDULE_LIMITS.MAX_INTERVAL}
                                className={notificationInputClass}
                                value={value.interval ?? 1}
                                onChange={(event) =>
                                    update(
                                        "interval",

                                        Number(
                                            event.target.value,
                                        ),
                                    )
                                }
                            />
                        </NotificationField>
                    )}
            </div>

            <NotificationField
                label="Schedule time zone"
                required
            >
                <input
                    required
                    list="notification-schedule-timezones"
                    className={notificationInputClass}
                    value={
                        value.timezone ??
                        SCHEDULE_DEFAULTS.TIMEZONE
                    }
                    onChange={(event) =>
                        update(
                            "timezone",
                            event.target.value,
                        )
                    }
                />

                <datalist id="notification-schedule-timezones">
                    {[
                        "Africa/Nairobi",
                        "Africa/Mogadishu",
                        "Africa/Kampala",
                        "Africa/Dar_es_Salaam",
                        "Africa/Johannesburg",
                        "Europe/London",
                        "Europe/Stockholm",
                        "Asia/Dubai",
                        "America/New_York",
                        "UTC",
                    ].map((timezone) => (
                        <option
                            key={timezone}
                            value={timezone}
                        />
                    ))}
                </datalist>

                <p className="mt-1 text-xs text-gray-500">
                    Enter an IANA time zone. Calendar recurrence
                    calculations use this time zone.
                </p>
            </NotificationField>

            <div className="grid gap-4 md:grid-cols-2">
                <NotificationField
                    label="Start date and time"
                    required
                >
                    <input
                        required
                        className={notificationInputClass}
                        value={value.startsAt}
                        onChange={(event) =>
                            update(
                                "startsAt",
                                event.target.value,
                            )
                        }
                        placeholder="2027-01-01T08:00:00+03:00"
                    />

                    <p className="mt-1 text-xs text-gray-500">
                        ISO timestamp with UTC offset or Z.
                    </p>
                </NotificationField>

                <NotificationField label="End date and time">
                    <input
                        className={notificationInputClass}
                        value={value.endsAt ?? ""}
                        onChange={(event) =>
                            update(
                                "endsAt",

                                event.target.value || null,
                            )
                        }
                        placeholder="Optional ISO timestamp"
                    />
                </NotificationField>
            </div>

            {frequency !== "ONCE" && (
                <NotificationField label="Maximum occurrences">
                    <input
                        type="number"
                        min={1}
                        max={SCHEDULE_LIMITS.MAX_OCCURRENCES}
                        className={notificationInputClass}
                        value={value.maxOccurrences ?? ""}
                        onChange={(event) =>
                            update(
                                "maxOccurrences",

                                event.target.value === ""
                                    ? null
                                    : Number(
                                        event.target.value,
                                    ),
                            )
                        }
                        placeholder="No configured occurrence limit"
                    />
                </NotificationField>
            )}

            {frequency === "WEEKLY" && (
                <NotificationField
                    label="Repeat on weekdays"
                    required
                >
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                        {SCHEDULE_WEEKDAYS.map((weekday) => (
                            <label
                                key={weekday}
                                className="flex items-center gap-2 rounded-lg border border-gray-200 p-3 text-sm dark:border-gray-800 dark:text-gray-300"
                            >
                                <input
                                    type="checkbox"
                                    checked={
                                        recurrence.weekdays?.includes(
                                            weekday,
                                        ) ?? false
                                    }
                                    onChange={() =>
                                        toggleWeekday(weekday)
                                    }
                                />

                                {formatScheduleEnum(weekday)}
                            </label>
                        ))}
                    </div>
                </NotificationField>
            )}

            {frequency === "YEARLY" && (
                <NotificationField label="Month" required>
                    <select
                        className={notificationInputClass}
                        value={recurrence.month ?? 1}
                        onChange={(event) =>
                            updateRecurrence(
                                "month",

                                Number(event.target.value),
                            )
                        }
                    >
                        {SCHEDULE_MONTHS.map(
                            (month, index) => (
                                <option
                                    key={month}
                                    value={index + 1}
                                >
                                    {month}
                                </option>
                            ),
                        )}
                    </select>
                </NotificationField>
            )}

            {monthly && (
                <div className="grid gap-4 md:grid-cols-2">
                    <NotificationField
                        label="Day of month"
                        required
                    >
                        <input
                            type="number"
                            min={1}
                            max={31}
                            className={notificationInputClass}
                            value={recurrence.monthDay ?? 1}
                            onChange={(event) =>
                                updateRecurrence(
                                    "monthDay",

                                    Number(event.target.value),
                                )
                            }
                        />
                    </NotificationField>

                    <NotificationField label="Missing day policy">
                        <select
                            className={notificationInputClass}
                            value={
                                recurrence.monthDayPolicy ??
                                "SKIP"
                            }
                            onChange={(event) =>
                                updateRecurrence(
                                    "monthDayPolicy",

                                    event.target.value as
                                        "SKIP" | "LAST_DAY",
                                )
                            }
                        >
                            <option value="SKIP">
                                Skip month
                            </option>

                            <option value="LAST_DAY">
                                Use last day of month
                            </option>
                        </select>
                    </NotificationField>
                </div>
            )}

            {calendar && (
                <div className="grid gap-4 md:grid-cols-2">
                    <NotificationField label="Daylight-saving gap">
                        <select
                            className={notificationInputClass}
                            value={
                                recurrence.dstGapPolicy ??
                                "SKIP"
                            }
                            onChange={(event) =>
                                updateRecurrence(
                                    "dstGapPolicy",

                                    event.target.value as
                                        "SKIP" | "SHIFT_FORWARD",
                                )
                            }
                        >
                            <option value="SKIP">
                                Skip nonexistent local time
                            </option>

                            <option value="SHIFT_FORWARD">
                                Shift forward
                            </option>
                        </select>
                    </NotificationField>

                    <NotificationField label="Daylight-saving overlap">
                        <select
                            className={notificationInputClass}
                            value={
                                recurrence.dstOverlapPolicy ??
                                "EARLIER"
                            }
                            onChange={(event) =>
                                updateRecurrence(
                                    "dstOverlapPolicy",

                                    event.target.value as
                                        "EARLIER" | "LATER",
                                )
                            }
                        >
                            <option value="EARLIER">
                                Earlier occurrence
                            </option>

                            <option value="LATER">
                                Later occurrence
                            </option>
                        </select>
                    </NotificationField>
                </div>
            )}

            {frequency === "CUSTOM" && (
                <NotificationField
                    label="Custom recurrence rule"
                    required
                >
                    <textarea
                        rows={4}
                        required
                        className={notificationInputClass}
                        value={value.recurrenceRule ?? ""}
                        onChange={(event) =>
                            update(
                                "recurrenceRule",

                                event.target.value || null,
                            )
                        }
                    />

                    <p className="mt-1 text-xs text-gray-500">
                        The backend validates the supported
                        custom recurrence rule syntax.
                    </p>
                </NotificationField>
            )}

            <div className="space-y-2 rounded-xl bg-gray-50 p-4 dark:bg-white/[0.03]">
                <h4 className="font-medium text-gray-800 dark:text-white">
                    Recurrence summary
                </h4>

                <p className="text-sm text-gray-600 dark:text-gray-300">
                    Frequency: {formatScheduleEnum(frequency)}
                </p>

                <p className="text-sm text-gray-600 dark:text-gray-300">
                    Starts:{" "}
                    {formatScheduleDate(
                        value.startsAt,
                        value.timezone,
                    )}
                </p>

                <p className="text-sm text-gray-600 dark:text-gray-300">
                    Time zone: {value.timezone}
                </p>

                <p className="text-xs text-gray-500">
                    The backend occurrence preview is authoritative.
                    This summary does not calculate future occurrences.
                </p>
            </div>
        </fieldset>
    );
}