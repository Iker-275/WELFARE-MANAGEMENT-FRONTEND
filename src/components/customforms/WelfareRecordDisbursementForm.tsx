import {
    useState,
    type FormEvent,
} from "react";

import {
    WELFARE_DISBURSEMENT_METHODS,
    WELFARE_DISBURSEMENT_METHOD_LABELS,
    type WelfareDisbursementMethod,
    type WelfareDisbursementSummary,
    type RecordWelfareDisbursementDto,
} from "../../types/WelfareClaimDisbursementType";

import {
    OrganizationField,
    OrganizationFeedback,
    OrganizationConfirmation,
    organizationInputClass,
    organizationButtonClass,
    organizationSecondaryButtonClass,
} from "../customComponents/OrganizationSharedComponents";

import {
    formatClaimAmount,
} from "../../utils/welfareClaimUtils";

import {
    validateDisbursementAmount,
    getLocalDisbursementDateTime,
    toDisbursementMinorUnits,
} from "../../utils/welfareClaimDisbursementUtils";

interface Props {
    summary: WelfareDisbursementSummary;

    beneficiaryName?: string | null;
    approvedAt?: string | null;

    submitting: boolean;
    error?: string | null;

    onSubmit: (
        payload: RecordWelfareDisbursementDto,
    ) => Promise<boolean>;

    onCancel: () => void;
}

