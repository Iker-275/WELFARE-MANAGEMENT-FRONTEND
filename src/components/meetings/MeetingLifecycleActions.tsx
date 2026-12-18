import {
    useState,
} from "react";

import {
    Link,
} from "react-router-dom";

import {
    useMeeting,
} from "../../hooks/useMeeting";

import {
    toMeetingLocalDateTime,
    fromMeetingLocalDateTime,
} from "../../utils/meetingTimezone";

import type {
    Meeting,
} from "../../types/MeetingType";

type Action =
    | "schedule"
    | "reschedule"
    | "cancel"
    | "start"
    | "complete";

interface Props {
    meeting: Meeting;
}

const actionLabels: Record<Action, string> = {
    schedule: "Schedule Meeting",
    reschedule: "Reschedule Meeting",
    cancel: "Cancel Meeting",
    start: "Start Meeting",
    complete: "Complete Meeting",
};

const actionDescriptions: Record<Action, string> = {
    schedule:
        "Eligible participants will be assigned and meeting notifications generated.",

    reschedule:
        "Update the meeting schedule and notify invited participants.",

    cancel:
        "Cancel this meeting. This action cannot be reversed.",

    start:
        "Start the meeting and enable attendance recording.",

    complete:
        "Complete this meeting. All participant attendance must be recorded.",
};

const inputClass =
    "h-11 w-full rounded-lg border " +
    "border-gray-300 bg-transparent px-3 " +
    "text-sm dark:border-gray-700 " +
    "dark:text-white/90";

