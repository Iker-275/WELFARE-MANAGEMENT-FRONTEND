import {
    useState,
} from "react";

import type {
    FormEvent,
} from "react";

import OrganizationUnitDropdown
    from "../customDropdowns/OrganizationUnitDropdown";

import {
    ORGANIZATION_UNIT_CONFIG,
} from "../../config/organizationUnitConfig";

import {
    getOrganizationError,
    getOrganizationParentName,
} from "../../utils/organizationUnitUtils";

import type {
    OrganizationUnit,
    OrganizationUnitPayload,
    OrganizationUnitType,
} from "../../types/OrganizationUnitType";

interface Props {
    type: OrganizationUnitType;

    initialData?: OrganizationUnit | null;

    onSubmit: (
        payload: OrganizationUnitPayload,
    ) => Promise<void>;

    onCancel: () => void;
}

const inputClass = `
    h-11 w-full rounded-lg
    border border-gray-300
    bg-white px-3 text-sm
    text-gray-800 outline-none
    focus:border-brand-500
    disabled:opacity-60
    dark:border-gray-700
    dark:bg-gray-900
    dark:text-gray-200
`;

export default function OrganizationUnitForm({
    type,
    initialData,
    onSubmit,
    onCancel,
}: Props) {
    const config =
        ORGANIZATION_UNIT_CONFIG[type];

    const editing =
        Boolean(initialData);

    const [name, setName] =
        useState(initialData?.name ?? "");

    const [code, setCode] =
        useState(initialData?.code ?? "");

    const [description, setDescription] =
        useState(
            initialData?.description ?? "",
        );

    const [parentId, setParentId] =
        useState(
            config.parentField
                ? initialData?.[
                    config.parentField
                ] ?? ""
                : "",
        );

    const [saving, setSaving] =
        useState(false);

    const [error, setError] =
        useState<string | null>(null);

    async function handleSubmit(
        event: FormEvent<HTMLFormElement>,
    ) {
        event.preventDefault();

        if (saving) {
            return;
        }

        setError(null);

        if (
            !name.trim() ||
            !code.trim()
        ) {
            setError(
                "Name and code are required.",
            );

            return;
        }

        if (
            !editing &&
            config.parentRequired &&
            !parentId
        ) {
            setError(
                `${config.parentLabel} is required.`,
            );

            return;
        }

        const payload:
            OrganizationUnitPayload = {
                name: name.trim(),

                code: code.trim().toUpperCase(),

                description:
                    description.trim() || null,
            };

        if (
            !editing &&
            config.parentField
        ) {
            switch (config.parentField) {
                case "regionId":
                    payload.regionId =
                        parentId || null;

                    break;

                case "branchId":
                    payload.branchId =
                        parentId;

                    break;

                case "chapterId":
                    payload.chapterId =
                        parentId;

                    break;
            }
        }

        setSaving(true);

        try {
            await onSubmit(payload);
        } catch (error) {
            setError(
                getOrganizationError(error),
            );
        } finally {
            setSaving(false);
        }
    }

    return (
        <form
            onSubmit={handleSubmit}
            className="space-y-5"
        >
            {error && (
                <div
                    role="alert"
                    className="
                        rounded-lg border
                        border-red-200 bg-red-50
                        p-3 text-sm text-red-700
                        dark:border-red-900
                        dark:bg-red-950/30
                        dark:text-red-300
                    "
                >
                    {error}
                </div>
            )}

            <div className="
                grid grid-cols-1 gap-4
                md:grid-cols-2
            ">
                <label className="
                    space-y-2 text-sm font-medium
                    text-gray-700 dark:text-gray-300
                ">
                    <span>
                        {config.label} name *
                    </span>

                    <input
                        className={inputClass}
                        value={name}
                        required
                        maxLength={150}
                        disabled={saving}
                        placeholder={`Enter ${config.label.toLowerCase()} name`}
                        onChange={(event) =>
                            setName(
                                event.target.value,
                            )
                        }
                    />
                </label>

                <label className="
                    space-y-2 text-sm font-medium
                    text-gray-700 dark:text-gray-300
                ">
                    <span>Code *</span>

                    <input
                        className={inputClass}
                        value={code}
                        required
                        maxLength={50}
                        disabled={saving}
                        placeholder="Enter unique code"
                        onChange={(event) =>
                            setCode(
                                event.target.value,
                            )
                        }
                    />
                </label>
            </div>

            {config.parentType && (
                editing && initialData ? (
                    <div className="
                        rounded-lg border
                        border-gray-200 p-3
                        dark:border-gray-700
                    ">
                        <p className="
                            text-sm text-gray-500
                            dark:text-gray-400
                        ">
                            {config.parentLabel}
                        </p>

                        <p className="
                            mt-1 font-medium
                            text-gray-800
                            dark:text-gray-200
                        ">
                            {getOrganizationParentName(
                                type,
                                initialData,
                            )}
                        </p>

                        <p className="
                            mt-2 text-xs
                            text-gray-500
                        ">
                            Parent relationships cannot
                            be changed through this form.
                        </p>
                    </div>
                ) : (
                    <OrganizationUnitDropdown
                        type={config.parentType}
                        label={config.parentLabel}
                        value={parentId}
                        onChange={setParentId}
                        required={
                            config.parentRequired
                        }
                        disabled={saving}
                    />
                )
            )}

            <label className="
                block space-y-2
                text-sm font-medium
                text-gray-700 dark:text-gray-300
            ">
                <span>Description</span>

                <textarea
                    rows={4}
                    maxLength={1000}
                    disabled={saving}
                    value={description}
                    onChange={(event) =>
                        setDescription(
                            event.target.value,
                        )
                    }
                    className="
                        w-full rounded-lg
                        border border-gray-300
                        bg-white p-3 text-sm
                        outline-none
                        focus:border-brand-500
                        dark:border-gray-700
                        dark:bg-gray-900
                        dark:text-gray-200
                    "
                    placeholder="Optional description"
                />

                <span className="
                    block text-right
                    text-xs text-gray-500
                ">
                    {description.length}/1000
                </span>
            </label>

            <div className="
                flex justify-end gap-3
                border-t border-gray-200 pt-4
                dark:border-gray-700
            ">
                <button
                    type="button"
                    disabled={saving}
                    onClick={onCancel}
                    className="
                        rounded-lg border
                        border-gray-300 px-4 py-2
                        text-sm text-gray-700
                        dark:border-gray-700
                        dark:text-gray-300
                    "
                >
                    Cancel
                </button>

                <button
                    type="submit"
                    disabled={saving}
                    className="
                        rounded-lg bg-brand-500
                        px-4 py-2 text-sm
                        font-medium text-white
                        hover:bg-brand-600
                        disabled:opacity-60
                    "
                >
                    {saving
                        ? "Saving..."
                        : editing
                            ? "Save changes"
                            : `Create ${config.label}`}
                </button>
            </div>
        </form>
    );
}