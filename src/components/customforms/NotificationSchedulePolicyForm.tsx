
import type {
    NotificationScheduleVersionConfiguration,
    NotificationScheduleMisfirePolicy,
    NotificationScheduleOverlapPolicy,
} from "../../types/NotificationScheduleType";

import type {
    NotificationPriority,
} from "../../types/NotificationType";

import {
    SCHEDULE_MISFIRE_POLICIES,
    SCHEDULE_OVERLAP_POLICIES,
    SCHEDULE_DEFAULTS,
    SCHEDULE_LIMITS,
} from "../../constants/NotificationScheduleConstants";

import {
    NOTIFICATION_PRIORITIES,
} from "../../constants/NotificationConstants";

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

export default function NotificationSchedulePolicyForm({
    value,
    onChange,
    disabled = false,
}: Props) {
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

    const misfirePolicy =
        value.misfirePolicy ??
        SCHEDULE_DEFAULTS.MISFIRE_POLICY;

    return (
        <fieldset
            disabled={disabled}
            className="space-y-5"
        >
            <NotificationField label="Misfire policy">
                <div className="space-y-3">
                    {SCHEDULE_MISFIRE_POLICIES.map(
                        (policy) => (
                            <label
                                key={policy.value}
                                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 ${
                                    misfirePolicy === policy.value
                                        ? "border-brand-500"
                                        : "border-gray-200 dark:border-gray-800"
                                }`}
                            >
                                <input
                                    type="radio"
                                    name="schedule-misfire-policy"
                                    checked={
                                        misfirePolicy === policy.value
                                    }
                                    onChange={() =>
                                        update(
                                            "misfirePolicy",

                                            policy.value as
                                                NotificationScheduleMisfirePolicy,
                                        )
                                    }
                                />

                                <div>
                                    <p className="text-sm font-medium dark:text-white">
                                        {policy.label}
                                    </p>

                                    <p className="mt-1 text-xs text-gray-500">
                                        {policy.description}
                                    </p>
                                </div>
                            </label>
                        ),
                    )}
                </div>
            </NotificationField>

            <div className="grid gap-4 md:grid-cols-2">
                <NotificationField label="Misfire grace period (seconds)">
                    <input
                        type="number"
                        min={0}
                        max={
                            SCHEDULE_LIMITS.MAX_MISFIRE_GRACE_SECONDS
                        }
                        className={notificationInputClass}
                        value={
                            value.misfireGraceSeconds ??
                            SCHEDULE_DEFAULTS.MISFIRE_GRACE_SECONDS
                        }
                        onChange={(event) =>
                            update(
                                "misfireGraceSeconds",

                                Number(event.target.value),
                            )
                        }
                    />
                </NotificationField>

                <NotificationField label="Maximum catch-up occurrences">
                    <input
                        type="number"
                        min={1}
                        max={
                            SCHEDULE_LIMITS.MAX_CATCH_UP_OCCURRENCES
                        }
                        className={notificationInputClass}
                        value={
                            value.maxCatchUpOccurrences ??
                            SCHEDULE_DEFAULTS.MAX_CATCH_UP_OCCURRENCES
                        }
                        onChange={(event) =>
                            update(
                                "maxCatchUpOccurrences",

                                Number(event.target.value),
                            )
                        }
                    />
                </NotificationField>
            </div>

            <NotificationField label="Execution overlap policy">
                <select
                    className={notificationInputClass}
                    value={
                        value.overlapPolicy ??
                        SCHEDULE_DEFAULTS.OVERLAP_POLICY
                    }
                    onChange={(event) =>
                        update(
                            "overlapPolicy",

                            event.target.value as
                                NotificationScheduleOverlapPolicy,
                        )
                    }
                >
                    {SCHEDULE_OVERLAP_POLICIES.map(
                        (policy) => (
                            <option
                                key={policy.value}
                                value={policy.value}
                            >
                                {policy.label}
                            </option>
                        ),
                    )}
                </select>
            </NotificationField>

            <div className="grid gap-4 md:grid-cols-3">
                <NotificationField label="Priority">
                    <select
                        className={notificationInputClass}
                        value={
                            value.priority ??
                            SCHEDULE_DEFAULTS.PRIORITY
                        }
                        onChange={(event) =>
                            update(
                                "priority",

                                event.target.value as
                                    NotificationPriority,
                            )
                        }
                    >
                        {NOTIFICATION_PRIORITIES.map(
                            (priority) => (
                                <option
                                    key={priority}
                                    value={priority}
                                >
                                    {priority}
                                </option>
                            ),
                        )}
                    </select>
                </NotificationField>

                <NotificationField label="Maximum execution attempts">
                    <input
                        type="number"
                        min={1}
                        max={
                            SCHEDULE_LIMITS.MAX_EXECUTION_ATTEMPTS
                        }
                        className={notificationInputClass}
                        value={
                            value.maxExecutionAttempts ??
                            SCHEDULE_DEFAULTS.MAX_EXECUTION_ATTEMPTS
                        }
                        onChange={(event) =>
                            update(
                                "maxExecutionAttempts",

                                Number(event.target.value),
                            )
                        }
                    />
                </NotificationField>

                <NotificationField label="Execution timeout (seconds)">
                    <input
                        type="number"
                        min={
                            SCHEDULE_LIMITS.MIN_EXECUTION_TIMEOUT_SECONDS
                        }
                        max={
                            SCHEDULE_LIMITS.MAX_EXECUTION_TIMEOUT_SECONDS
                        }
                        className={notificationInputClass}
                        value={
                            value.executionTimeoutSeconds ??
                            SCHEDULE_DEFAULTS.EXECUTION_TIMEOUT_SECONDS
                        }
                        onChange={(event) =>
                            update(
                                "executionTimeoutSeconds",

                                Number(event.target.value),
                            )
                        }
                    />
                </NotificationField>
            </div>
        </fieldset>
    );
}