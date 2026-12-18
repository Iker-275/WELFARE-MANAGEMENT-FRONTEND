import {
    useEffect,
    useRef,
    useState,
} from "react";

import {
    buildMemberVotePayload,
    validateMemberBallot,
    isMemberBallotWindowActive,
} from "../../utils/memberElectionUtils";

import type {
    MemberBallotSelections,
} from "../../utils/memberElectionUtils";

import type {
    MemberElectionBallot,
    SubmitElectionVoteDto,
} from "../../types/MemberElectionType";

interface Props {
    ballot: MemberElectionBallot;
    submitting: boolean;
    onSubmit: (
        payload: SubmitElectionVoteDto,
    ) => Promise<void>;
}

export default function MemberElectionBallotForm({
    ballot,
    submitting,
    onSubmit,
}: Props) {

    const [selections, setSelections] =
        useState<MemberBallotSelections>({});

    const [confirming, setConfirming] =
        useState(false);

    const [error, setError] =
        useState("");

    const [now, setNow] =
        useState(Date.now());

    const submissionLock = useRef(false);

    useEffect(() => {

        const timer = window.setInterval(
            () => setNow(Date.now()),
            1000,
        );

        return () =>
            window.clearInterval(timer);

    }, []);

    const active =
        isMemberBallotWindowActive(
            ballot,
            now,
        );

    function toggleOption(
        positionId: string,
        optionId: string,
    ) {

        if (
            submitting ||
            confirming ||
            !active
        ) {
            return;
        }

        const position =
            ballot.positions.find(
                (item) => item.id === positionId,
            );

        if (
            !position ||
            !position.options.some(
                (option) => option.id === optionId,
            )
        ) {
            return;
        }

        setError("");

        setSelections((previous) => {

            const current =
                previous[positionId] ?? [];

            if (current.includes(optionId)) {

                return {
                    ...previous,

                    [positionId]: current.filter(
                        (id) => id !== optionId,
                    ),
                };
            }

            if (position.maxSelections === 1) {

                return {
                    ...previous,
                    [positionId]: [optionId],
                };
            }

            if (
                current.length >=
                position.maxSelections
            ) {
                return previous;
            }

            return {
                ...previous,

                [positionId]: [
                    ...current,
                    optionId,
                ],
            };
        });
    }

    function reviewBallot() {

        if (!active || submitting) {
            return;
        }

        const validationError =
            validateMemberBallot(
                ballot,
                selections,
            );

        if (validationError) {
            setError(validationError);
            return;
        }

        setError("");
        setConfirming(true);
    }

    async function submitBallot() {

        if (
            submissionLock.current ||
            submitting ||
            !confirming
        ) {
            return;
        }

        if (!isMemberBallotWindowActive(ballot)) {

            setError("The voting window has closed.");
            return;
        }

        const validationError =
            validateMemberBallot(
                ballot,
                selections,
            );

        if (validationError) {
            setError(validationError);
            return;
        }

        submissionLock.current = true;

        try {

            await onSubmit(
                buildMemberVotePayload(
                    ballot,
                    selections,
                ),
            );

            setSelections({});
            setConfirming(false);

        } catch {

            // Parent component handles API errors.
            // Do not claim successful submission.

        } finally {

            submissionLock.current = false;
        }
    }

    return (
        <section className="space-y-6">

            <div className="rounded-lg bg-blue-50 p-4 text-sm text-blue-700 dark:bg-blue-500/10 dark:text-blue-400">

                Select your preferred options for each contest.
                You may review your choices before submitting.
                Once accepted, your vote cannot be changed.

            </div>

            {!active && (

                <div
                    role="alert"
                    className="rounded-lg bg-amber-50 p-4 text-sm text-amber-700"
                >
                    Voting is no longer available within
                    the configured voting window.
                </div>

            )}

            {error && (

                <div
                    role="alert"
                    className="rounded-lg bg-red-50 p-3 text-sm text-red-600"
                >
                    {error}
                </div>

            )}

            {ballot.positions.map((position) => {

                const selected =
                    selections[position.id] ?? [];

                return (

                    <fieldset
                        key={position.id}
                        disabled={
                            submitting ||
                            confirming ||
                            !active
                        }
                        className="space-y-4 rounded-xl border border-gray-200 p-5 dark:border-gray-800"
                    >

                        <legend className="px-2 font-semibold text-gray-800 dark:text-white">
                            {position.title}
                        </legend>

                        {position.description && (

                            <p className="text-sm text-gray-500">
                                {position.description}
                            </p>

                        )}

                        <div className="flex flex-wrap justify-between gap-2 text-sm text-gray-500">

                            <span>

                                Select up to{" "}
                                {position.maxSelections}
                                {" "}

                                {position.maxSelections === 1
                                    ? "option"
                                    : "options"}

                            </span>

                            <span>
                                {selected.length}/{position.maxSelections} selected
                            </span>

                        </div>

                        <div className="space-y-3">

                            {position.options.map((option) => {

                                const checked =
                                    selected.includes(option.id);

                                const limitReached =
                                    position.maxSelections > 1 &&
                                    selected.length >=
                                        position.maxSelections;

                                return (

                                    <label
                                        key={option.id}
                                        className={[
                                            "flex cursor-pointer items-start gap-3 rounded-xl border p-4",

                                            checked
                                                ? "border-brand-500 bg-brand-50 dark:bg-brand-500/10"
                                                : "border-gray-200 dark:border-gray-700",
                                        ].join(" ")}
                                    >

                                        <input
                                            type="checkbox"
                                            checked={checked}
                                            disabled={
                                                !checked &&
                                                limitReached
                                            }
                                            onChange={() =>
                                                toggleOption(
                                                    position.id,
                                                    option.id,
                                                )
                                            }
                                            className="mt-1 h-5 w-5 accent-brand-500"
                                        />

                                        <div>

                                            <p className="font-medium text-gray-800 dark:text-white">

                                                {option.candidate?.displayName ??
                                                    option.label}

                                            </p>

                                            {option.candidate?.manifesto && (

                                                <p className="mt-2 whitespace-pre-wrap text-sm text-gray-500">
                                                    {option.candidate.manifesto}
                                                </p>

                                            )}

                                        </div>

                                    </label>

                                );
                            })}

                        </div>

                        {position.allowAbstention ? (

                            <button
                                type="button"
                                onClick={() =>
                                    setSelections(
                                        (previous) => ({
                                            ...previous,
                                            [position.id]: [],
                                        }),
                                    )
                                }
                                className="text-sm font-medium text-brand-500"
                            >
                                Abstain / Clear Selection
                            </button>

                        ) : (

                            <p className="text-xs text-gray-500">
                                At least one selection is required.
                            </p>

                        )}

                    </fieldset>

                );
            })}

            {!confirming ? (

                <button
                    type="button"
                    disabled={
                        submitting ||
                        !active
                    }
                    onClick={reviewBallot}
                    className="rounded-lg bg-brand-500 px-5 py-3 text-sm font-medium text-white disabled:opacity-40"
                >
                    Review My Ballot
                </button>

            ) : (

                <div className="space-y-5 rounded-xl border border-gray-300 p-5 dark:border-gray-700">

                    <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
                        Confirm Your Vote
                    </h3>

                    <div className="space-y-4">

                        {ballot.positions.map(
                            (position) => {

                                const selectedOptions =
                                    position.options.filter(
                                        (option) =>
                                            (
                                                selections[position.id] ?? []
                                            ).includes(option.id),
                                    );

                                return (

                                    <div
                                        key={position.id}
                                        className="border-b border-gray-100 pb-3 dark:border-gray-800"
                                    >

                                        <p className="font-medium text-gray-800 dark:text-white">
                                            {position.title}
                                        </p>

                                        <p className="mt-1 text-sm text-gray-500">

                                            {selectedOptions.length
                                                ? selectedOptions.map(
                                                    (option) =>
                                                        option.candidate?.displayName ??
                                                        option.label,
                                                ).join(", ")
                                                : "Abstained"}

                                        </p>

                                    </div>

                                );
                            },
                        )}

                    </div>

                    <p className="text-sm font-medium text-amber-700 dark:text-amber-400">
                        Your submitted vote cannot be edited or withdrawn.
                    </p>

                    <div className="flex flex-wrap gap-3">

                        <button
                            type="button"
                            disabled={submitting}
                            onClick={() =>
                                setConfirming(false)
                            }
                            className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm dark:border-gray-700 dark:text-gray-300"
                        >
                            Edit Selections
                        </button>

                        <button
                            type="button"
                            disabled={
                                submitting ||
                                !active
                            }
                            onClick={() =>
                                void submitBallot()
                            }
                            className="rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white disabled:opacity-40"
                        >

                            {submitting
                                ? "Submitting Vote..."
                                : "Confirm & Submit Vote"}

                        </button>

                    </div>

                </div>

            )}

        </section>
    );
}