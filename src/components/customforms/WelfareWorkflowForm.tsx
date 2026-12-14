import { useState } from "react";

import type { FormEvent } from "react";

import {
    WELFARE_CLAIM_TYPES,
} from "../../types/WelfareWorkflowType";

import type {
    WelfareWorkflow,
    WelfareClaimType,
    CreateWelfareWorkflowDto,
} from "../../types/WelfareWorkflowType";

import {
    WelfareField,
    WelfareFeedback,
    welfareInputClass,
    welfareButtonClass,
    welfareSecondaryButtonClass,
} from "../customComponents/WelfareWorkflowSharedComponents";

import {
    formatWelfareEnum,
} from "../../utils/welfareWorkflowUtils";

interface Props {
    initialData?: WelfareWorkflow;
    submitting: boolean;

    onSubmit: (
        payload: CreateWelfareWorkflowDto,
    ) => Promise<boolean>;

    onCancel: () => void;
}

export default function WelfareWorkflowForm({
    initialData,
    submitting,
    onSubmit,
    onCancel,
}: Props) {
    const [name, setName] = useState(
        initialData?.name ?? "",
    );

    const [code, setCode] = useState(
        initialData?.code ?? "",
    );

    const [description, setDescription] = useState(
        initialData?.description ?? "",
    );

    const [claimType, setClaimType] =
        useState<WelfareClaimType>(
            initialData?.claimType ?? "MEDICAL",
        );

    const [error, setError] = useState("");

    const handleSubmit = async (
        event: FormEvent<HTMLFormElement>,
    ) => {
        event.preventDefault();

        setError("");

        if (name.trim().length < 2) {
            setError(
                "Workflow name must contain at least two characters.",
            );

            return;
        }

        if (
            !/^[A-Za-z0-9_-]{2,100}$/.test(
                code.trim(),
            )
        ) {
            setError(
                "Use a valid workflow code containing letters, numbers, hyphens or underscores.",
            );

            return;
        }

        await onSubmit({
            name: name.trim(),
            code: code.trim(),
            description: description.trim() || null,
            claimType,
        });
    };

    return (
        <form
            onSubmit={handleSubmit}
            className="space-y-5"
        >
            <WelfareFeedback error={error} />

            <div className="grid gap-5 md:grid-cols-2">
                <WelfareField
                    label="Workflow name"
                    required
                >
                    <input
                        className={welfareInputClass}
                        value={name}
                        maxLength={150}
                        required
                        disabled={submitting}
                        onChange={(event) =>
                            setName(event.target.value)
                        }
                        placeholder="Medical Claims Workflow"
                    />
                </WelfareField>

                <WelfareField
                    label="Workflow code"
                    required
                >
                    <input
                        className={welfareInputClass}
                        value={code}
                        maxLength={100}
                        required
                        disabled={submitting}
                        onChange={(event) =>
                            setCode(event.target.value)
                        }
                        placeholder="MEDICAL_CLAIMS"
                    />
                </WelfareField>
            </div>

            <WelfareField label="Claim type" required>
                <select
                    className={welfareInputClass}
                    value={claimType}
                    disabled={
                        submitting || !!initialData
                    }
                    onChange={(event) =>
                        setClaimType(
                            event.target
                                .value as WelfareClaimType,
                        )
                    }
                >
                    {WELFARE_CLAIM_TYPES.map(
                        (type) => (
                            <option
                                key={type}
                                value={type}
                            >
                                {formatWelfareEnum(type)}
                            </option>
                        ),
                    )}
                </select>

                {initialData && (
                    <p className="mt-1 text-xs text-gray-500">
                        Claim type cannot be changed
                        after workflow creation.
                    </p>
                )}
            </WelfareField>

            <WelfareField label="Description">
                <textarea
                    className={welfareInputClass}
                    rows={4}
                    maxLength={2000}
                    value={description}
                    disabled={submitting}
                    onChange={(event) =>
                        setDescription(event.target.value)
                    }
                />
            </WelfareField>

            <div className="flex justify-end gap-3">
                <button
                    type="button"
                    className={welfareSecondaryButtonClass}
                    onClick={onCancel}
                    disabled={submitting}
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
                          ? "Update workflow"
                          : "Create workflow"}
                </button>
            </div>
        </form>
    );
}