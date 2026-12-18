import { useState } from "react";

import type { FormEvent } from "react";

import type {
    ElectionCandidate,
    ElectionCandidateReviewDecision,
    ReviewElectionCandidateDto,
} from "../../types/ElectionNominationType";

import {
    getCandidateReviewDecisions,
    formatElectionEnum,
} from "../../utils/electionNominationUtils";

import {
    getApiError,
} from "../../utils/apiError";

interface Props {
    candidate: ElectionCandidate;
    submitting?: boolean;

    onSubmit: (
        payload: ReviewElectionCandidateDto,
    ) => Promise<void>;

    onCancel: () => void;
}

export default function ElectionCandidateReviewForm({
    candidate,
    submitting = false,
    onSubmit,
    onCancel,
}: Props) {

    const decisions =
        getCandidateReviewDecisions(candidate.status);

    const [decision, setDecision] =
        useState<ElectionCandidateReviewDecision | "">("");

    const [reason, setReason] =
        useState("");

    const [error, setError] =
        useState("");

    const requiresReason =
        decision === "REJECTED" ||
        decision === "DISQUALIFIED";

    async function handleSubmit(
        event: FormEvent<HTMLFormElement>,
    ) {
        event.preventDefault();

        if (submitting) return;

        setError("");

        if (
            !decision ||
            !decisions.includes(decision)
        ) {
            setError("Select a valid review decision.");
            return;
        }

        if (requiresReason && !reason.trim()) {
            setError("A review reason is required.");
            return;
        }

        try {
            await onSubmit({
                status: decision,
                reason: reason.trim() || null,
            });
        } catch (err) {
            setError(getApiError(err).message);
        }
    }

    return (
        <form
            onSubmit={handleSubmit}
            className="space-y-5"
        >
            <div>
                <h3 className="font-semibold text-gray-800 dark:text-white">
                    Review Candidate
                </h3>

                <p className="mt-1 text-sm text-gray-500">
                    {candidate.displayName}
                    {" — "}
                    {candidate.position.title}
                </p>
            </div>

            {error && (
                <p
                    role="alert"
                    className="rounded-lg bg-red-50 p-3 text-sm text-red-600"
                >
                    {error}
                </p>
            )}

            <div>
                <label
                    htmlFor="candidate-review-decision"
                    className="mb-2 block text-sm font-medium dark:text-gray-300"
                >
                    Review Decision
                </label>

                <select
                    id="candidate-review-decision"
                    value={decision}
                    required
                    disabled={submitting}
                    className="w-full rounded-lg border border-gray-300 bg-transparent p-3 text-sm dark:border-gray-700 dark:text-white"
                    onChange={(event) =>
                        setDecision(
                            event.target.value as
                                ElectionCandidateReviewDecision | "",
                        )
                    }
                >
                    <option value="">
                        Select decision
                    </option>

                    {decisions.map((item) => (
                        <option key={item} value={item}>
                            {formatElectionEnum(item)}
                        </option>
                    ))}
                </select>
            </div>

            <div>
                <label
                    htmlFor="candidate-review-reason"
                    className="mb-2 block text-sm font-medium dark:text-gray-300"
                >
                    Reason
                    {requiresReason
                        ? " (Required)"
                        : " (Optional)"}
                </label>

                <textarea
                    id="candidate-review-reason"
                    value={reason}
                    required={requiresReason}
                    maxLength={2000}
                    rows={4}
                    disabled={submitting}
                    className="w-full rounded-lg border border-gray-300 bg-transparent p-3 text-sm dark:border-gray-700 dark:text-white"
                    onChange={(event) =>
                        setReason(event.target.value)
                    }
                />
            </div>

            <div className="flex justify-end gap-3">

                <button
                    type="button"
                    disabled={submitting}
                    onClick={onCancel}
                    className="rounded-lg border px-4 py-2.5 text-sm dark:border-gray-700 dark:text-gray-300"
                >
                    Cancel
                </button>

                <button
                    type="submit"
                    disabled={
                        submitting ||
                        !decision ||
                        (requiresReason && !reason.trim())
                    }
                    className="rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50"
                >
                    {submitting
                        ? "Saving..."
                        : "Confirm Decision"}
                </button>

            </div>
        </form>
    );
}