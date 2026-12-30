import {
    useState,
} from "react";

import type {
    FormEvent,
} from "react";

import ComponentCard from "../common/ComponentCard";

import RegionDropdown from "../customDropdowns/RegionDropdown";
import type {
    ManagedMember,
    CreateMemberAccountDto,
    UpdateMemberManagementDto,
} from "../../types/MemberManagementType";


import type { Gender } from "../../types/AuthTypes";

import {
    getMemberManagementFormValues,
    validateMemberManagementForm,
    buildCreateMemberAccountPayload,
    buildUpdateMemberManagementPayload,
} from "../../utils/memberManagementFormUtils";

import type {
    MemberManagementFormValues,
    MemberManagementFormErrors
} from "../../utils/memberManagementFormUtils";
// MemberManagementFormErrors,


interface CommonProps {
    loading?: boolean;

    onCancel: () => void;
}


type Props = CommonProps & (
    | {
        mode: "create";

        member?: never;

        onSubmit: (
            payload: CreateMemberAccountDto,
        ) => Promise<boolean>;
    }
    | {
        mode: "update";

        member: ManagedMember;

        onSubmit: (
            payload: UpdateMemberManagementDto,
        ) => Promise<boolean>;
    }
);


const inputClass = `
    w-full rounded-lg border border-gray-300
    bg-transparent px-3 py-2.5 text-sm
    text-gray-800 outline-none
    focus:border-brand-500
    disabled:cursor-not-allowed
    disabled:bg-gray-100
    disabled:text-gray-500
    dark:border-gray-700
    dark:text-gray-200
    dark:disabled:bg-gray-800
`;


interface FieldProps {
    label: string;

    name: string;

    value: string;

    onChange: (value: string) => void;

    type?: string;

    required?: boolean;

    disabled?: boolean;

    error?: string;

    help?: string;

    placeholder?: string;
}


function Field({
    label,
    name,
    value,
    onChange,
    type = "text",
    required = false,
    disabled = false,
    error,
    help,
    placeholder,
}: FieldProps) {
    return (
        <div className="space-y-1.5">
            <label
                htmlFor={`member-${name}`}
                className="
                    block text-sm font-medium
                    text-gray-700 dark:text-gray-300
                "
            >
                {label}

                {required && (
                    <span className="ml-1 text-red-500">
                        *
                    </span>
                )}
            </label>

            <input
                id={`member-${name}`}
                name={name}
                type={type}
                value={value}
                disabled={disabled}
                required={required}
                placeholder={placeholder}
                onChange={(event) =>
                    onChange(event.target.value)
                }
                aria-invalid={Boolean(error)}
                className={`
                    ${inputClass}
                    ${error ? "border-red-500" : ""}
                `}
            />

            {help && (
                <p className="text-xs text-gray-500">
                    {help}
                </p>
            )}

            {error && (
                <p
                    role="alert"
                    className="text-xs text-red-500"
                >
                    {error}
                </p>
            )}
        </div>
    );
}


