import { useRef, useState } from "react";

import type {
    NotificationSchedule,
    NotificationScheduleLifecycleAction,
} from "../../types/NotificationScheduleType";

import {
    getScheduleLifecycleActions,
    formatScheduleEnum,
} from "../../utils/notificationScheduleUtils";

import {
    NotificationFeedback,
    NotificationField,
    notificationInputClass,
    notificationButtonClass,
    notificationSecondaryButtonClass,
} from "./NotificationSharedComponents";

interface Props {
    schedule: NotificationSchedule;

    submitting?: boolean;

    onAction: (
        action: NotificationScheduleLifecycleAction,
        reason?: string,
    ) => Promise<boolean>;
}

const descriptions: Record<
    NotificationScheduleLifecycleAction,
    string
> = {
    activate:
        "Activate this schedule using its published configuration.",

    pause:
        "Pause future schedule processing according to the backend lifecycle policy.",

    resume:
        "Resume this schedule using its existing configuration and misfire policy.",

    cancel:
        "Cancel this schedule. Cancellation is a terminal lifecycle operation.",

    archive:
        "Archive this terminal schedule while retaining its historical records.",
};

export default function NotificationScheduleLifecycleActions({
    schedule,
    submitting = false,
    onAction,
}: Props) {
    const [selected, setSelected] =
        useState<NotificationScheduleLifecycleAction | null>(null);

    const [reason, setReason] = useState("");

    const [error, setError] =
        useState<string | null>(null);

    const [processing, setProcessing] =
        useState(false);

    const lock = useRef(false);

    const actions =
        getScheduleLifecycleActions(schedule);

    const busy = submitting || processing;

    async function confirmAction() {
        if (!selected || busy || lock.current) {
            return;
        }

        if (!actions.includes(selected)) {
            setError(
                "This operation is no longer available.",
            );

            return;
        }

        if (
            selected === "cancel" &&
            !reason.trim()
        ) {
            setError(
                "A cancellation reason is required.",
            );

            return;
        }

        lock.current = true;
        setProcessing(true);
        setError(null);

        try {
            const success = await onAction(
                selected,

                selected === "cancel"
                    ? reason.trim()
                    : undefined,
            );

            if (success) {
                setSelected(null);
                setReason("");
            }
        } catch (error: unknown) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Unable to complete schedule operation.",
            );
        } finally {
            lock.current = false;
            setProcessing(false);
        }
    }

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap gap-3">
                {actions.map((action) => (
                    <button
                        key={action}
                        type="button"
                        disabled={busy}
                        className={
                            action === "cancel"
                                ? "rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600"
                                : notificationSecondaryButtonClass
                        }
                        onClick={() => {
                            setSelected(action);
                            setReason("");
                            setError(null);
                        }}
                    >
                        {formatScheduleEnum(action)}
                    </button>
                ))}
            </div>

            {!actions.length && (
                <p className="text-sm text-gray-500">
                    No lifecycle operations are currently available.
                </p>
            )}

            {selected && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="schedule-action-title"
                    className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/50 p-4"
                >
                    <div className="w-full max-w-lg space-y-5 rounded-2xl bg-white p-6 shadow-xl dark:bg-gray-900">
                        <h3
                            id="schedule-action-title"
                            className="text-lg font-semibold dark:text-white"
                        >
                            {formatScheduleEnum(selected)} schedule
                        </h3>

                        <p className="text-sm text-gray-600 dark:text-gray-300">
                            {descriptions[selected]}
                        </p>

                        <p className="text-sm font-medium dark:text-white">
                            {schedule.name}
                        </p>

                        {selected === "cancel" && (
                            <NotificationField
                                label="Cancellation reason"
                                required
                            >
                                <textarea
                                    rows={4}
                                    disabled={busy}
                                    className={notificationInputClass}
                                    value={reason}
                                    onChange={(event) =>
                                        setReason(event.target.value)
                                    }
                                />
                            </NotificationField>
                        )}

                        <NotificationFeedback error={error} />

                        <div className="flex justify-end gap-3">
                            <button
                                type="button"
                                disabled={busy}
                                className={notificationSecondaryButtonClass}
                                onClick={() => setSelected(null)}
                            >
                                Back
                            </button>

                            <button
                                type="button"
                                disabled={busy}
                                className={notificationButtonClass}
                                onClick={() =>
                                    void confirmAction()
                                }
                            >
                                {busy
                                    ? "Processing..."
                                    : `Confirm ${selected}`}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}