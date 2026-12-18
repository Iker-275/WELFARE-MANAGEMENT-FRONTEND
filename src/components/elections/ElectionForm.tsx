import { useState } from "react";
import type { FormEvent } from "react";

import type {
    CreateElectionDto,
    Election,
    ElectionNamedEntity,
    ElectionNominationMode,
    ElectionScopeType,
    ElectionType,
} from "../../types/ElectionType";

import {
    ELECTION_DEFAULTS,
    ELECTION_TYPE_LABELS,
    ELECTION_SCOPE_LABELS,
    ELECTION_NOMINATION_MODE_LABELS,
} from "../../constants/electionConstants";

interface OrganizationOptions {
    regions?: ElectionNamedEntity[];
    branches?: ElectionNamedEntity[];
    chapters?: ElectionNamedEntity[];
    groups?: ElectionNamedEntity[];
}

interface Props {
    election?: Election;
    organizations: OrganizationOptions;
    submitting?: boolean;
    onSubmit: (payload: CreateElectionDto) => Promise<void>;
    onCancel: () => void;
}

const fieldClass =
    "h-11 w-full rounded-lg border border-gray-300 " +
    "bg-transparent px-3 text-sm text-gray-800 " +
    "dark:border-gray-700 dark:bg-gray-900 " +
    "dark:text-gray-200";

const labelClass =
    "mb-2 block text-sm font-medium text-gray-700 " +
    "dark:text-gray-300";

function toLocalInput(
    value: string | null | undefined,
    timezone: string,
): string {
    if (!value) return "";

    const date = new Date(value);

    if (!Number.isFinite(date.getTime())) {
        return "";
    }

    const parts = new Intl.DateTimeFormat("en-GB", {
        timeZone: timezone,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
    }).formatToParts(date);

    const part = (type: string) =>
        parts.find((item) => item.type === type)?.value ?? "";

    return (
        `${part("year")}-${part("month")}-${part("day")}` +
        `T${part("hour")}:${part("minute")}`
    );
}

function toUtc(
    value: string,
    timezone: string,
): string {
    if (!value) {
        throw new Error("A required date is missing.");
    }

    const target = Date.parse(`${value}:00Z`);

    if (!Number.isFinite(target)) {
        throw new Error("Invalid election date.");
    }

    // Resolve the selected wall-clock time in the election timezone.
    let timestamp = target;

    for (let attempt = 0; attempt < 4; attempt++) {
        const displayed = toLocalInput(
            new Date(timestamp).toISOString(),
            timezone,
        );

        const displayedTimestamp = Date.parse(
            `${displayed}:00Z`,
        );

        const difference = target - displayedTimestamp;

        if (difference === 0) {
            // Reject ambiguous daylight-saving transition times.
            for (const minutes of [-120, -60, -30, 30, 60, 120]) {
                const alternative =
                    timestamp + minutes * 60_000;

                if (
                    toLocalInput(
                        new Date(alternative).toISOString(),
                        timezone,
                    ) === value
                ) {
                    throw new Error(
                        "The selected time is ambiguous in this timezone.",
                    );
                }
            }

            return new Date(timestamp).toISOString();
        }

        timestamp += difference;
    }

    throw new Error(
        "The selected date does not exist in this timezone.",
    );
}

