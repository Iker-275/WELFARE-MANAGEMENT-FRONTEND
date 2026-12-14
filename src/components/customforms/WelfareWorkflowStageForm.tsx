import { useState } from "react";

import type { FormEvent } from "react";

import {
    WELFARE_APPROVAL_POLICIES,
    WELFARE_REJECTION_POLICIES,
} from "../../types/WelfareWorkflowType";

import type {
    WelfareWorkflowStage,
    WelfareApprovalPolicy,
    WelfareRejectionPolicy,
    CreateWelfareWorkflowStageDto,
} from "../../types/WelfareWorkflowType";

import {
    APPROVAL_POLICY_LABELS,
    APPROVAL_POLICY_DESCRIPTIONS,
    REJECTION_POLICY_LABELS,
} from "../../utils/welfareWorkflowUtils";

import {
    WelfareField,
    WelfareFeedback,
    welfareInputClass,
    welfareButtonClass,
    welfareSecondaryButtonClass,
} from "../customComponents/WelfareWorkflowSharedComponents";

interface Props {
    initialData?: WelfareWorkflowStage;
    stageCount: number;
    submitting: boolean;

    onSubmit: (
        payload: CreateWelfareWorkflowStageDto,
    ) => Promise<boolean>;

    onCancel: () => void;
}

export default function WelfareWorkflowStageForm({
    initialData,
    stageCount,
    submitting,
    onSubmit,
    onCancel,
}: Props) {
    const [name, setName] = useState(
        initialData?.name ?? "",
    );

    const [description, setDescription] = useState(
        initialData?.description ?? "",
    );

    const [stageOrder, setStageOrder] = useState(
        initialData?.stageOrder ?? stageCount + 1,
    );

    const [approvalPolicy, setApprovalPolicy] =
        useState<WelfareApprovalPolicy>(
            initialData?.approvalPolicy ?? "ANY_ONE",
        );

    const [minimumApprovals, setMinimumApprovals] =
        useState(
            initialData?.minimumApprovals ?? 1,
        );

    const [rejectionPolicy, setRejectionPolicy] =
        useState<WelfareRejectionPolicy>(
            initialData?.rejectionPolicy ??
                "REJECT_CLAIM",
        );

    const [isActive, setIsActive] = useState(
        initialData?.isActive ?? true,
    );

    const [error, setError] = useState("");

    const handleSubmit = async (
        event: FormEvent<HTMLFormElement>,
    ) => {
        event.preventDefault();

        setError("");

        if (name.trim().length < 2) {
            setError(
                "Enter a valid approval stage name.",
            );

            return;
        }

        if (
            approvalPolicy === "MINIMUM_COUNT" &&
            (!Number.isInteger(minimumApprovals) ||
                minimumApprovals < 1)
        ) {
            setError(
                "Minimum approvals must be a positive whole number.",
            );

            return;
        }

        await onSubmit({
            name: name.trim(),
            description: description.trim() || null,

            approvalPolicy,

            minimumApprovals:
                approvalPolicy === "MINIMUM_COUNT"
                    ? minimumApprovals
                    : null,

            rejectionPolicy,
            isActive,

            ...(!initialData ? { stageOrder } : {}),
        });
    };

    return (
        <form
            onSubmit={handleSubmit}
            className="space-y-5"
        >
            <WelfareFeedback error={error} />

            <WelfareField label="Stage name" required>
                <input
                    className={welfareInputClass}
                    value={name}
                    required
                    maxLength={150}
                    disabled={submitting}
                    onChange={(event) =>
                        setName(event.target.value)
                    }
                    placeholder="Regional Verification"
                />
            </WelfareField>

            <WelfareField label="Description">
                <textarea
                    className={welfareInputClass}
                    rows={3}
                    maxLength={2000}
                    value={description}
                    disabled={submitting}
                    onChange={(event) =>
                        setDescription(
                            event.target.value,
                        )
                    }
                />
            </WelfareField>

            {!initialData && (
                <WelfareField
                    label="Stage position"
                    required
                >
                    <select
                        className={welfareInputClass}
                        value={stageOrder}
                        disabled={submitting}
                        onChange={(event) =>
                            setStageOrder(
                                Number(event.target.value),
                            )
                        }
                    >
                        {Array.from(
                            { length: stageCount + 1 },
                            (_, index) => index + 1,
                        ).map((order) => (
                            <option
                                key={order}
                                value={order}
                            >
                                Position {order}
                            </option>
                        ))}
                    </select>
                </WelfareField>
            )}

            <WelfareField
                label="Approval policy"
                required
            >
                <select
                    className={welfareInputClass}
                    value={approvalPolicy}
                    disabled={submitting}
                    onChange={(event) =>
                        setApprovalPolicy(
                            event.target
                                .value as WelfareApprovalPolicy,
                        )
                    }
                >
                    {WELFARE_APPROVAL_POLICIES.map(
                        (policy) => (
                            <option
                                key={policy}
                                value={policy}
                            >
                                {
                                    APPROVAL_POLICY_LABELS[
                                        policy
                                    ]
                                }
                            </option>
                        ),
                    )}
                </select>

                <p className="mt-2 text-xs text-gray-500">
                    {
                        APPROVAL_POLICY_DESCRIPTIONS[
                            approvalPolicy
                        ]
                    }
                </p>
            </WelfareField>

            {approvalPolicy === "MINIMUM_COUNT" && (
                <WelfareField
                    label="Minimum approvals"
                    required
                >
                    <input
                        type="number"
                        min={1}
                        step={1}
                        required
                        className={welfareInputClass}
                        value={minimumApprovals}
                        disabled={submitting}
                        onChange={(event) =>
                            setMinimumApprovals(
                                Number(
                                    event.target.value,
                                ),
                            )
                        }
                    />
                </WelfareField>
            )}

            <WelfareField
                label="Rejection policy"
                required
            >
                <select
                    className={welfareInputClass}
                    value={rejectionPolicy}
                    disabled={submitting}
                    onChange={(event) =>
                        setRejectionPolicy(
                            event.target
                                .value as WelfareRejectionPolicy,
                        )
                    }
                >
                    {WELFARE_REJECTION_POLICIES.map(
                        (policy) => (
                            <option
                                key={policy}
                                value={policy}
                            >
                                {
                                    REJECTION_POLICY_LABELS[
                                        policy
                                    ]
                                }
                            </option>
                        ),
                    )}
                </select>
            </WelfareField>

            <label className="flex items-center gap-3 text-sm text-gray-700 dark:text-gray-300">
                <input
                    type="checkbox"
                    checked={isActive}
                    disabled={submitting}
                    onChange={(event) =>
                        setIsActive(event.target.checked)
                    }
                />

                Active approval stage
            </label>

            <div className="flex justify-end gap-3">
                <button
                    type="button"
                    className={welfareSecondaryButtonClass}
                    disabled={submitting}
                    onClick={onCancel}
                >
                    Cancel
                </button>

                <button
                    type="submit"
                    className={welfareButtonClass}
                    disabled={submitting}
                >
                    {submitting
                        ? "Saving..."
                        : initialData
                          ? "Update stage"
                          : "Create stage"}
                </button>
            </div>
        </form>
    );
}