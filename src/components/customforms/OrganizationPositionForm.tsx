import { useState } from "react";

import type { FormEvent } from "react";

import type {
    OrganizationPosition,
    CreateOrganizationPositionDto,
} from "../../types/OrganizationPositionType";

import {
    OrganizationField,
    OrganizationFeedback,
    organizationInputClass,
    organizationButtonClass,
    organizationSecondaryButtonClass,
} from "../customComponents/OrganizationSharedComponents";

interface Props {
    mode: "create" | "edit";

    initialData?: OrganizationPosition;

    submitting: boolean;

    onSubmit: (
        payload: CreateOrganizationPositionDto
    ) => Promise<boolean>;

    onCancel: () => void;
}

export default function OrganizationPositionForm({
    mode,
    initialData,
    submitting,
    onSubmit,
    onCancel,
}: Props) {
    const [name, setName] = useState(
        initialData?.name ?? ""
    );

    const [code, setCode] = useState(
        initialData?.code ?? ""
    );

    const [description, setDescription] = useState(
        initialData?.description ?? ""
    );

    const [error, setError] = useState("");

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();

        setError("");

        const normalizedName = name.trim();

        const normalizedCode =
            code.trim().toUpperCase();

        if (
            normalizedName.length < 2 ||
            normalizedName.length > 150
        ) {
            setError(
                "Position name must contain 2–150 characters."
            );

            return;
        }

        if (
            normalizedCode.length < 2 ||
            normalizedCode.length > 100 ||
            !/^[A-Z][A-Z0-9_]*$/.test(normalizedCode)
        ) {
            setError(
                "Position code must start with a letter and contain only uppercase letters, numbers and underscores."
            );

            return;
        }

        if (description.trim().length > 1000) {
            setError(
                "Description must not exceed 1000 characters."
            );

            return;
        }

        await onSubmit({
            name: normalizedName,
            code: normalizedCode,
            description: description.trim() || null,
        });
    };

    return (
        <form
            onSubmit={handleSubmit}
            className="space-y-6"
        >
            <OrganizationFeedback error={error} />

            <OrganizationField label="Position Name" required>
                <input
                    value={name}
                    required
                    minLength={2}
                    maxLength={150}
                    disabled={submitting}
                    placeholder="National Chairperson"
                    onChange={(event) =>
                        setName(event.target.value)
                    }
                    className={organizationInputClass}
                />
            </OrganizationField>

            <OrganizationField label="Position Code" required>
                <input
                    value={code}
                    required
                    minLength={2}
                    maxLength={100}
                    disabled={submitting}
                    placeholder="NATIONAL_CHAIRPERSON"
                    onChange={(event) =>
                        setCode(
                            event.target.value.toUpperCase()
                        )
                    }
                    className={organizationInputClass}
                />

                <span className="block text-xs text-gray-500">
                    Use a unique and meaningful organization
                    position code.
                </span>
            </OrganizationField>

            <OrganizationField label="Description">
                <textarea
                    rows={4}
                    value={description}
                    maxLength={1000}
                    disabled={submitting}
                    onChange={(event) =>
                        setDescription(event.target.value)
                    }
                    className={organizationInputClass}
                />

                <span className="block text-right text-xs text-gray-500">
                    {description.length}/1000
                </span>
            </OrganizationField>

            <div className="flex justify-end gap-3">
                <button
                    type="button"
                    disabled={submitting}
                    onClick={onCancel}
                    className={organizationSecondaryButtonClass}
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
                        : mode === "create"
                            ? "Create Position"
                            : "Update Position"}
                </button>
            </div>
        </form>
    );
}