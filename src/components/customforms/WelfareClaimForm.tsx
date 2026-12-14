import {
    useState,
    type FormEvent,
} from "react";

import {
    WELFARE_CLAIM_TYPES,
    type WelfareClaimType,
} from "../../types/WelfareWorkflowType";

import type {
    WelfareClaim,
} from "../../types/WelfareClaimType";

import type {
    CreateWelfareClaimDto,
} from "../../types/WelfareClaimApiType";

import {
    OrganizationField,
    OrganizationFeedback,
    organizationInputClass,
    organizationButtonClass,
    organizationSecondaryButtonClass,
} from "../customComponents/OrganizationSharedComponents";

import {
    formatClaimEnum,
} from "../../utils/welfareClaimUtils";

interface Props {
    initialData?: WelfareClaim;
    submitting?: boolean;

    onSubmit: (
        payload: CreateWelfareClaimDto,
    ) => Promise<void>;

    onCancel: () => void;
}

export default function WelfareClaimForm({
    initialData,
    submitting = false,
    onSubmit,
    onCancel,
}: Props) {
    const [claimType, setClaimType] =
        useState<WelfareClaimType>(
            initialData?.claimType || "MEDICAL",
        );

    const [title, setTitle] = useState(
        initialData?.title || "",
    );

    const [description, setDescription] =
        useState(initialData?.description || "");

    const [amount, setAmount] = useState(
        initialData?.requestedAmount != null
            ? String(initialData.requestedAmount)
            : "",
    );

    const [currency, setCurrency] = useState(
        initialData?.currency || "KES",
    );

    const [dependantId, setDependantId] =
        useState(initialData?.dependantId || "");

    const [beneficiaryName, setBeneficiaryName] =
        useState(initialData?.beneficiaryName || "");

    const [
        beneficiaryRelationship,
        setBeneficiaryRelationship,
    ] = useState(
        initialData?.beneficiaryRelationship || "",
    );

    const [validationError, setValidationError] =
        useState<string | null>(null);

    async function handleSubmit(event: FormEvent) {
        event.preventDefault();

        setValidationError(null);

        if (!title.trim() || !description.trim()) {
            setValidationError(
                "Please provide the claim title and description.",
            );

            return;
        }

        if (
            !/^\d+(\.\d{1,2})?$/.test(amount.trim()) ||
            Number(amount) <= 0 ||
            Number(amount) > 9999999999.99
        ) {
            setValidationError(
                "Enter a valid positive amount with at most two decimal places.",
            );

            return;
        }

        if (!/^[A-Z]{3}$/.test(currency.trim())) {
            setValidationError(
                "Enter a valid three-letter currency code.",
            );

            return;
        }

        await onSubmit({
            claimType,
            title: title.trim(),
            description: description.trim(),
            requestedAmount: amount.trim(),
            currency: currency.trim(),
            dependantId: dependantId.trim() || null,
            beneficiaryName:
                beneficiaryName.trim() || null,
            beneficiaryRelationship:
                beneficiaryRelationship.trim() || null,
        });
    }

    return (
        <form
            onSubmit={handleSubmit}
            className="space-y-6"
        >
            <OrganizationFeedback
                error={validationError}
            />

            <fieldset
                disabled={submitting}
                className="space-y-5"
            >
                <div className="grid gap-5 md:grid-cols-2">
                    <OrganizationField
                        label="Claim type"
                        required
                    >
                        <select
                            className={organizationInputClass}
                            value={claimType}
                            onChange={(event) =>
                                setClaimType(
                                    event.target.value as WelfareClaimType,
                                )
                            }
                        >
                            {WELFARE_CLAIM_TYPES.map(
                                (type) => (
                                    <option
                                        key={type}
                                        value={type}
                                    >
                                        {formatClaimEnum(type)}
                                    </option>
                                ),
                            )}
                        </select>
                    </OrganizationField>

                    <OrganizationField
                        label="Claim title"
                        required
                    >
                        <input
                            className={organizationInputClass}
                            value={title}
                            maxLength={200}
                            required
                            onChange={(event) =>
                                setTitle(event.target.value)
                            }
                            placeholder="e.g. Hospital expenses"
                        />
                    </OrganizationField>
                </div>

                <OrganizationField
                    label="Description"
                    required
                >
                    <textarea
                        className={`${organizationInputClass} min-h-32`}
                        value={description}
                        maxLength={10000}
                        required
                        onChange={(event) =>
                            setDescription(
                                event.target.value,
                            )
                        }
                        placeholder="Explain why you are requesting welfare assistance."
                    />
                </OrganizationField>

                <div className="grid gap-5 md:grid-cols-2">
                    <OrganizationField
                        label="Requested amount"
                        required
                    >
                        <input
                            className={organizationInputClass}
                            inputMode="decimal"
                            value={amount}
                            required
                            onChange={(event) =>
                                setAmount(event.target.value)
                            }
                            placeholder="0.00"
                        />
                    </OrganizationField>

                    <OrganizationField
                        label="Currency"
                        required
                    >
                        <input
                            className={organizationInputClass}
                            value={currency}
                            maxLength={3}
                            required
                            onChange={(event) =>
                                setCurrency(
                                    event.target.value.toUpperCase(),
                                )
                            }
                        />
                    </OrganizationField>
                </div>

                <div className="border-t border-gray-200 pt-5 dark:border-gray-800">
                    <h3 className="mb-4 font-semibold text-gray-800 dark:text-white">
                        Beneficiary information
                    </h3>

                    <div className="grid gap-5 md:grid-cols-2">
                        <OrganizationField
                            label="Beneficiary name"
                        >
                            <input
                                className={organizationInputClass}
                                value={beneficiaryName}
                                maxLength={200}
                                onChange={(event) =>
                                    setBeneficiaryName(
                                        event.target.value,
                                    )
                                }
                            />
                        </OrganizationField>

                        <OrganizationField
                            label="Relationship"
                        >
                            <input
                                className={organizationInputClass}
                                value={beneficiaryRelationship}
                                maxLength={100}
                                onChange={(event) =>
                                    setBeneficiaryRelationship(
                                        event.target.value,
                                    )
                                }
                                placeholder="Self, spouse, child..."
                            />
                        </OrganizationField>
                    </div>

                    <div className="mt-5">
                        <OrganizationField
                            label="Registered dependant ID (optional)"
                        >
                            <input
                                className={organizationInputClass}
                                value={dependantId}
                                onChange={(event) =>
                                    setDependantId(
                                        event.target.value,
                                    )
                                }
                                placeholder="Registered dependant ID"
                            />
                        </OrganizationField>
                    </div>
                </div>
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
                    disabled={submitting}
                    className={organizationButtonClass}
                >
                    {submitting
                        ? "Saving..."
                        : initialData
                          ? "Save changes"
                          : "Create draft claim"}
                </button>
            </div>
        </form>
    );
}