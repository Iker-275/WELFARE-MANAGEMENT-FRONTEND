import {
    useState,
    type FormEvent,
} from "react";

import Input from "../../form/input/InputField";

import Label from "../../form/Label";

import GenderDropdown from "../../customDropdowns/GenderDropdown";

import AlertMessage from "../../customComponents/AlertMessage";

import type {
    Gender,
} from "../../../types/GenderType";

import type {
    MemberSelfProfileFormValues,
    MemberSelfProfileFormErrors,
    UpdateMemberSelfProfileDto,
} from "../../../types/MemberSelfProfileType";

import {
    normalizeSelfProfileValues,
    validateSelfProfileForm,
    buildSelfProfilePayload,
} from "../../../utils/memberSelfProfileUtils";

// ======================================================
// TYPES
// ======================================================

export interface MemberProfileFormData {
    regionId?: string;

    firstName: string;

    lastName: string;

    otherNames: string | null;

    gender: Gender | null;

    dateOfBirth: string | null;

    nationalId: string | null;

    address: string | null;

    profilePhotoId?: string | null;
}

interface MemberProfileFormProps {
    initialData: MemberProfileFormData;

    onSubmit: (
        payload: UpdateMemberSelfProfileDto,
    ) => Promise<boolean>;

    onCancel?: () => void;

    loading?: boolean;

    error?: string;
}

// ======================================================
// COMPONENT
// ======================================================

