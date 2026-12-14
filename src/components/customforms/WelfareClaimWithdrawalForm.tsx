import {
    useState,
    type FormEvent,
} from "react";

import {
    OrganizationField,
    OrganizationFeedback,
    organizationInputClass,
    organizationSecondaryButtonClass,
} from "../customComponents/OrganizationSharedComponents";

interface Props {
    claimNumber: string;
    submitting: boolean;
    error?: string | null;

    onSubmit: (
        reason?: string,
    ) => Promise<boolean>;

    onCancel: () => void;
}

export default function WelfareClaimWithdrawalForm({
    claimNumber,
    submitting,
    error,
    onSubmit,
    onCancel,
}: Props) {
    const [reason, setReason] =
        useState("");

    const [confirmed, setConfirmed] =
        useState(false);

    async function handleSubmit(event: FormEvent) {
        event.preventDefault();

        if (!confirmed || submitting) {
            return;
        }

        await onSubmit(
            reason.trim() || undefined,
        );
    }

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="withdraw-claim-title"
            className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/60 p-4"
        >
            <form
                onSubmit={handleSubmit}
                className="w-full max-w-lg space-y-5 rounded-xl bg-white p-6 dark:bg-gray-900"
            >
                <h2
                    id="withdraw-claim-title"
                    className="text-lg font-semibold text-gray-800 dark:text-white"
                >
                    Withdraw claim
                </h2>

                <OrganizationFeedback error={error} />

                <p className="text-sm leading-6 text-gray-600 dark:text-gray-400">
                    You are about to withdraw claim{" "}
                    <strong>{claimNumber}</strong>.
                    This will stop its current processing.
                </p>

                <OrganizationField label="Reason for withdrawal">
                    <textarea
                        className={`${organizationInputClass} min-h-28`}
                        value={reason}
                        disabled={submitting}
                        maxLength={1000}
                        onChange={(event) =>
                            setReason(event.target.value)
                        }
                        placeholder="Explain why you are withdrawing this claim..."
                    />
                </OrganizationField>

                <label className="flex items-start gap-3 text-sm text-gray-600 dark:text-gray-400">
                    <input
                        type="checkbox"
                        checked={confirmed}
                        disabled={submitting}
                        onChange={(event) =>
                            setConfirmed(
                                event.target.checked,
                            )
                        }
                    />

                    I confirm that I want to withdraw
                    this welfare claim.
                </label>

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
                        disabled={!confirmed || submitting}
                        className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
                    >
                        {submitting
                            ? "Withdrawing..."
                            : "Withdraw claim"}
                    </button>
                </div>
            </form>
        </div>
    );
}