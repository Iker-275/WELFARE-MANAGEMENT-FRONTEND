import {
    useEffect,
    useRef,
    useState,
} from "react";

import electionService
    from "../../api/ElectionApi";

import ElectionStatusBadge
    from "./ElectionStatusBadge";

import {
    getElectionLifecycleActions,
} from "../../utils/electionLifecycleUtils";

import type {
    ElectionLifecycleActionConfig,
    ElectionLifecycleAction,
} from "../../utils/electionLifecycleUtils";

import {
    getApiError,
} from "../../utils/apiError";

import type {
    Election,
} from "../../types/ElectionType";

interface Props {
    election: Election;
    canManage?: boolean;
    loading?: boolean;
    onChanged: () => Promise<unknown>;
}

const primaryButton =
    "rounded-lg bg-brand-500 px-4 py-2.5 " +
    "text-sm font-medium text-white " +
    "hover:bg-brand-600 disabled:cursor-not-allowed " +
    "disabled:opacity-40";

const secondaryButton =
    "rounded-lg border border-gray-300 px-4 py-2.5 " +
    "text-sm font-medium text-gray-700 " +
    "dark:border-gray-700 dark:text-gray-300 " +
    "disabled:opacity-40";

const dangerButton =
    "rounded-lg border border-red-300 px-4 py-2.5 " +
    "text-sm font-medium text-red-600 " +
    "hover:bg-red-50 dark:border-red-500/30 " +
    "dark:text-red-400 dark:hover:bg-red-500/10 " +
    "disabled:opacity-40";