const MemberProfileForm = ({
    initialData,
    onSubmit,
    onCancel,
    loading = false,
    error,
}: MemberProfileFormProps) => {
    const [initialValues] =
        useState<MemberSelfProfileFormValues>(() =>
            normalizeSelfProfileValues({
                firstName:
                    initialData.firstName ?? "",

                lastName:
                    initialData.lastName ?? "",

                otherNames:
                    initialData.otherNames ?? "",

                gender:
                    initialData.gender ?? "",

                dateOfBirth:
                    initialData.dateOfBirth ?? "",

                nationalId:
                    initialData.nationalId ?? "",

                address:
                    initialData.address ?? "",
            }),
        );

    const [values, setValues] =
        useState(initialValues);

    const [errors, setErrors] =
        useState<MemberSelfProfileFormErrors>({});

    const [submitting, setSubmitting] =
        useState(false);

    const [submitError, setSubmitError] =
        useState("");

    const busy = loading || submitting;

    const nationalIdLocked =
        Boolean(
            initialValues.nationalId.trim(),
        );

    const hasChanges =
        Object.keys(
            buildSelfProfilePayload(
                values,
                initialValues,
            ),
        ).length > 0;

    // ==================================================
    // FIELD UPDATE
    // ==================================================

    const updateField = <
        K extends keyof MemberSelfProfileFormValues,
    >(
        field: K,

        value: MemberSelfProfileFormValues[K],
    ) => {
        setValues((previous) => ({
            ...previous,

            [field]: value,
        }));

        setErrors((previous) => ({
            ...previous,

            [field]: undefined,
        }));

        setSubmitError("");
    };

    // ==================================================
    // SUBMIT
    // ==================================================

    const handleSubmit = async (
        event: FormEvent<HTMLFormElement>,
    ) => {
        event.preventDefault();

        if (busy) {
            return;
        }

        const validationErrors =
            validateSelfProfileForm(values);

        setErrors(validationErrors);

        if (
            Object.keys(validationErrors).length > 0
        ) {
            return;
        }

        const payload =
            buildSelfProfilePayload(
                values,
                initialValues,
            );

        if (
            Object.keys(payload).length === 0
        ) {
            return;
        }

        setSubmitting(true);

        setSubmitError("");

        try {
            await onSubmit(payload);
        } catch (error) {
            setSubmitError(
                error instanceof Error
                    ? error.message
                    : "Unable to update your profile.",
            );
        } finally {
            setSubmitting(false);
        }
    };

    // ==================================================
    // RENDER
    // ==================================================

    return (
        <form
            onSubmit={handleSubmit}
            className="space-y-6"
        >
            {(error || submitError) && (
                <AlertMessage
                    message={
                        error || submitError
                    }
                    type="error"
                />
            )}

            <div
                className="
                    rounded-2xl
                    border
                    border-gray-200
                    bg-white
                    p-6
                    dark:border-gray-800
                    dark:bg-white/[0.03]
                "
            >
                <div className="mb-6">
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
                        Personal Information
                    </h3>

                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        Keep your personal information
                        accurate and up to date.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    {/* First name */}

                    <div>
                        <Label>
                            First Name
                            <span className="ml-1 text-red-500">
                                *
                            </span>
                        </Label>

                        <Input
                            value={values.firstName}
                            onChange={(event) =>
                                updateField(
                                    "firstName",
                                    event.target.value,
                                )
                            }
                            placeholder="Enter first name"
                            disabled={busy}
                            error={!!errors.firstName}
                            hint={errors.firstName}
                        />
                    </div>

                    {/* Last name */}

                    <div>
                        <Label>
                            Last Name
                            <span className="ml-1 text-red-500">
                                *
                            </span>
                        </Label>

                        <Input
                            value={values.lastName}
                            onChange={(event) =>
                                updateField(
                                    "lastName",
                                    event.target.value,
                                )
                            }
                            placeholder="Enter last name"
                            disabled={busy}
                            error={!!errors.lastName}
                            hint={errors.lastName}
                        />
                    </div>

                    {/* Other names */}

                    <div>
                        <Label>Other Names</Label>

                        <Input
                            value={values.otherNames}
                            onChange={(event) =>
                                updateField(
                                    "otherNames",
                                    event.target.value,
                                )
                            }
                            placeholder="Enter other names"
                            disabled={busy}
                            error={!!errors.otherNames}
                            hint={errors.otherNames}
                        />
                    </div>

                    {/* Gender */}

                    <GenderDropdown
                        value={values.gender}
                        onChange={(value) =>
                            updateField(
                                "gender",
                                value
                                    ? (value as Gender)
                                    : "",
                            )
                        }
                        label="Gender"
                        placeholder="Select gender"
                        disabled={busy}
                        error={errors.gender}
                    />

                    {/* Date of birth */}

                    <div>
                        <Label>Date of Birth</Label>

                        <Input
                            type="date"
                            value={values.dateOfBirth}
                            onChange={(event) =>
                                updateField(
                                    "dateOfBirth",
                                    event.target.value,
                                )
                            }
                            disabled={busy}
                            error={!!errors.dateOfBirth}
                            hint={errors.dateOfBirth}
                        />
                    </div>

                    {/* National ID */}

                    <div>
                        <Label>National ID</Label>

                        <Input
                            value={values.nationalId}
                            onChange={(event) =>
                                updateField(
                                    "nationalId",
                                    event.target.value,
                                )
                            }
                            placeholder="Enter national ID"
                            disabled={
                                busy ||
                                nationalIdLocked
                            }
                            error={!!errors.nationalId}
                            hint={errors.nationalId}
                        />

                        <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                            {nationalIdLocked
                                ? "Contact your administrator to correct your national ID."
                                : "Once saved, changes to your national ID require administrator assistance."}
                        </p>
                    </div>

                    {/* Address */}

                    <div className="md:col-span-2">
                        <Label>Address</Label>

                        <Input
                            value={values.address}
                            onChange={(event) =>
                                updateField(
                                    "address",
                                    event.target.value,
                                )
                            }
                            placeholder="Enter your address"
                            disabled={busy}
                            error={!!errors.address}
                            hint={errors.address}
                        />
                    </div>
                </div>
            </div>

            {/* Actions */}

            <div className="flex justify-end gap-3">
                {onCancel && (
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={busy}
                        className="
                            rounded-lg
                            border
                            border-gray-300
                            px-5
                            py-3
                            text-sm
                            font-medium
                            text-gray-700
                            hover:bg-gray-50
                            disabled:opacity-50
                            dark:border-gray-700
                            dark:text-gray-300
                            dark:hover:bg-gray-800
                        "
                    >
                        Cancel
                    </button>
                )}

                <button
                    type="submit"
                    disabled={
                        busy || !hasChanges
                    }
                    className="
                        rounded-lg
                        bg-brand-500
                        px-5
                        py-3
                        text-sm
                        font-medium
                        text-white
                        hover:bg-brand-600
                        disabled:cursor-not-allowed
                        disabled:opacity-50
                    "
                >
                    {busy
                        ? "Saving changes..."
                        : "Save Changes"}
                </button>
            </div>
        </form>
    );
};

export default MemberProfileForm;