export default function WelfareRecordDisbursementForm({
    summary,
    beneficiaryName,
    approvedAt,
    submitting,
    error,
    onSubmit,
    onCancel,
}: Props) {
    const [amount, setAmount] =
        useState("");

    const [method, setMethod] =
        useState<WelfareDisbursementMethod | "">("");

    const [reference, setReference] =
        useState("");

    const [beneficiary, setBeneficiary] =
        useState(beneficiaryName ?? "");

    const [remarks, setRemarks] =
        useState("");

    const [disbursedAt, setDisbursedAt] =
        useState(
            getLocalDisbursementDateTime(),
        );

    const [paymentConfirmed, setPaymentConfirmed] =
        useState(false);

    const [validationError, setValidationError] =
        useState<string | null>(null);

    const [confirmation, setConfirmation] =
        useState<RecordWelfareDisbursementDto | null>(
            null,
        );

    const remainingMinorUnits =
        toDisbursementMinorUnits(
            summary.remainingAmount,
        );

    const amountMinorUnits =
        toDisbursementMinorUnits(amount);

    const projectedRemaining =
        remainingMinorUnits !== null &&
        amountMinorUnits !== null &&
        amountMinorUnits > 0 &&
        amountMinorUnits <= remainingMinorUnits
            ? (
                  (remainingMinorUnits -
                      amountMinorUnits) /
                  100
              ).toFixed(2)
            : null;

    // ==================================================
    // VALIDATE FORM
    // ==================================================

    function handleSubmit(event: FormEvent) {
        event.preventDefault();

        setValidationError(null);

        if (submitting || !summary.canDisburse) {
            return;
        }

        const amountError =
            validateDisbursementAmount(
                amount,
                summary.remainingAmount,
            );

        if (amountError) {
            setValidationError(amountError);
            return;
        }

        if (!method) {
            setValidationError(
                "Select a payment method.",
            );

            return;
        }

        if (!reference.trim()) {
            setValidationError(
                "Payment reference is required.",
            );

            return;
        }

        if (!beneficiary.trim()) {
            setValidationError(
                "Beneficiary name is required.",
            );

            return;
        }

        const paymentDate =
            new Date(disbursedAt);

        if (
            !Number.isFinite(
                paymentDate.getTime(),
            )
        ) {
            setValidationError(
                "Enter a valid disbursement date.",
            );

            return;
        }

        if (
            paymentDate.getTime() > Date.now()
        ) {
            setValidationError(
                "Disbursement date cannot be in the future.",
            );

            return;
        }

        if (
            approvedAt &&
            paymentDate.getTime() <
                new Date(approvedAt).getTime()
        ) {
            setValidationError(
                "Disbursement date cannot be earlier than the claim approval date.",
            );

            return;
        }

        if (!paymentConfirmed) {
            setValidationError(
                "Confirm that the payment has already been completed.",
            );

            return;
        }

        setConfirmation({
            amount: amount.trim(),

            method,

            reference:
                reference.trim().toUpperCase(),

            beneficiaryName:
                beneficiary.trim(),

            remarks:
                remarks.trim() || null,

            disbursedAt:
                paymentDate.toISOString(),
        });
    }

    return (
        <>
            <form
                onSubmit={handleSubmit}
                className="space-y-6"
            >
                <OrganizationFeedback
                    error={validationError || error}
                />

                <div className="rounded-xl border border-gray-200 p-5 dark:border-gray-800">
                    <p className="text-sm text-gray-500">
                        Available disbursement balance
                    </p>

                    <p className="mt-2 text-2xl font-semibold text-gray-800 dark:text-white">
                        {formatClaimAmount(
                            summary.remainingAmount,
                            summary.currency,
                        )}
                    </p>
                </div>

                <fieldset
                    disabled={
                        submitting ||
                        !summary.canDisburse
                    }
                    className="space-y-5"
                >
                    <div className="grid gap-5 sm:grid-cols-2">
                        <OrganizationField
                            label={`Amount (${summary.currency})`}
                            required
                        >
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    inputMode="decimal"
                                    required
                                    maxLength={13}
                                    className={organizationInputClass}
                                    value={amount}
                                    placeholder="0.00"
                                    onChange={(event) =>
                                        setAmount(
                                            event.target.value,
                                        )
                                    }
                                />

                                <button
                                    type="button"
                                    className={`${organizationSecondaryButtonClass} whitespace-nowrap`}
                                    onClick={() =>
                                        setAmount(
                                            summary.remainingAmount,
                                        )
                                    }
                                >
                                    Full balance
                                </button>
                            </div>
                        </OrganizationField>

                        <OrganizationField
                            label="Payment method"
                            required
                        >
                            <select
                                required
                                className={organizationInputClass}
                                value={method}
                                onChange={(event) =>
                                    setMethod(
                                        event.target.value as
                                            WelfareDisbursementMethod,
                                    )
                                }
                            >
                                <option value="">
                                    Select payment method
                                </option>

                                {WELFARE_DISBURSEMENT_METHODS.map(
                                    (item) => (
                                        <option
                                            key={item}
                                            value={item}
                                        >
                                            {
                                                WELFARE_DISBURSEMENT_METHOD_LABELS[item]
                                            }
                                        </option>
                                    ),
                                )}
                            </select>
                        </OrganizationField>

                        <OrganizationField
                            label="Payment reference"
                            required
                        >
                            <input
                                required
                                maxLength={150}
                                className={organizationInputClass}
                                value={reference}
                                onChange={(event) =>
                                    setReference(
                                        event.target.value,
                                    )
                                }
                                placeholder="Transaction or voucher reference"
                            />
                        </OrganizationField>

                        <OrganizationField
                            label="Beneficiary name"
                            required
                        >
                            <input
                                required
                                maxLength={255}
                                className={organizationInputClass}
                                value={beneficiary}
                                onChange={(event) =>
                                    setBeneficiary(
                                        event.target.value,
                                    )
                                }
                                placeholder="Full beneficiary name"
                            />
                        </OrganizationField>

                        <OrganizationField
                            label="Disbursement date and time"
                            required
                        >
                            <input
                                type="datetime-local"
                                step={1}
                                required
                                className={organizationInputClass}
                                value={disbursedAt}
                                max={
                                    getLocalDisbursementDateTime()
                                }
                                onChange={(event) =>
                                    setDisbursedAt(
                                        event.target.value,
                                    )
                                }
                            />

                            <p className="mt-1 text-xs text-gray-500">
                                Enter the actual completed
                                payment date in your local time.
                            </p>
                        </OrganizationField>
                    </div>

                    <OrganizationField label="Remarks">
                        <textarea
                            className={`${organizationInputClass} min-h-28`}
                            maxLength={1000}
                            value={remarks}
                            onChange={(event) =>
                                setRemarks(
                                    event.target.value,
                                )
                            }
                            placeholder="Optional payment remarks..."
                        />

                        <p className="mt-1 text-xs text-gray-500">
                            {remarks.length}/1000
                        </p>
                    </OrganizationField>

                    {projectedRemaining !== null && (
                        <div className="space-y-3 rounded-xl border border-gray-200 p-4 dark:border-gray-800">
                            <div className="flex justify-between gap-3 text-sm">
                                <span className="text-gray-500">
                                    Remaining after disbursement
                                </span>

                                <span className="font-semibold text-gray-800 dark:text-white">
                                    {formatClaimAmount(
                                        projectedRemaining,
                                        summary.currency,
                                    )}
                                </span>
                            </div>

                            <p className="text-xs text-gray-500">
                                {projectedRemaining === "0.00"
                                    ? "This payment would fully disburse the claim."
                                    : "This payment would partially disburse the claim."}
                            </p>
                        </div>
                    )}

                    <label className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-400">
                        <input
                            type="checkbox"
                            required
                            checked={paymentConfirmed}
                            onChange={(event) =>
                                setPaymentConfirmed(
                                    event.target.checked,
                                )
                            }
                        />

                        <span>
                            I confirm that this payment has
                            already been completed and the
                            payment reference is accurate.
                            Recording this disbursement does
                            not initiate a new payment.
                        </span>
                    </label>
                </fieldset>

                <div className="flex flex-wrap justify-end gap-3">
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
                            !paymentConfirmed ||
                            !summary.canDisburse
                        }
                        className={organizationButtonClass}
                    >
                        {submitting
                            ? "Recording..."
                            : "Review disbursement"}
                    </button>
                </div>
            </form>

            {confirmation && (
                <OrganizationConfirmation
                    title="Confirm disbursement"
                    description={`Record a completed payment of ${formatClaimAmount(
                        confirmation.amount,
                        summary.currency,
                    )} to ${confirmation.beneficiaryName}, using reference "${confirmation.reference}"?`}
                    confirmLabel="Record disbursement"
                    onConfirm={async () => {
                        if (!summary.canDisburse) {
                            return false;
                        }

                        return onSubmit(confirmation);
                    }}
                    onClose={() =>
                        setConfirmation(null)
                    }
                />
            )}
        </>
    );
}