export default function MeetingLifecycleActions({
    meeting,
}: Props) {
    const {
        submitting,

        scheduleMeeting,
        rescheduleMeeting,
        cancelMeeting,
        startMeeting,
        completeMeeting,
        fetchHistory,
    } = useMeeting();

    const [action, setAction] =
        useState<Action | null>(null);

    const [reason, setReason] =
        useState("");

    const [error, setError] =
        useState("");

    const [start, setStart] =
        useState("");

    const [end, setEnd] =
        useState("");

    function openAction(
        selected: Action,
    ) {
        setAction(selected);

        setReason("");
        setError("");

        setStart(
            toMeetingLocalDateTime(
                meeting.scheduledStartAt,
                meeting.timezone,
            ),
        );

        setEnd(
            toMeetingLocalDateTime(
                meeting.scheduledEndAt,
                meeting.timezone,
            ),
        );
    }

    async function confirmAction() {
        if (!action || submitting) {
            return;
        }

        setError("");

        try {
            let result: Meeting | null = null;

            switch (action) {
                case "schedule":
                    result =
                        await scheduleMeeting(
                            meeting.id,
                        );

                    break;

                case "reschedule": {
                    if (!reason.trim()) {
                        throw new Error(
                            "Enter a rescheduling reason.",
                        );
                    }

                    const scheduledStartAt =
                        fromMeetingLocalDateTime(
                            start,
                            meeting.timezone,
                        );

                    const scheduledEndAt =
                        end
                            ? fromMeetingLocalDateTime(
                                end,
                                meeting.timezone,
                            )
                            : null;

                    if (
                        scheduledEndAt &&
                        new Date(
                            scheduledEndAt,
                        ).getTime() <=
                        new Date(
                            scheduledStartAt,
                        ).getTime()
                    ) {
                        throw new Error(
                            "End time must be after start time.",
                        );
                    }

                    result =
                        await rescheduleMeeting(
                            meeting.id,
                            {
                                scheduledStartAt,
                                scheduledEndAt,
                                reason: reason.trim(),
                            },
                        );

                    break;
                }

                case "cancel":
                    if (!reason.trim()) {
                        throw new Error(
                            "Enter a cancellation reason.",
                        );
                    }

                    result =
                        await cancelMeeting(
                            meeting.id,
                            {
                                reason: reason.trim(),
                            },
                        );

                    break;

                case "start":
                    result =
                        await startMeeting(
                            meeting.id,
                        );

                    break;

                case "complete":
                    result =
                        await completeMeeting(
                            meeting.id,
                        );

                    break;
            }

            if (result) {
                setAction(null);

                await fetchHistory(
                    meeting.id,
                );
            }
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Meeting operation failed.",
            );
        }
    }

    const actions: Action[] =
        meeting.status === "DRAFT"
            ? ["schedule", "cancel"]
            : meeting.status === "SCHEDULED"
                ? [
                    "reschedule",
                    "start",
                    "cancel",
                ]
                : meeting.status === "IN_PROGRESS"
                    ? ["complete"]
                    : [];

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap gap-3">
                {meeting.status === "DRAFT" && (
                    <Link
                        to={`/meetings/edit/${meeting.id}`}
                        className="
                            rounded-lg border
                            border-gray-300
                            px-4 py-2 text-sm
                            dark:border-gray-700
                            dark:text-gray-300
                        "
                    >
                        Edit Meeting
                    </Link>
                )}

                {actions.map((item) => (
                    <button
                        key={item}
                        type="button"
                        disabled={submitting}
                        onClick={() =>
                            openAction(item)
                        }
                        className={`
                            rounded-lg px-4 py-2
                            text-sm font-medium
                            disabled:opacity-50
                            ${
                                item === "cancel"
                                    ? "bg-red-50 text-red-600 dark:bg-red-500/10"
                                    : "bg-brand-500 text-white hover:bg-brand-600"
                            }
                        `}
                    >
                        {actionLabels[item]}
                    </button>
                ))}
            </div>

            {action && (
                <div
                    role="dialog"
                    aria-labelledby="meeting-action-title"
                    className="
                        rounded-xl border
                        border-gray-200 p-5
                        dark:border-gray-700
                    "
                >
                    <h3
                        id="meeting-action-title"
                        className="
                            font-semibold text-gray-800
                            dark:text-white/90
                        "
                    >
                        {actionLabels[action]}
                    </h3>

                    <p className="
                        mt-2 text-sm text-gray-500
                    ">
                        {actionDescriptions[action]}
                    </p>

                    {error && (
                        <p
                            role="alert"
                            className="
                                mt-3 text-sm
                                text-red-500
                            "
                        >
                            {error}
                        </p>
                    )}

                    {action === "reschedule" && (
                        <div className="
                            mt-4 grid gap-4
                            md:grid-cols-2
                        ">
                            <label className="
                                space-y-2 text-sm
                                text-gray-600
                                dark:text-gray-300
                            ">
                                New Start Time

                                <input
                                    type="datetime-local"
                                    className={inputClass}
                                    value={start}
                                    onChange={(event) =>
                                        setStart(
                                            event.target.value,
                                        )
                                    }
                                />
                            </label>

                            <label className="
                                space-y-2 text-sm
                                text-gray-600
                                dark:text-gray-300
                            ">
                                New End Time

                                <input
                                    type="datetime-local"
                                    className={inputClass}
                                    value={end}
                                    min={start}
                                    onChange={(event) =>
                                        setEnd(
                                            event.target.value,
                                        )
                                    }
                                />
                            </label>

                            <p className="
                                text-xs text-gray-500
                            ">
                                Timezone: {meeting.timezone}
                            </p>
                        </div>
                    )}

                    {(
                        action === "cancel" ||
                        action === "reschedule"
                    ) && (
                        <label className="
                            mt-4 block space-y-2
                            text-sm text-gray-600
                            dark:text-gray-300
                        ">
                            Reason *

                            <textarea
                                rows={3}
                                value={reason}
                                onChange={(event) =>
                                    setReason(
                                        event.target.value,
                                    )
                                }
                                className="
                                    w-full rounded-lg
                                    border border-gray-300
                                    bg-transparent p-3
                                    dark:border-gray-700
                                "
                            />
                        </label>
                    )}

                    <div className="
                        mt-5 flex justify-end gap-3
                    ">
                        <button
                            type="button"
                            disabled={submitting}
                            onClick={() =>
                                setAction(null)
                            }
                            className="
                                rounded-lg border
                                border-gray-300
                                px-4 py-2 text-sm
                                dark:border-gray-700
                                dark:text-gray-300
                            "
                        >
                            Go Back
                        </button>

                        <button
                            type="button"
                            disabled={submitting}
                            onClick={() =>
                                void confirmAction()
                            }
                            className={`
                                rounded-lg px-4 py-2
                                text-sm font-medium
                                text-white
                                disabled:opacity-50
                                ${
                                    action === "cancel"
                                        ? "bg-red-600"
                                        : "bg-brand-500"
                                }
                            `}
                        >
                            {submitting
                                ? "Processing..."
                                : "Confirm"}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}