export default function MemberManagementForm(
    props: Props,
) {
    const {
        mode,
        loading = false,
        onCancel,
    } = props;

    const creating =
        mode === "create";

    const [initialValues] = useState(
        () =>
            getMemberManagementFormValues(
                props.member,
            ),
    );

    const [values, setValues] =
        useState<MemberManagementFormValues>(
            initialValues,
        );

    const [errors, setErrors] =
        useState<MemberManagementFormErrors>({});

    const [formError, setFormError] =
        useState("");


    // ==================================================
    // UPDATE FIELD
    // ==================================================

    function updateField<
        K extends keyof MemberManagementFormValues
    >(
        field: K,
        value: MemberManagementFormValues[K],
    ) {
        setValues((previous) => ({
            ...previous,

            [field]: value,
        }));

        setErrors((previous) => ({
            ...previous,

            [field]: undefined,
        }));

        setFormError("");
    }


    // ==================================================
    // SUBMIT
    // ==================================================

    const handleSubmit = async (
        event: FormEvent<HTMLFormElement>,
    ) => {
        event.preventDefault();

        if (loading) {
            return;
        }

        setFormError("");

        const validationErrors =
            validateMemberManagementForm(
                values,
                {
                    creating,

                    initialValues,

                    allowEmailChange: false,
                },
            );

        setErrors(validationErrors);

        if (
            Object.keys(validationErrors).length > 0
        ) {
            return;
        }

        try {
            if (props.mode === "create") {
                const payload =
                    buildCreateMemberAccountPayload(
                        values,
                    );

                await props.onSubmit(payload);

                return;
            }

            const payload =
                buildUpdateMemberManagementPayload(
                    values,
                    initialValues,
                    {
                        allowEmailChange: false,
                    },
                );

            if (
                Object.keys(payload).length === 0
            ) {
                setFormError(
                    "No changes have been made.",
                );

                return;
            }

            await props.onSubmit(payload);
        } catch (error) {
            setFormError(
                error instanceof Error
                    ? error.message
                    : "Unable to save member.",
            );
        }
    };


    const renderField = (
        field: keyof MemberManagementFormValues,
        label: string,
        options: Partial<
            Omit<
                FieldProps,
                "label" |
                "name" |
                "value" |
                "onChange"
            >
        > = {},
    ) => (
        <Field
            key={field}
            name={field}
            label={label}
            value={values[field]}
            onChange={(value) =>
                updateField(
                    field,
                    value as MemberManagementFormValues[
                    typeof field
                    ],
                )
            }
            disabled={loading}
            error={errors[field]}
            {...options}
        />
    );


    return (
        <form
            onSubmit={handleSubmit}
            className="space-y-6"
        >
            {/* Account information */}

            <ComponentCard title="Account information">
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                    {renderField(
                        "firstName",
                        "First name",
                        {
                            required: true,
                        },
                    )}

                    {renderField(
                        "lastName",
                        "Last name",
                        {
                            required: true,
                        },
                    )}

                    {renderField(
                        "otherNames",
                        "Other names",
                    )}

                    {renderField(
                        "email",
                        "Email address",
                        {
                            type: "email",

                            required: creating,

                            disabled:
                                loading ||
                                !creating,

                            help: creating
                                ? "Used for account setup and verification."
                                : "Email changes require secure account verification.",
                        },
                    )}

                    {renderField(
                        "phoneNumber",
                        "Phone number",
                        {
                            type: "tel",

                            placeholder:
                                "+254712345678",

                            help: creating
                                ? "Optional contact number."
                                : "Changing this number requires verification again.",
                        },
                    )}

                    <div className="space-y-1.5">
                        <label
                            htmlFor="member-gender"
                            className="
                                block text-sm font-medium
                                text-gray-700 dark:text-gray-300
                            "
                        >
                            Gender
                        </label>

                        <select
                            id="member-gender"
                            value={values.gender}
                            disabled={loading}
                            onChange={(event) =>
                                updateField(
                                    "gender",
                                    event.target.value as Gender | "",
                                )
                            }
                            className={inputClass}
                        >
                            <option value="">
                                Not specified
                            </option>

                            <option value="MALE">
                                Male
                            </option>

                            <option value="FEMALE">
                                Female
                            </option>

                            <option value="OTHER">
                                Other
                            </option>
                        </select>
                    </div>

                </div>

                {!creating &&
                    props.member.user?.emailVerified !== undefined && (
                        <div className="mt-4 flex flex-wrap gap-3">
                            <span className="rounded-lg bg-gray-100 px-3 py-2 text-xs dark:bg-gray-800">
                                Email: {
                                    props.member.user.emailVerified
                                        ? "Verified"
                                        : "Not verified"
                                }
                            </span>

                            <span className="rounded-lg bg-gray-100 px-3 py-2 text-xs dark:bg-gray-800">
                                Phone: {
                                    props.member.user.phoneVerified
                                        ? "Verified"
                                        : "Not verified"
                                }
                            </span>
                        </div>
                    )}
            </ComponentCard>


            {/* Membership information */}

            <ComponentCard title="Membership information">
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                    {!creating && (
                        <>
                            <Field
                                name="membershipNumber"
                                label="System membership number"
                                value={props.member.membershipNumber}
                                onChange={() => { }}
                                disabled
                                help="Automatically generated by the system."
                            />

                            <Field
                                name="membershipStatus"
                                label="Membership status"
                                value={props.member.status}
                                onChange={() => { }}
                                disabled
                            />
                        </>
                    )}

                    {renderField(
                        "formerMembershipNumber",
                        "Former membership number",
                        {
                            placeholder: "e.g. OLD/000145",
                            help: "Optional. Membership number used before joining this system.",
                        },
                    )}

                    {renderField(
                        "joinedAt",
                        "Date of joining",
                        {
                            type: "date",
                            help: "Original date the member joined the organization.",
                        },
                    )}

                    <RegionDropdown
                        value={values.regionId}
                        onChange={(value) =>
                            updateField(
                                "regionId",
                                value,
                            )
                        }
                        required
                        disabled={loading}
                        error={errors.regionId}
                    />

                </div>

                {!creating && (
                    <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
                        {[
                            [
                                "Branch",
                                props.member.branch?.name,
                            ],
                            [
                                "Chapter",
                                props.member.chapter?.name,
                            ],
                            [
                                "County",
                                props.member.county?.name,
                            ],
                            [
                                "Group",
                                props.member.group?.name,
                            ],
                        ].map(([label, value]) => (
                            <div key={label}>
                                <p className="text-xs text-gray-500">
                                    {label}
                                </p>

                                <p className="mt-1 text-sm font-medium text-gray-800 dark:text-gray-200">
                                    {value || "Not assigned"}
                                </p>
                            </div>
                        ))}
                    </div>
                )}
            </ComponentCard>


            {/* Personal information */}

            <ComponentCard title="Personal information">
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                    {renderField(
                        "dateOfBirth",
                        "Date of birth",
                        {
                            type: "date",
                        },
                    )}

                    {renderField(
                        "nationalId",
                        "National ID",
                    )}

                    <div className="md:col-span-2">
                        {renderField(
                            "address",
                            "Address",
                        )}
                    </div>

                </div>
            </ComponentCard>


            {/* Employment */}

            <ComponentCard title="Employment information">
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                    {renderField(
                        "employeeNumber",
                        "Employee number",
                    )}

                    {renderField(
                        "employerName",
                        "Employer",
                    )}

                    {renderField(
                        "jobTitle",
                        "Job title",
                    )}

                </div>

                <p className="mt-4 text-xs text-gray-500">
                    Employment information is optional.
                    An employee number is required when
                    employment details are provided.
                </p>
            </ComponentCard>


            {/* Account setup notice */}

            {creating && (
                <div className="
                    rounded-xl border border-gray-200
                    bg-gray-50 p-4 text-sm text-gray-600
                    dark:border-gray-700
                    dark:bg-gray-900
                    dark:text-gray-300
                ">
                    <p className="font-medium">
                        Secure account setup
                    </p>

                    <p className="mt-1">
                        The new member will complete account
                        setup using the registered email address.
                        No administrator-generated password
                        is required.
                    </p>
                </div>
            )}


            {/* Validation feedback */}

            {formError && (
                <div
                    role="alert"
                    className="
                        rounded-lg border border-red-200
                        bg-red-50 p-3 text-sm text-red-600
                        dark:border-red-900/40
                        dark:bg-red-900/10
                    "
                >
                    {formError}
                </div>
            )}


            {/* Actions */}

            <div className="flex justify-end gap-3">
                <button
                    type="button"
                    onClick={onCancel}
                    disabled={loading}
                    className="
                        rounded-lg border border-gray-300
                        px-5 py-2.5 text-sm font-medium
                        text-gray-700 dark:border-gray-700
                        dark:text-gray-300
                    "
                >
                    Cancel
                </button>

                <button
                    type="submit"
                    disabled={loading}
                    className="
                        rounded-lg bg-brand-500
                        px-5 py-2.5 text-sm font-medium
                        text-white hover:bg-brand-600
                        disabled:opacity-50
                    "
                >
                    {loading
                        ? "Saving..."
                        : creating
                            ? "Create member account"
                            : "Save changes"}
                </button>
            </div>
        </form>
    );
}