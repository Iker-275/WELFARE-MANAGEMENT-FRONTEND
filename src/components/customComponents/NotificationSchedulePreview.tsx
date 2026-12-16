import { useState } from "react";

import notificationScheduleService from
    "../../api/NotificationScheduleApi";

import {
    useNotificationConfigurationResource,
} from "../../hooks/useNotificationConfigurationResource";

import type {
    NotificationSchedulePreview as Preview,
} from "../../types/NotificationScheduleType";

import {
    NotificationField,
    NotificationFeedback,
    notificationInputClass,
    notificationButtonClass,
} from "./NotificationSharedComponents";

import {
    formatScheduleDate,
} from "../../utils/notificationScheduleUtils";

interface Props {
    scheduleId: string;

    versionId?: string;
}

export default function NotificationSchedulePreview({
    scheduleId,
    versionId,
}: Props) {
    const {
        data,
        loading,
        error,
        load,
        reset,
    } = useNotificationConfigurationResource<Preview>();

    const [limit, setLimit] = useState(10);

    const [from, setFrom] = useState("");

    const [inclusive, setInclusive] = useState(false);

    const [validationError, setValidationError] =
        useState<string | null>(null);

    async function generatePreview() {
        setValidationError(null);

        if (
            !Number.isInteger(limit) ||
            limit < 1 ||
            limit > 100
        ) {
            setValidationError(
                "Enter a preview limit between 1 and 100.",
            );

            return;
        }

        let referenceTime: string | undefined;

        if (from.trim()) {
            if (!/(?:Z|[+-]\d{2}:\d{2})$/i.test(from)) {
                setValidationError(
                    "Reference time must include an explicit UTC offset.",
                );

                return;
            }

            const date = new Date(from);

            if (Number.isNaN(date.getTime())) {
                setValidationError(
                    "Enter a valid reference timestamp.",
                );

                return;
            }

            referenceTime = date.toISOString();
        }

        await load(() =>
            notificationScheduleService.preview(
                scheduleId,
                {
                    versionId,

                    from: referenceTime,

                    limit,

                    inclusive,
                },
            ),
        );
    }

    return (
        <div className="space-y-5">
            <div className="rounded-xl bg-blue-50 p-4 text-sm text-blue-700 dark:bg-blue-500/10 dark:text-blue-300">
                This preview simulates recurrence configuration.
                It does not generate executions or send notifications.
                Save any configuration changes before generating a preview.
            </div>

            <NotificationFeedback
                error={validationError || error}
            />

            <div className="grid gap-4 md:grid-cols-2">
                <NotificationField label="Reference timestamp">
                    <input
                        className={notificationInputClass}
                        value={from}
                        disabled={loading}
                        placeholder="Optional ISO timestamp"
                        onChange={(event) => {
                            setFrom(event.target.value);
                            reset();
                        }}
                    />
                </NotificationField>

                <NotificationField label="Number of occurrences">
                    <input
                        type="number"
                        min={1}
                        max={100}
                        className={notificationInputClass}
                        value={limit}
                        disabled={loading}
                        onChange={(event) => {
                            setLimit(Number(event.target.value));
                            reset();
                        }}
                    />
                </NotificationField>
            </div>

            <label className="flex items-center gap-2 text-sm dark:text-gray-300">
                <input
                    type="checkbox"
                    checked={inclusive}
                    disabled={loading}
                    onChange={(event) => {
                        setInclusive(event.target.checked);
                        reset();
                    }}
                />

                Include an occurrence at the reference timestamp
            </label>

            <button
                type="button"
                disabled={loading}
                className={notificationButtonClass}
                onClick={() => void generatePreview()}
            >
                {loading
                    ? "Generating preview..."
                    : "Generate recurrence preview"}
            </button>

            {data && (
                <div className="space-y-4">
                    <div className="grid gap-4 rounded-xl border border-gray-200 p-4 text-sm dark:border-gray-800 dark:text-gray-300 md:grid-cols-2">
                        <div>
                            <p className="text-xs text-gray-500">
                                Time zone
                            </p>

                            {data.timezone}
                        </div>

                        <div>
                            <p className="text-xs text-gray-500">
                                Version status
                            </p>

                            {data.versionStatus}
                        </div>

                        <div>
                            <p className="text-xs text-gray-500">
                                Reference time
                            </p>

                            {formatScheduleDate(
                                data.referenceTime,
                                data.timezone,
                            )}
                        </div>

                        <div>
                            <p className="text-xs text-gray-500">
                                Returned occurrences
                            </p>

                            {data.occurrences.length}
                        </div>
                    </div>

                    {!data.occurrences.length && (
                        <p className="text-sm text-gray-500">
                            No occurrences returned for this configuration.
                        </p>
                    )}

                    {data.occurrences.map((occurrence, index) => (
                        <div
                            key={index}
                            className="rounded-lg border border-gray-200 p-4 dark:border-gray-800"
                        >
                            <p className="mb-2 text-sm font-medium dark:text-white">
                                Preview occurrence {index + 1}
                            </p>

                            <pre className="overflow-auto whitespace-pre-wrap text-xs dark:text-gray-300">
                                {JSON.stringify(
                                    occurrence,
                                    null,
                                    2,
                                )}
                            </pre>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}