export default function ElectionLifecyclePanel({
    election,
    canManage = false,
    loading = false,
    onChanged,
}: Props) {

    const [now, setNow] =
        useState(Date.now());

    const [selectedAction, setSelectedAction] =
        useState<ElectionLifecycleActionConfig | null>(
            null,
        );

    const [reason, setReason] =
        useState("");

    const [submitting, setSubmitting] =
        useState(false);

    const [error, setError] =
        useState("");

    const [message, setMessage] =
        useState("");

    const mutationLock = useRef(false);

    useEffect(() => {
        const timer = window.setInterval(
            () => setNow(Date.now()),
            1000,
        );

        return () => {
            window.clearInterval(timer);
        };
    }, []);

    useEffect(() => {
        setSelectedAction(null);
        setReason("");
    }, [election.id, election.status]);

    const actions =
        getElectionLifecycleActions(
            election,
            now,
        );

    const busy =
        submitting || loading;

    function selectAction(
        action: ElectionLifecycleActionConfig,
    ) {
        if (
            !canManage ||
            busy ||
            !action.enabled
        ) {
            return;
        }

        setError("");
        setMessage("");
        setReason("");
        setSelectedAction(action);
    }

    function closeConfirmation() {
        if (submitting) return;

        setSelectedAction(null);
        setReason("");
        setError("");
    }

    async function executeAction(
        action: ElectionLifecycleAction,
    ) {
        switch (action) {

            case "PUBLISH":
                return electionService.publishElection(
                    election.id,
                );

            case "OPEN_NOMINATIONS":
                return electionService.openNominations(
                    election.id,
                );

            case "CLOSE_NOMINATIONS":
                return electionService.closeNominations(
                    election.id,
                );

            case "OPEN_VOTING":
                return electionService.openVoting(
                    election.id,
                );

            case "CLOSE_VOTING":
                return electionService.closeVoting(
                    election.id,
                );

            case "PUBLISH_RESULTS":
                return electionService.publishResults(
                    election.id,
                );

            case "COMPLETE":
                return electionService.completeElection(
                    election.id,
                );

            case "CANCEL":
                return electionService.cancelElection(
                    election.id,
                    reason.trim(),
                );
        }
    }

    async function handleConfirm() {

        if (
            !selectedAction ||
            !canManage ||
            busy ||
            mutationLock.current
        ) {
            return;
        }

        // Revalidate against the latest local time.

        const currentAction =
            getElectionLifecycleActions(
                election,
                Date.now(),
            ).find(
                (item) =>
                    item.action ===
                    selectedAction.action,
            );

        if (!currentAction?.enabled) {

            setError(
                currentAction?.disabledReason ||
                "This action is no longer available.",
            );

            return;
        }

        if (
            selectedAction.action === "CANCEL" &&
            (
                !reason.trim() ||
                reason.trim().length > 2000
            )
        ) {
            setError(
                "A cancellation reason between " +
                "1 and 2000 characters is required.",
            );

            return;
        }

        mutationLock.current = true;

        setSubmitting(true);
        setError("");
        setMessage("");

        try {
            const response =
                await executeAction(
                    selectedAction.action,
                );

            if (!response.success) {
                throw new Error(
                    response.message ||
                    "Unable to perform election action.",
                );
            }

            setMessage(
                response.message ||
                `${selectedAction.label} completed successfully.`,
            );

            setSelectedAction(null);
            setReason("");

            try {
                const refreshed =
                    await onChanged();

                if (refreshed === false) {
                    setError(
                        "The action succeeded, but election " +
                        "details could not be refreshed. " +
                        "Refresh before performing another action.",
                    );
                }
            } catch {
                setError(
                    "The action succeeded. Refresh the " +
                    "election to retrieve its latest status.",
                );
            }

        } catch (err) {

            setError(
                getApiError(err).message,
            );

        } finally {

            mutationLock.current = false;
            setSubmitting(false);
        }
    }

    return (
        <section className="space-y-5">

            {/* HEADER */}

            <div className="flex flex-wrap items-center justify-between gap-3">

                <div>

                    <h2 className="text-lg font-semibold text-gray-800 dark:text-white">
                        Election Lifecycle
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        Manage the progression of this election.
                    </p>

                </div>

                <ElectionStatusBadge
                    status={election.status}
                />

            </div>

            {/* FEEDBACK */}

            {error && (
                <div
                    role="alert"
                    className="rounded-lg bg-red-50 p-3 text-sm text-red-600 dark:bg-red-500/10 dark:text-red-400"
                >
                    {error}
                </div>
            )}

            {message && (
                <div
                    role="status"
                    className="rounded-lg bg-green-50 p-3 text-sm text-green-700 dark:bg-green-500/10 dark:text-green-400"
                >
                    {message}
                </div>
            )}

            {/* ACTIONS */}

            {!canManage ? (

                <div className="rounded-lg bg-gray-50 p-4 text-sm text-gray-500 dark:bg-gray-800">
                    Election lifecycle management is read-only.
                </div>

            ) : actions.length === 0 ? (

                <div className="rounded-lg bg-gray-50 p-4 text-sm text-gray-500 dark:bg-gray-800">

                    {election.status === "COMPLETED"
                        ? "This election has been completed."
                        : election.status === "CANCELLED"
                            ? "This election has been cancelled."
                            : "No lifecycle actions are currently available."}

                </div>

            ) : (

                <div className="grid gap-4 lg:grid-cols-2">

                    {actions.map((action) => (

                        <div
                            key={action.action}
                            className="flex flex-col justify-between gap-4 rounded-xl border border-gray-200 p-5 dark:border-gray-800"
                        >

                            <div>

                                <h3 className="font-medium text-gray-800 dark:text-white">
                                    {action.label}
                                </h3>

                                <p className="mt-2 text-sm leading-relaxed text-gray-500">
                                    {action.description}
                                </p>

                                {!action.enabled &&
                                    action.disabledReason && (

                                        <div className="mt-3 rounded-lg bg-amber-50 p-3 text-xs text-amber-700 dark:bg-amber-500/10 dark:text-amber-400">

                                            {action.disabledReason}

                                        </div>

                                    )}

                            </div>

                            <div>

                                <button
                                    type="button"
                                    disabled={
                                        busy ||
                                        !action.enabled ||
                                        Boolean(selectedAction)
                                    }
                                    className={
                                        action.destructive
                                            ? dangerButton
                                            : primaryButton
                                    }
                                    onClick={() =>
                                        selectAction(action)
                                    }
                                >
                                    {action.label}
                                </button>

                            </div>

                        </div>

                    ))}

                </div>

            )}

            {/* CONFIRMATION */}

            {selectedAction && (

                <div
                    role="dialog"
                    aria-labelledby="election-action-confirmation"
                    className="space-y-4 rounded-xl border border-gray-300 bg-gray-50 p-5 dark:border-gray-700 dark:bg-gray-800"
                >

                    <h3
                        id="election-action-confirmation"
                        className="text-lg font-semibold text-gray-800 dark:text-white"
                    >
                        Confirm {selectedAction.label}
                    </h3>

                    <p className="text-sm text-gray-600 dark:text-gray-300">
                        {selectedAction.description}
                    </p>

                    <div className="rounded-lg border border-gray-200 bg-white p-3 dark:border-gray-700 dark:bg-gray-900">

                        <p className="text-xs text-gray-500">
                            Election
                        </p>

                        <p className="mt-1 font-medium text-gray-800 dark:text-white">
                            {election.title}
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                            {election.electionNumber}
                        </p>

                    </div>

                    {selectedAction.action === "CANCEL" && (

                        <div>

                            <label
                                htmlFor="election-cancellation-reason"
                                className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
                            >
                                Cancellation Reason *
                            </label>

                            <textarea
                                id="election-cancellation-reason"
                                value={reason}
                                maxLength={2000}
                                rows={4}
                                disabled={submitting}
                                placeholder="Explain why this election is being cancelled..."
                                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                                onChange={(event) =>
                                    setReason(
                                        event.target.value,
                                    )
                                }
                            />

                            <p className="mt-1 text-right text-xs text-gray-500">
                                {reason.length}/2000
                            </p>

                        </div>

                    )}

                    <div className="flex flex-wrap justify-end gap-3">

                        <button
                            type="button"
                            disabled={submitting}
                            className={secondaryButton}
                            onClick={closeConfirmation}
                        >
                            Go Back
                        </button>

                        <button
                            type="button"
                            disabled={
                                busy ||
                                (
                                    selectedAction.action ===
                                        "CANCEL" &&
                                    !reason.trim()
                                )
                            }
                            className={
                                selectedAction.destructive
                                    ? "rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-40"
                                    : primaryButton
                            }
                            onClick={() =>
                                void handleConfirm()
                            }
                        >
                            {submitting
                                ? "Processing..."
                                : `Confirm ${selectedAction.label}`}
                        </button>

                    </div>

                </div>

            )}

        </section>
    );
}