export default function ElectionForm({
    election,
    organizations,
    submitting = false,
    onSubmit,
    onCancel,
}: Props) {
    const initialTimezone =
        election?.timezone ?? ELECTION_DEFAULTS.TIMEZONE;

    const [title, setTitle] = useState(election?.title ?? "");
    const [description, setDescription] = useState(
        election?.description ?? "",
    );

    const [type, setType] = useState<ElectionType>(
        election?.type ?? "GENERAL",
    );

    const [scopeType, setScopeType] =
        useState<ElectionScopeType>(
            election?.scopeType ?? "GLOBAL",
        );

    const [scopeId, setScopeId] = useState(
        election?.regionId ??
        election?.branchId ??
        election?.chapterId ??
        election?.groupId ??
        "",
    );

    const [timezone, setTimezone] = useState(initialTimezone);

    const [nominationMode, setNominationMode] =
        useState<ElectionNominationMode>(
            election?.nominationMode ?? "BOTH",
        );

    const [nominationsOpenAt, setNominationsOpenAt] =
        useState(
            toLocalInput(
                election?.nominationsOpenAt,
                initialTimezone,
            ),
        );

    const [nominationsCloseAt, setNominationsCloseAt] =
        useState(
            toLocalInput(
                election?.nominationsCloseAt,
                initialTimezone,
            ),
        );

    const [votingOpenAt, setVotingOpenAt] = useState(
        toLocalInput(election?.votingOpenAt, initialTimezone),
    );

    const [votingCloseAt, setVotingCloseAt] = useState(
        toLocalInput(election?.votingCloseAt, initialTimezone),
    );

    const [autoOpenVoting, setAutoOpenVoting] = useState(
        election?.autoOpenVoting ?? false,
    );

    const [autoCloseVoting, setAutoCloseVoting] = useState(
        election?.autoCloseVoting ?? false,
    );

    const [error, setError] = useState("");

    const scopeOptions =
        scopeType === "REGION"
            ? organizations.regions ?? []
            : scopeType === "BRANCH"
                ? organizations.branches ?? []
                : scopeType === "CHAPTER"
                    ? organizations.chapters ?? []
                    : scopeType === "GROUP"
                        ? organizations.groups ?? []
                        : [];

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (submitting) return;

        setError("");

        try {
            if (!title.trim()) {
                throw new Error("Election title is required.");
            }

            if (
                scopeType !== "GLOBAL" &&
                !scopeOptions.some((item) => item.id === scopeId)
            ) {
                throw new Error(
                    "Select a valid organization for the election scope.",
                );
            }

            const zone = timezone.trim();

            // Validate the IANA timezone.
            new Intl.DateTimeFormat("en-GB", {
                timeZone: zone,
            });

            if (
                Boolean(nominationsOpenAt) !==
                Boolean(nominationsCloseAt)
            ) {
                throw new Error(
                    "Provide both nomination dates or leave both empty.",
                );
            }

            const votingStart = toUtc(votingOpenAt, zone);
            const votingEnd = toUtc(votingCloseAt, zone);

            const nominationStart = nominationsOpenAt
                ? toUtc(nominationsOpenAt, zone)
                : null;

            const nominationEnd = nominationsCloseAt
                ? toUtc(nominationsCloseAt, zone)
                : null;

            if (Date.parse(votingEnd) <= Date.parse(votingStart)) {
                throw new Error(
                    "Voting must close after it opens.",
                );
            }

            if (nominationStart && nominationEnd) {
                if (
                    Date.parse(nominationEnd) <=
                    Date.parse(nominationStart)
                ) {
                    throw new Error(
                        "Nominations must close after they open.",
                    );
                }

                if (
                    Date.parse(nominationEnd) >
                    Date.parse(votingStart)
                ) {
                    throw new Error(
                        "Nominations must close before voting begins.",
                    );
                }
            }

            const payload: CreateElectionDto = {
                title: title.trim(),
                description: description.trim() || null,
                type,
                scopeType,

                regionId: scopeType === "REGION" ? scopeId : null,
                branchId: scopeType === "BRANCH" ? scopeId : null,
                chapterId: scopeType === "CHAPTER" ? scopeId : null,
                groupId: scopeType === "GROUP" ? scopeId : null,

                timezone: zone,
                nominationMode,

                nominationsOpenAt: nominationStart,
                nominationsCloseAt: nominationEnd,

                votingOpenAt: votingStart,
                votingCloseAt: votingEnd,

                autoOpenVoting,
                autoCloseVoting,
            };

            await onSubmit(payload);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to save election.",
            );
        }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
                <div
                    role="alert"
                    className="rounded-lg bg-red-50 p-4 text-sm text-red-600"
                >
                    {error}
                </div>
            )}

            <fieldset
                disabled={submitting}
                className="space-y-6 disabled:opacity-70"
            >
                <div>
                    <label className={labelClass}>
                        Election Title *
                    </label>

                    <input
                        required
                        className={fieldClass}
                        value={title}
                        onChange={(event) =>
                            setTitle(event.target.value)
                        }
                        placeholder="Enter election title"
                    />
                </div>

                <div>
                    <label className={labelClass}>
                        Description
                    </label>

                    <textarea
                        rows={4}
                        value={description}
                        onChange={(event) =>
                            setDescription(event.target.value)
                        }
                        className={`${fieldClass} h-auto py-3`}
                        placeholder="Describe the election"
                    />
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                    <div>
                        <label className={labelClass}>
                            Election Type *
                        </label>

                        <select
                            className={fieldClass}
                            value={type}
                            onChange={(event) =>
                                setType(
                                    event.target.value as ElectionType,
                                )
                            }
                        >
                            {Object.entries(ELECTION_TYPE_LABELS).map(
                                ([value, label]) => (
                                    <option key={value} value={value}>
                                        {label}
                                    </option>
                                ),
                            )}
                        </select>
                    </div>

                    <div>
                        <label className={labelClass}>
                            Election Scope *
                        </label>

                        <select
                            className={fieldClass}
                            value={scopeType}
                            onChange={(event) => {
                                setScopeType(
                                    event.target.value as ElectionScopeType,
                                );
                                setScopeId("");
                            }}
                        >
                            {Object.entries(ELECTION_SCOPE_LABELS).map(
                                ([value, label]) => (
                                    <option key={value} value={value}>
                                        {label}
                                    </option>
                                ),
                            )}
                        </select>
                    </div>
                </div>

                {scopeType !== "GLOBAL" && (
                    <div>
                        <label className={labelClass}>
                            Select {ELECTION_SCOPE_LABELS[scopeType]} *
                        </label>

                        <select
                            required
                            className={fieldClass}
                            value={scopeId}
                            onChange={(event) =>
                                setScopeId(event.target.value)
                            }
                        >
                            <option value="">
                                Select organization
                            </option>

                            {scopeOptions.map((item) => (
                                <option key={item.id} value={item.id}>
                                    {item.name}
                                </option>
                            ))}
                        </select>

                        {!scopeOptions.length && (
                            <p className="mt-2 text-sm text-amber-600">
                                No organization records are available
                                for this scope.
                            </p>
                        )}
                    </div>
                )}

                <div className="grid gap-5 md:grid-cols-2">
                    <div>
                        <label className={labelClass}>
                            Nomination Mode *
                        </label>

                        <select
                            className={fieldClass}
                            value={nominationMode}
                            onChange={(event) =>
                                setNominationMode(
                                    event.target.value as ElectionNominationMode,
                                )
                            }
                        >
                            {Object.entries(
                                ELECTION_NOMINATION_MODE_LABELS,
                            ).map(([value, label]) => (
                                <option key={value} value={value}>
                                    {label}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className={labelClass}>
                            Timezone *
                        </label>

                        <input
                            required
                            className={fieldClass}
                            value={timezone}
                            onChange={(event) =>
                                setTimezone(event.target.value)
                            }
                            placeholder="Africa/Nairobi"
                        />
                    </div>
                </div>

                <div className="border-t border-gray-200 pt-6 dark:border-gray-800">
                    <h3 className="mb-4 font-semibold text-gray-800 dark:text-white">
                        Nomination Period
                    </h3>

                    <div className="grid gap-5 md:grid-cols-2">
                        <div>
                            <label className={labelClass}>
                                Nominations Open
                            </label>

                            <input
                                type="datetime-local"
                                className={fieldClass}
                                value={nominationsOpenAt}
                                onChange={(event) =>
                                    setNominationsOpenAt(
                                        event.target.value,
                                    )
                                }
                            />
                        </div>

                        <div>
                            <label className={labelClass}>
                                Nominations Close
                            </label>

                            <input
                                type="datetime-local"
                                className={fieldClass}
                                value={nominationsCloseAt}
                                onChange={(event) =>
                                    setNominationsCloseAt(
                                        event.target.value,
                                    )
                                }
                            />
                        </div>
                    </div>
                </div>

                <div className="border-t border-gray-200 pt-6 dark:border-gray-800">
                    <h3 className="mb-4 font-semibold text-gray-800 dark:text-white">
                        Voting Period
                    </h3>

                    <div className="grid gap-5 md:grid-cols-2">
                        <div>
                            <label className={labelClass}>
                                Voting Opens *
                            </label>

                            <input
                                required
                                type="datetime-local"
                                className={fieldClass}
                                value={votingOpenAt}
                                onChange={(event) =>
                                    setVotingOpenAt(event.target.value)
                                }
                            />
                        </div>

                        <div>
                            <label className={labelClass}>
                                Voting Closes *
                            </label>

                            <input
                                required
                                type="datetime-local"
                                className={fieldClass}
                                value={votingCloseAt}
                                onChange={(event) =>
                                    setVotingCloseAt(event.target.value)
                                }
                            />
                        </div>
                    </div>

                    <p className="mt-2 text-xs text-gray-500">
                        All dates are interpreted using {timezone}.
                    </p>
                </div>

                <div className="space-y-4">
                    <label className="flex items-center gap-3 text-sm text-gray-700 dark:text-gray-300">
                        <input
                            type="checkbox"
                            checked={autoOpenVoting}
                            onChange={(event) =>
                                setAutoOpenVoting(event.target.checked)
                            }
                        />

                        Automatically open voting
                    </label>

                    <label className="flex items-center gap-3 text-sm text-gray-700 dark:text-gray-300">
                        <input
                            type="checkbox"
                            checked={autoCloseVoting}
                            onChange={(event) =>
                                setAutoCloseVoting(event.target.checked)
                            }
                        />

                        Automatically close voting
                    </label>
                </div>
            </fieldset>

            <div className="flex justify-end gap-3 border-t border-gray-200 pt-5 dark:border-gray-800">
                <button
                    type="button"
                    disabled={submitting}
                    onClick={onCancel}
                    className="rounded-lg border border-gray-300 px-5 py-3 text-sm dark:border-gray-700 dark:text-gray-300"
                >
                    Cancel
                </button>

                <button
                    type="submit"
                    disabled={submitting}
                    className="rounded-lg bg-brand-500 px-5 py-3 text-sm font-medium text-white hover:bg-brand-600 disabled:opacity-50"
                >
                    {submitting
                        ? "Saving..."
                        : election
                            ? "Update Election"
                            : "Create Election"}
                </button>
            </div>
        </form>
    );
}