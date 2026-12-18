import {
    useState,
    type FormEvent,
} from "react";

import type {
    ElectionBallotOption,
} from "../../types/ElectionConfigurationType";

import {
    normalizeReferendumOptions,
    validateReferendumOptions,
} from "../../utils/electionConfigurationUtils";

import {
    getApiError,
} from "../../utils/apiError";

interface Props {
    options: ElectionBallotOption[];

    editable: boolean;
    submitting?: boolean;

    onSave: (
        labels: string[],
    ) => Promise<void>;
}

export default function ElectionReferendumOptions({
    options,
    editable,
    submitting = false,
    onSave,
}: Props) {
    const [labels, setLabels] =
        useState<string[]>(() =>
            options.length
                ? [...options]
                    .sort(
                        (first, second) =>
                            first.displayOrder -
                            second.displayOrder,
                    )
                    .map((option) => option.label)
                : ["", ""],
        );

    const [error, setError] = useState("");

    function updateLabel(
        index: number,
        value: string,
    ) {
        setLabels((previous) =>
            previous.map(
                (label, currentIndex) =>
                    currentIndex === index
                        ? value
                        : label,
            ),
        );
    }

    function addOption() {
        setLabels((previous) =>
            previous.length < 20
                ? [...previous, ""]
                : previous,
        );
    }

    function removeOption(index: number) {
        setLabels((previous) =>
            previous.length > 2
                ? previous.filter(
                    (_, currentIndex) =>
                        currentIndex !== index,
                )
                : previous,
        );
    }

    async function handleSubmit(
        event: FormEvent<HTMLFormElement>,
    ) {
        event.preventDefault();

        if (!editable || submitting) return;

        setError("");

        const validationError =
            validateReferendumOptions(labels);

        if (validationError) {
            setError(validationError);
            return;
        }

        try {
            await onSave(
                normalizeReferendumOptions(labels),
            );
        } catch (err) {
            setError(getApiError(err).message);
        }
    }

    if (!editable) {
        return (
            <div className="space-y-2">
                {!options.length ? (
                    <p className="text-sm text-gray-500">
                        No referendum options configured.
                    </p>
                ) : (
                    [...options]
                        .sort(
                            (first, second) =>
                                first.displayOrder -
                                second.displayOrder,
                        )
                        .map((option) => (
                            <div
                                key={option.id}
                                className="rounded-lg border border-gray-200 p-3 text-sm dark:border-gray-700 dark:text-gray-300"
                            >
                                {option.label}
                            </div>
                        ))
                )}
            </div>
        );
    }

    return (
        <form
            onSubmit={handleSubmit}
            className="space-y-4"
        >
            <div>
                <h3 className="font-medium text-gray-800 dark:text-white">
                    Referendum Options
                </h3>

                <p className="mt-1 text-sm text-gray-500">
                    Configure between 2 and 20 unique
                    voting options.
                </p>
            </div>

            {error && (
                <div
                    role="alert"
                    className="rounded-lg bg-red-50 p-3 text-sm text-red-600"
                >
                    {error}
                </div>
            )}

            {labels.map((label, index) => (
                <div
                    key={index}
                    className="flex items-center gap-3"
                >
                    <span className="w-6 text-sm text-gray-500">
                        {index + 1}.
                    </span>

                    <input
                        required
                        disabled={submitting}
                        maxLength={255}
                        value={label}
                        placeholder={`Option ${index + 1}`}
                        onChange={(event) =>
                            updateLabel(
                                index,
                                event.target.value,
                            )
                        }
                        className="h-11 flex-1 rounded-lg border border-gray-300 bg-transparent px-3 text-sm dark:border-gray-700 dark:text-white"
                    />

                    <button
                        type="button"
                        disabled={
                            submitting ||
                            labels.length <= 2
                        }
                        onClick={() => removeOption(index)}
                        className="text-sm font-medium text-red-500 disabled:opacity-40"
                    >
                        Remove
                    </button>
                </div>
            ))}

            <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                    type="button"
                    disabled={
                        submitting ||
                        labels.length >= 20
                    }
                    onClick={addOption}
                    className="text-sm font-medium text-brand-500 disabled:opacity-40"
                >
                    + Add Option
                </button>

                <button
                    type="submit"
                    disabled={submitting}
                    className="rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50"
                >
                    {submitting
                        ? "Saving..."
                        : "Save Options"}
                </button>
            </div>
        </form>
    );
}