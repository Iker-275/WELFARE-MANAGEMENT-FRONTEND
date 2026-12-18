import {
    useState,
} from "react";

import type {
    FormEvent,
} from "react";

import {
    Link,
} from "react-router-dom";

import MeetingAudienceSelector
    from "./MeetingAudienceSelector";

import {
    DEFAULT_MEETING_TIMEZONE,
    MEETING_TYPE_OPTIONS,
    MEETING_MODE_OPTIONS,
    MEETING_QUORUM_OPTIONS,
} from "../../constants/meetingConstants";

import {
    validateMeetingForm,
    normalizeMeetingAudiences,
} from "../../utils/meetingUtils";

import {
    toMeetingLocalDateTime,
    fromMeetingLocalDateTime,
} from "../../utils/meetingTimezone";

import type {
    CreateMeetingDto,
    MeetingType,
    MeetingMode,
    MeetingQuorumType,
} from "../../types/MeetingType";

interface Props {
    initialValue?: CreateMeetingDto;

    submitting: boolean;

    submitLabel?: string;

    onSubmit: (
        payload: CreateMeetingDto,
    ) => Promise<void>;
}

const inputClass =
    "h-11 w-full rounded-lg border " +
    "border-gray-300 bg-transparent px-3 " +
    "text-sm text-gray-800 " +
    "focus:border-brand-500 focus:outline-none " +
    "dark:border-gray-700 dark:text-white/90";

const labelClass =
    "mb-2 block text-sm font-medium " +
    "text-gray-700 dark:text-gray-300";

const defaultValue: CreateMeetingDto = {
    title: "",
    description: "",

    type: "ORDINARY",
    mode: "PHYSICAL",

    scheduledStartAt: "",
    scheduledEndAt: null,

    timezone: DEFAULT_MEETING_TIMEZONE,

    venue: "",
    virtualMeetingUrl: "",

    quorumType: "NONE",
    quorumValue: null,

    audiences: [],
};

