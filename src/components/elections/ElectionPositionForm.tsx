import {
    useState,
    type FormEvent,
} from "react";

import type {
    ElectionContestType,
} from "../../types/ElectionType";

import type {
    CreateElectionPositionDto,
    ElectionOrganizationPosition,
    ElectionPositionDetails,
} from "../../types/ElectionConfigurationType";

import {
    validateElectionPosition,
} from "../../utils/electionConfigurationUtils";

import {
    getApiError,
} from "../../utils/apiError";

interface Props {
    position?: ElectionPositionDetails;

    organizationPositions:
        ElectionOrganizationPosition[];

    submitting?: boolean;

    onSubmit: (
        payload: CreateElectionPositionDto,
    ) => Promise<void>;

    onCancel: () => void;
}

const inputClass =
    "h-11 w-full rounded-lg border border-gray-300 " +
    "bg-transparent px-3 text-sm dark:border-gray-700 " +
    "dark:bg-gray-900 dark:text-white";

const labelClass =
    "mb-2 block text-sm font-medium " +
    "text-gray-700 dark:text-gray-300";

export default function ElectionPositionForm({
    position,
    organizationPositions,
    submitting = false,
    onSubmit,
    onCancel,
}: Props) {
    const [title, setTitle] = useState(
        position?.title ?? "",
    );

    const [description, setDescription] =
        useState(position?.description ?? "");

    const [contestType, setContestType] =
        useState<ElectionContestType>(
            position?.contestType ?? "POSITION",
        );

    const [
        organizationPositionId,
        setOrganizationPositionId,
    ] = useState(
        position?.organizationPositionId ?? "",
    );

    const [seatCount, setSeatCount] =
        useState(position?.seatCount ?? 1);

    const [maxSelections, setMaxSelections] =
        useState(position?.maxSelections ?? 1);

    const [allowAbstention, setAllowAbstention] =
        useState(position?.allowAbstention ?? false);

    const [error, setError] = useState("");

    const identityLocked =
        (position?._count?.candidates ?? 0) > 0 ||
        (position?._count?.options ?? 0) > 0 ||
        (position?.options?.length ?? 0) > 0;

    const availablePositions =
        organizationPositions.filter(
            (item) =>
                item.isActive ||
                item.id === organizationPositionId,
        );

    async function handleSubmit(
        event: FormEvent<HTMLFormElement>,
    ) {
        event.preventDefault();

        if (submitting) return;

        setError("");

        const payload: CreateElectionPositionDto = {
            title: title.trim(),
            description: description.trim() || null,
            contestType,

            organizationPositionId:
                contestType === "POSITION"
                    ? organizationPositionId
                    : null,

            seatCount,
            maxSelections,
            allowAbstention,
        };

        const validationError =
            validateElectionPosition(payload);

        if (validationError) {
            setError(validationError);
            return;
        }

        try {
            await onSubmit(payload);
        } catch (err) {
            setError(getApiError(err).message);
        }
    }

    return (
        <form
            onSubmit={handleSubmit}
            className="space-y-5"
        >
            {error && (
                <div
                    role="alert"
                    className="rounded-lg bg-red-50 p-3 text-sm text-red-600"
                >
                    {error}
                </div>
            )}

            <fieldset
                disabled={submitting}
                className="space-y-5"
            >
                <div>
                    <label className={labelClass}>
                        Contest Type *
                    </label>

                    <select
                        value={contestType}
                        disabled={identityLocked}
                        className={inputClass}
                        onChange={(event) => {
                            const value =
                                event.target.value as ElectionContestType;

                            setContestType(value);
                            setOrganizationPositionId("");

                            if (value === "REFERENDUM") {
                                setSeatCount(1);
                                setMaxSelections(1);
                            }
                        }}
                    >
                        <option value="POSITION">
                            Organizational Position
                        </option>

                        <option value="REFERENDUM">
                            Referendum
                        </option>
                    </select>
                </div>

                {contestType === "POSITION" && (
                    <div>
                        <label className={labelClass}>
                            Organizational Position *
                        </label>

                        <select
                            required
                            disabled={identityLocked}
                            className={inputClass}
                            value={organizationPositionId}
                            onChange={(event) => {
                                const id =
                                    event.target.value;

                                setOrganizationPositionId(id);

                                const selected =
                                    availablePositions.find(
                                        (item) => item.id === id,
                                    );

                                if (selected && !title.trim()) {
                                    setTitle(selected.name);
                                }
                            }}
                        >
                            <option value="">
                                Select position
                            </option>

                            {availablePositions.map((item) => (
                                <option
                                    key={item.id}
                                    value={item.id}
                                >
                                    {item.name}
                                </option>
                            ))}
                        </select>

                        {!availablePositions.length && (
                            <p className="mt-2 text-sm text-amber-600">
                                No active organizational positions
                                are available.
                            </p>
                        )}
                    </div>
                )}

                <div>
                    <label className={labelClass}>
                        Contest Title *
                    </label>

                    <input
                        required
                        className={inputClass}
                        value={title}
                        onChange={(event) =>
                            setTitle(event.target.value)
                        }
                        placeholder="Enter contest title"
                    />
                </div>

                <div>
                    <label className={labelClass}>
                        Description
                    </label>

                    <textarea
                        rows={3}
                        className={`${inputClass} h-auto py-3`}
                        value={description}
                        onChange={(event) =>
                            setDescription(event.target.value)
                        }
                    />
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                    <div>
                        <label className={labelClass}>
                            Number of Seats *
                        </label>

                        <input
                            required
                            type="number"
                            min={1}
                            step={1}
                            className={inputClass}
                            value={seatCount}
                            onChange={(event) =>
                                setSeatCount(
                                    Number(event.target.value),
                                )
                            }
                        />
                    </div>

                    <div>
                        <label className={labelClass}>
                            Maximum Selections *
                        </label>

                        <input
                            required
                            type="number"
                            min={1}
                            step={1}
                            className={inputClass}
                            value={maxSelections}
                            onChange={(event) =>
                                setMaxSelections(
                                    Number(event.target.value),
                                )
                            }
                        />
                    </div>
                </div>

                <label className="flex items-center gap-3 text-sm dark:text-gray-300">
                    <input
                        type="checkbox"
                        checked={allowAbstention}
                        onChange={(event) =>
                            setAllowAbstention(
                                event.target.checked,
                            )
                        }
                    />

                    Allow voters to abstain
                </label>

                {identityLocked && (
                    <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-700">
                        Contest identity cannot be changed
                        because candidates or ballot options
                        already exist.
                    </p>
                )}
            </fieldset>

            <div className="flex justify-end gap-3">
                <button
                    type="button"
                    disabled={submitting}
                    onClick={onCancel}
                    className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm dark:border-gray-700 dark:text-gray-300"
                >
                    Cancel
                </button>

                <button
                    type="submit"
                    disabled={submitting}
                    className="rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50"
                >
                    {submitting
                        ? "Saving..."
                        : position
                            ? "Update Position"
                            : "Create Position"}
                </button>
            </div>
        </form>
    );
}