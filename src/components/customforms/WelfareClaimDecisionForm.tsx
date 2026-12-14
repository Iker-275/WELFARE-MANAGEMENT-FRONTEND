import {
    useState,
    type FormEvent,
} from "react";

import type {
    WelfareClaimDecisionType,
} from "../../types/WelfareClaimType";

import type {
    WelfareRejectionPolicy,
} from "../../types/WelfareWorkflowType";

import type {
    WelfareClaimDecisionDto,
} from "../../types/WelfareClaimApiType";

import {
    OrganizationField,
    OrganizationFeedback,
    OrganizationConfirmation,
    organizationInputClass,
    organizationButtonClass,
    organizationSecondaryButtonClass,
} from "../customComponents/OrganizationSharedComponents";

interface Props {
    claimNumber: string;
    rejectionPolicy: WelfareRejectionPolicy;

    submitting: boolean;
    disabled?: boolean;

    onSubmit: (
        payload: WelfareClaimDecisionDto,
    ) => Promise<boolean>;

    onCancel: () => void;
}

export default function WelfareClaimDecisionForm({
    claimNumber,
    rejectionPolicy,
    submitting,
    disabled = false,
    onSubmit,
    onCancel,
}: Props) {
    const [decision, setDecision] =
        useState<WelfareClaimDecisionType | "">("");

    const [comments, setComments] =
        useState("");

    const [error, setError] =
        useState<string | null>(null);

    const [confirmation, setConfirmation] =
        useState<WelfareClaimDecisionDto | null>(
            null,
        );

    async function handleSubmit(event: FormEvent) {
        event.preventDefault();

        setError(null);

        if (disabled || submitting) {
            return;
        }

        if (!decision) {
            setError(
                "Please select an approval decision.",
            );

            return;
        }

        if (
            decision === "REJECT" &&
            !comments.trim()
        ) {
            setError(
                "Please provide a reason for rejection.",
            );

            return;
        }

        setConfirmation({
            decision,
            comments: comments.trim() || null,
        });
    }

    return (
        <>
            <form
                onSubmit={handleSubmit}
                className="space-y-6"
            >
                <OrganizationFeedback error={error} />

                <fieldset
                    disabled={submitting || disabled}
                    className="space-y-4"
                >
                    <legend className="mb-3 font-medium text-gray-800 dark:text-white">
                        Select your decision
                    </legend>

                    <label
                        className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 ${
                            decision === "APPROVE"
                                ? "border-green-500 bg-green-50 dark:bg-green-500/10"
                                : "border-gray-200 dark:border-gray-800"
                        }`}
                    >
                        <input
                            type="radio"
                            name="claim-decision"
                            value="APPROVE"
                            checked={
                                decision === "APPROVE"
                            }
                            onChange={() =>
                                setDecision("APPROVE")
                            }
                        />

                        <div>
                            <p className="font-medium text-green-700 dark:text-green-400">
                                Approve claim
                            </p>

                            <p className="mt-1 text-sm text-gray-500">
                                Record your approval for
                                the current workflow stage.
                            </p>
                        </div>
                    </label>

                    <label
                        className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 ${
                            decision === "REJECT"
                                ? "border-red-500 bg-red-50 dark:bg-red-500/10"
                                : "border-gray-200 dark:border-gray-800"
                        }`}
                    >
                        <input
                            type="radio"
                            name="claim-decision"
                            value="REJECT"
                            checked={
                                decision === "REJECT"
                            }
                            onChange={() =>
                                setDecision("REJECT")
                            }
                        />

                        <div>
                            <p className="font-medium text-red-700 dark:text-red-400">
                                Reject claim
                            </p>

                            <p className="mt-1 text-sm text-gray-500">
                                Record a rejection according
                                to the configured stage policy.
                            </p>
                        </div>
                    </label>

                    {decision === "REJECT" && (
                        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-400">
                            {rejectionPolicy ===
                            "RETURN_FOR_CORRECTION"
                                ? "This stage uses the return-for-correction policy. The backend will determine the resulting claim transition."
                                : "This stage uses the reject-claim policy. The backend will determine the resulting claim transition."}
                        </div>
                    )}

                    <OrganizationField
                        label="Decision comments"
                        required={decision === "REJECT"}
                    >
                        <textarea
                            className={`${organizationInputClass} min-h-32`}
                            value={comments}
                            maxLength={2000}
                            required={decision === "REJECT"}
                            onChange={(event) =>
                                setComments(
                                    event.target.value,
                                )
                            }
                            placeholder="Provide relevant information supporting your decision..."
                        />

                        <p className="mt-1 text-xs text-gray-500">
                            {comments.length}/2000
                        </p>
                    </OrganizationField>
                </fieldset>

                <div className="flex justify-end gap-3">
                    <button
                        type="button"
                        disabled={submitting}
                        className={organizationSecondaryButtonClass}
                        onClick={onCancel}
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        disabled={
                            submitting ||
                            disabled ||
                            !decision
                        }
                        className={organizationButtonClass}
                    >
                        {submitting
                            ? "Submitting..."
                            : "Review decision"}
                    </button>
                </div>
            </form>

            {confirmation && (
                <OrganizationConfirmation
                    title={
                        confirmation.decision === "APPROVE"
                            ? "Confirm approval"
                            : "Confirm rejection"
                    }
                    description={`Record your ${confirmation.decision.toLowerCase()} decision for claim "${claimNumber}"? Your decision will be processed according to the current approval stage.`}
                    confirmLabel={
                        confirmation.decision === "APPROVE"
                            ? "Confirm approval"
                            : "Confirm rejection"
                    }
                    onConfirm={() =>
                        onSubmit(confirmation)
                    }
                    onClose={() =>
                        setConfirmation(null)
                    }
                />
            )}
        </>
    );
}