export default function MeetingForm({
    initialValue = defaultValue,
    submitting,
    submitLabel = "Create Meeting",
    onSubmit,
}: Props) {
    const [form, setForm] =
        useState<CreateMeetingDto>(
            initialValue,
        );

    const [start, setStart] =
        useState(
            toMeetingLocalDateTime(
                initialValue.scheduledStartAt,
                initialValue.timezone,
            ),
        );

    const [end, setEnd] =
        useState(
            toMeetingLocalDateTime(
                initialValue.scheduledEndAt,
                initialValue.timezone,
            ),
        );

    const [validationError, setValidationError] =
        useState("");

    function update<K extends keyof CreateMeetingDto>(
        key: K,
        value: CreateMeetingDto[K],
    ) {
        setForm((previous) => ({
            ...previous,
            [key]: value,
        }));
    }

    async function handleSubmit(
        event: FormEvent<HTMLFormElement>,
    ) {
        event.preventDefault();

        if (submitting) {
            return;
        }

        setValidationError("");

        try {
            const payload: CreateMeetingDto = {
                ...form,

                title: form.title.trim(),

                description:
                    form.description?.trim() ||
                    null,

                scheduledStartAt:
                    fromMeetingLocalDateTime(
                        start,
                        form.timezone,
                    ),

                scheduledEndAt:
                    end
                        ? fromMeetingLocalDateTime(
                            end,
                            form.timezone,
                        )
                        : null,

                venue:
                    form.mode === "VIRTUAL"
                        ? null
                        : form.venue?.trim() ||
                            null,

                virtualMeetingUrl:
                    form.mode === "PHYSICAL"
                        ? null
                        : form.virtualMeetingUrl
                            ?.trim() || null,

                quorumValue:
                    form.quorumType === "NONE"
                        ? null
                        : form.quorumValue,

                audiences:
                    normalizeMeetingAudiences(
                        form.audiences,
                    ),
            };

            const error =
                validateMeetingForm(payload);

            if (error) {
                setValidationError(error);

                return;
            }

            await onSubmit(payload);
        } catch (error) {
            setValidationError(
                error instanceof Error
                    ? error.message
                    : "Unable to submit meeting.",
            );
        }
    }

    return (
        <form
            onSubmit={handleSubmit}
            className="space-y-6"
        >
            {validationError && (
                <div
                    role="alert"
                    className="
                        rounded-lg bg-red-50
                        p-3 text-sm text-red-600
                        dark:bg-red-500/10
                    "
                >
                    {validationError}
                </div>
            )}

            <fieldset
                disabled={submitting}
                className="space-y-6"
            >
                <div>
                    <label
                        htmlFor="meeting-title"
                        className={labelClass}
                    >
                        Meeting Title *
                    </label>

                    <input
                        id="meeting-title"
                        className={inputClass}
                        value={form.title}
                        required
                        maxLength={255}
                        placeholder="e.g. Annual General Meeting"
                        onChange={(event) =>
                            update(
                                "title",
                                event.target.value,
                            )
                        }
                    />
                </div>

                <div>
                    <label
                        htmlFor="meeting-description"
                        className={labelClass}
                    >
                        Description
                    </label>

                    <textarea
                        id="meeting-description"
                        rows={4}
                        value={
                            form.description ?? ""
                        }
                        className="
                            w-full rounded-lg border
                            border-gray-300
                            bg-transparent p-3
                            text-sm
                            dark:border-gray-700
                            dark:text-white/90
                        "
                        onChange={(event) =>
                            update(
                                "description",
                                event.target.value,
                            )
                        }
                    />
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                    <div>
                        <label
                            htmlFor="form-meeting-type"
                            className={labelClass}
                        >
                            Meeting Type
                        </label>

                        <select
                            id="form-meeting-type"
                            className={inputClass}
                            value={form.type}
                            onChange={(event) =>
                                update(
                                    "type",
                                    event.target.value as
                                        MeetingType,
                                )
                            }
                        >
                            {MEETING_TYPE_OPTIONS.map(
                                (option) => (
                                    <option
                                        key={option.value}
                                        value={option.value}
                                    >
                                        {option.label}
                                    </option>
                                ),
                            )}
                        </select>
                    </div>

                    <div>
                        <label
                            htmlFor="form-meeting-mode"
                            className={labelClass}
                        >
                            Meeting Mode
                        </label>

                        <select
                            id="form-meeting-mode"
                            className={inputClass}
                            value={form.mode}
                            onChange={(event) =>
                                update(
                                    "mode",
                                    event.target.value as
                                        MeetingMode,
                                )
                            }
                        >
                            {MEETING_MODE_OPTIONS.map(
                                (option) => (
                                    <option
                                        key={option.value}
                                        value={option.value}
                                    >
                                        {option.label}
                                    </option>
                                ),
                            )}
                        </select>
                    </div>

                    <div>
                        <label
                            htmlFor="meeting-start"
                            className={labelClass}
                        >
                            Start Date and Time *
                        </label>

                        <input
                            id="meeting-start"
                            type="datetime-local"
                            required
                            className={inputClass}
                            value={start}
                            onChange={(event) =>
                                setStart(
                                    event.target.value,
                                )
                            }
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="meeting-end"
                            className={labelClass}
                        >
                            End Date and Time
                        </label>

                        <input
                            id="meeting-end"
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
                    </div>

                    <div>
                        <label
                            htmlFor="meeting-timezone"
                            className={labelClass}
                        >
                            Timezone
                        </label>

                        <input
                            id="meeting-timezone"
                            list="meeting-timezones"
                            className={inputClass}
                            required
                            value={form.timezone}
                            onChange={(event) =>
                                update(
                                    "timezone",
                                    event.target.value,
                                )
                            }
                        />

                        <datalist id="meeting-timezones">
                            {[
                                "Africa/Nairobi",
                                "Africa/Mogadishu",
                                "Africa/Kampala",
                                "Africa/Dar_es_Salaam",
                                "Africa/Kigali",
                                "Europe/London",
                                "Europe/Stockholm",
                                "UTC",
                            ].map((timezone) => (
                                <option
                                    key={timezone}
                                    value={timezone}
                                />
                            ))}
                        </datalist>
                    </div>

                    {form.mode !== "VIRTUAL" && (
                        <div>
                            <label
                                htmlFor="meeting-venue"
                                className={labelClass}
                            >
                                Meeting Venue
                            </label>

                            <input
                                id="meeting-venue"
                                className={inputClass}
                                value={form.venue ?? ""}
                                placeholder="Meeting hall or address"
                                onChange={(event) =>
                                    update(
                                        "venue",
                                        event.target.value,
                                    )
                                }
                            />
                        </div>
                    )}

                    {form.mode !== "PHYSICAL" && (
                        <div className="md:col-span-2">
                            <label
                                htmlFor="meeting-url"
                                className={labelClass}
                            >
                                Virtual Meeting Link
                            </label>

                            <input
                                id="meeting-url"
                                type="url"
                                className={inputClass}
                                value={
                                    form.virtualMeetingUrl ??
                                    ""
                                }
                                placeholder="https://..."
                                onChange={(event) =>
                                    update(
                                        "virtualMeetingUrl",
                                        event.target.value,
                                    )
                                }
                            />
                        </div>
                    )}
                </div>

                <MeetingAudienceSelector
                    value={form.audiences}
                    onChange={(audiences) =>
                        update(
                            "audiences",
                            audiences,
                        )
                    }
                    disabled={submitting}
                />

                <div className="
                    rounded-xl border
                    border-gray-200 p-4
                    dark:border-gray-800
                ">
                    <h3 className="
                        mb-4 font-medium
                        text-gray-800
                        dark:text-white/90
                    ">
                        Quorum Requirements
                    </h3>

                    <div className="grid gap-4 md:grid-cols-2">
                        <div>
                            <label
                                htmlFor="meeting-quorum-type"
                                className={labelClass}
                            >
                                Quorum Type
                            </label>

                            <select
                                id="meeting-quorum-type"
                                className={inputClass}
                                value={form.quorumType}
                                onChange={(event) =>
                                    setForm(
                                        (previous) => ({
                                            ...previous,

                                            quorumType:
                                                event.target.value as
                                                    MeetingQuorumType,

                                            quorumValue:
                                                null,
                                        }),
                                    )
                                }
                            >
                                {MEETING_QUORUM_OPTIONS.map(
                                    (option) => (
                                        <option
                                            key={option.value}
                                            value={option.value}
                                        >
                                            {option.label}
                                        </option>
                                    ),
                                )}
                            </select>
                        </div>

                        {form.quorumType !== "NONE" && (
                            <div>
                                <label
                                    htmlFor="meeting-quorum-value"
                                    className={labelClass}
                                >
                                    {form.quorumType ===
                                    "PERCENTAGE"
                                        ? "Required Percentage"
                                        : "Required Members"}
                                </label>

                                <input
                                    id="meeting-quorum-value"
                                    type="number"
                                    min={1}
                                    step={1}
                                    max={
                                        form.quorumType ===
                                        "PERCENTAGE"
                                            ? 100
                                            : undefined
                                    }
                                    required
                                    className={inputClass}
                                    value={
                                        form.quorumValue ??
                                        ""
                                    }
                                    onChange={(event) =>
                                        update(
                                            "quorumValue",

                                            event.target.value
                                                ? Number(
                                                    event.target.value,
                                                )
                                                : null,
                                        )
                                    }
                                />
                            </div>
                        )}
                    </div>

                    <p className="
                        mt-3 text-xs text-gray-500
                    ">
                        The required quorum is calculated
                        by the backend when the meeting
                        is scheduled.
                    </p>
                </div>
            </fieldset>

            <div className="
                flex justify-end gap-3
                border-t border-gray-200 pt-5
                dark:border-gray-800
            ">
                <Link
                    to="/meetings"
                    className="
                        rounded-lg border
                        border-gray-300 px-5 py-3
                        text-sm text-gray-700
                        dark:border-gray-700
                        dark:text-gray-300
                    "
                >
                    Cancel
                </Link>

                <button
                    type="submit"
                    disabled={submitting}
                    className="
                        rounded-lg bg-brand-500
                        px-5 py-3 text-sm
                        font-medium text-white
                        hover:bg-brand-600
                        disabled:opacity-50
                    "
                >
                    {submitting
                        ? "Saving..."
                        : submitLabel}
                </button>
            </div>
        </form>
    );
}