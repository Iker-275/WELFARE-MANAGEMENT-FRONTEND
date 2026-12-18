import {
    useEffect,
    useRef,
    useState,
} from "react";

import type { FormEvent } from "react";

import electionNominationService
    from "../../api/ElectionNominationApi";

import {
    useElectionEligibility,
    useElectionCandidates,
} from "../../hooks/useElectionNomination";

import {
    canUpdateElectionEligibility,
    validateElectionEligibility,
} from "../../utils/electionNominationUtils";

import {
    getApiError,
} from "../../utils/apiError";

import type {
    Election,
} from "../../types/ElectionType";

import type {
    ElectionEligibilityDto,
    ElectionEligibilityRule,
} from "../../types/ElectionNominationType";

interface Props {
    election: Election;
    canManage?: boolean;
    onChanged?: () => void | Promise<unknown>;
}

type BooleanField = {
    [K in keyof ElectionEligibilityDto]:
        ElectionEligibilityDto[K] extends boolean
            ? K
            : never;
}[keyof ElectionEligibilityDto];

interface Requirement {
    field: BooleanField;
    label: string;
    description: string;
}

const voterRequirements: Requirement[] = [
    {
        field: "requireVerifiedEmail",
        label: "Require verified email",
        description:
            "Members must have verified their email address.",
    },
    {
        field: "requireVerifiedPhone",
        label: "Require verified phone number",
        description:
            "Members must have verified their phone number.",
    },
    {
        field: "requireContributionCompliance",
        label: "Require contribution compliance",
        description:
            "Members must satisfy the contribution compliance policy.",
    },
    {
        field: "requirePenaltyCompliance",
        label: "Require penalty compliance",
        description:
            "Members must satisfy the penalty compliance policy.",
    },
];

const candidateRequirements: Requirement[] = [
    {
        field: "candidateRequireContributionCompliance",
        label: "Require candidate contribution compliance",
        description:
            "Apply contribution compliance to candidates.",
    },
    {
        field: "candidateRequirePenaltyCompliance",
        label: "Require candidate penalty compliance",
        description:
            "Apply penalty compliance to candidates.",
    },
];

const inputClass =
    "w-full rounded-lg border border-gray-300 " +
    "bg-transparent px-3 py-2.5 text-sm " +
    "dark:border-gray-700 dark:text-white " +
    "disabled:opacity-60";

const secondaryButton =
    "rounded-lg border border-gray-300 px-4 py-2.5 " +
    "text-sm font-medium text-gray-700 " +
    "dark:border-gray-700 dark:text-gray-300 " +
    "disabled:opacity-40";

function toForm(
    rule: ElectionEligibilityRule,
): ElectionEligibilityDto {
    return {
        minimumMembershipDays:
            rule.minimumMembershipDays,

        requireVerifiedEmail:
            rule.requireVerifiedEmail,

        requireVerifiedPhone:
            rule.requireVerifiedPhone,

        requireContributionCompliance:
            rule.requireContributionCompliance,

        requirePenaltyCompliance:
            rule.requirePenaltyCompliance,

        candidateMinimumMembershipDays:
            rule.candidateMinimumMembershipDays,

        candidateRequireContributionCompliance:
            rule.candidateRequireContributionCompliance,

        candidateRequirePenaltyCompliance:
            rule.candidateRequirePenaltyCompliance,
    };
}

interface RequirementToggleProps {
    requirement: Requirement;
    checked: boolean;
    disabled: boolean;
    onChange: (checked: boolean) => void;
}

function RequirementToggle({
    requirement,
    checked,
    disabled,
    onChange,
}: RequirementToggleProps) {
    return (
        <label
            className={[
                "flex items-start justify-between gap-4",
                "rounded-lg border border-gray-200 p-4",
                "dark:border-gray-800",
                disabled ? "opacity-70" : "cursor-pointer",
            ].join(" ")}
        >
            <div>
                <p className="text-sm font-medium text-gray-800 dark:text-white">
                    {requirement.label}
                </p>

                <p className="mt-1 text-xs text-gray-500">
                    {requirement.description}
                </p>
            </div>

            <input
                type="checkbox"
                checked={checked}
                disabled={disabled}
                onChange={(event) =>
                    onChange(event.target.checked)
                }
                className="mt-1 h-5 w-5 shrink-0 accent-brand-500"
            />
        </label>
    );
}

export default function ElectionEligibilityPanel({
    election,
    canManage = false,
    onChanged,
}: Props) {
    const resource =
        useElectionEligibility(election.id);

    const candidates =
        useElectionCandidates(
            election.id,
            canManage && election.status === "DRAFT",
        );

    const [form, setForm] =
        useState<ElectionEligibilityDto | null>(null);

    const [original, setOriginal] =
        useState<ElectionEligibilityDto | null>(null);

    const [submitting, setSubmitting] =
        useState(false);

    const [error, setError] =
        useState("");

    const [message, setMessage] =
        useState("");

    const mutationLock = useRef(false);

    useEffect(() => {
        if (!resource.data) {
            setForm(null);
            setOriginal(null);
            return;
        }

        const values = toForm(resource.data);

        setForm(values);
        setOriginal(values);
    }, [resource.data]);

    const candidateCount =
        candidates.pagination?.total;

    const editable =
        canManage &&
        !resource.loading &&
        !resource.error &&
        !candidates.loading &&
        !candidates.error &&
        candidateCount !== undefined &&
        canUpdateElectionEligibility(
            election,
            candidateCount,
        );

    const dirty =
        JSON.stringify(form) !==
        JSON.stringify(original);

    function updateField<
        K extends keyof ElectionEligibilityDto
    >(
        field: K,
        value: ElectionEligibilityDto[K],
    ) {
        setForm((previous) =>
            previous
                ? {
                    ...previous,
                    [field]: value,
                }
                : previous,
        );

        setError("");
        setMessage("");
    }

    async function handleSubmit(
        event: FormEvent<HTMLFormElement>,
    ) {
        event.preventDefault();

        if (
            !editable ||
            !form ||
            !dirty ||
            mutationLock.current
        ) {
            return;
        }

        const validationError =
            validateElectionEligibility(form);

        if (validationError) {
            setError(validationError);
            return;
        }

        mutationLock.current = true;

        setSubmitting(true);
        setError("");
        setMessage("");

        try {
            const response =
                await electionNominationService.updateEligibility(
                    election.id,
                    form,
                );

            if (!response.success) {
                throw new Error(
                    response.message ||
                    "Unable to update eligibility.",
                );
            }

            setOriginal({ ...form });

            setMessage(
                response.message ||
                "Election eligibility updated successfully.",
            );

            try {
                const refreshed =
                    await resource.refresh();

                if (!refreshed) {
                    setError(
                        "Eligibility was saved, but the saved " +
                        "configuration could not be refreshed.",
                    );
                }

                if (onChanged) {
                    const result = await onChanged();

                    if (result === false) {
                        setError(
                            "Eligibility was saved, but election " +
                            "details could not be refreshed.",
                        );
                    }
                }
            } catch {
                setError(
                    "Eligibility was saved. Please refresh " +
                    "the election details.",
                );
            }

        } catch (err) {
            setError(getApiError(err).message);

        } finally {
            mutationLock.current = false;
            setSubmitting(false);
        }
    }

    async function handleRefresh() {
        if (
            dirty &&
            !window.confirm(
                "Discard unsaved eligibility changes?",
            )
        ) {
            return;
        }

        setError("");
        setMessage("");

        await Promise.all([
            resource.refresh(),
            ...(canManage && election.status === "DRAFT"
                ? [candidates.refresh()]
                : []),
        ]);
    }

    const disabled =
        !editable || submitting;

    return (
        <section className="space-y-6">

            <div className="flex flex-wrap items-center justify-between gap-3">

                <div>
                    <h2 className="text-lg font-semibold text-gray-800 dark:text-white">
                        Election Eligibility
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        Configure who can vote and who can
                        participate as a candidate.
                    </p>
                </div>

                <button
                    type="button"
                    disabled={
                        submitting ||
                        resource.loading
                    }
                    onClick={() =>
                        void handleRefresh()
                    }
                    className={secondaryButton}
                >
                    Refresh
                </button>

            </div>

            {(error ||
                resource.error ||
                candidates.error) && (
                <div
                    role="alert"
                    className="rounded-lg bg-red-50 p-3 text-sm text-red-600 dark:bg-red-500/10 dark:text-red-400"
                >
                    {error ||
                        resource.error ||
                        candidates.error}
                </div>
            )}

            {message && (
                <div
                    role="status"
                    className="rounded-lg bg-green-50 p-3 text-sm text-green-700 dark:bg-green-500/10 dark:text-green-400"
                >
                    {message}
                </div>
            )}

            {!editable &&
                !resource.loading && (
                    <div className="rounded-lg bg-gray-50 p-4 text-sm text-gray-600 dark:bg-gray-800 dark:text-gray-300">

                        {election.status !== "DRAFT"
                            ? "Eligibility is locked because the election is no longer in draft status."
                            : candidateCount !== undefined &&
                              candidateCount > 0
                                ? "Eligibility is locked because candidates have already been nominated."
                                : "Eligibility configuration is currently read-only."}

                    </div>
                )}

            {resource.loading && !form ? (
                <p className="py-10 text-center text-sm text-gray-500">
                    Loading eligibility configuration...
                </p>
            ) : !form ? (
                <div className="rounded-xl border border-gray-200 p-6 text-center dark:border-gray-800">

                    <p className="text-sm text-gray-500">
                        No saved eligibility configuration
                        was returned by the server.
                    </p>

                    <button
                        type="button"
                        className="mt-3 text-sm font-medium text-brand-500"
                        onClick={() =>
                            void handleRefresh()
                        }
                    >
                        Retry
                    </button>

                </div>
            ) : (
                <form
                    onSubmit={handleSubmit}
                    className="space-y-6"
                >

                    {/* MANDATORY REQUIREMENTS */}

                    <div className="rounded-xl border border-gray-200 p-5 dark:border-gray-800">

                        <h3 className="font-semibold text-gray-800 dark:text-white">
                            Mandatory Requirements
                        </h3>

                        <p className="mt-2 text-sm text-gray-500">
                            These requirements are always
                            enforced by the backend.
                        </p>

                        <ul className="mt-4 space-y-2 text-sm text-gray-600 dark:text-gray-300">
                            <li>✓ Active membership</li>
                            <li>✓ Active user account</li>
                            <li>✓ Member account type</li>
                            <li>✓ Completed account setup</li>
                            <li>✓ Membership within election scope</li>
                        </ul>

                    </div>

                    {/* VOTER REQUIREMENTS */}

                    <div className="space-y-5 rounded-xl border border-gray-200 p-5 dark:border-gray-800">

                        <div>
                            <h3 className="font-semibold text-gray-800 dark:text-white">
                                Voter Requirements
                            </h3>

                            <p className="mt-1 text-sm text-gray-500">
                                General requirements for
                                participating in this election.
                            </p>
                        </div>

                        <div>
                            <label
                                htmlFor="minimum-membership-days"
                                className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
                            >
                                Minimum Membership Duration (Days)
                            </label>

                            <input
                                id="minimum-membership-days"
                                type="number"
                                min={0}
                                max={36500}
                                step={1}
                                required
                                value={
                                    Number.isFinite(
                                        form.minimumMembershipDays,
                                    )
                                        ? form.minimumMembershipDays
                                        : ""
                                }
                                disabled={disabled}
                                className={inputClass}
                                onChange={(event) =>
                                    updateField(
                                        "minimumMembershipDays",
                                        event.target.valueAsNumber,
                                    )
                                }
                            />

                            <p className="mt-1 text-xs text-gray-500">
                                Enter 0 if no minimum duration
                                is required.
                            </p>
                        </div>

                        <div className="grid gap-3 md:grid-cols-2">

                            {voterRequirements.map(
                                (requirement) => (
                                    <RequirementToggle
                                        key={requirement.field}
                                        requirement={requirement}
                                        checked={
                                            form[requirement.field]
                                        }
                                        disabled={disabled}
                                        onChange={(checked) =>
                                            updateField(
                                                requirement.field,
                                                checked,
                                            )
                                        }
                                    />
                                ),
                            )}

                        </div>

                    </div>

                    {/* CANDIDATE REQUIREMENTS */}

                    <div className="space-y-5 rounded-xl border border-gray-200 p-5 dark:border-gray-800">

                        <div>
                            <h3 className="font-semibold text-gray-800 dark:text-white">
                                Candidate Requirements
                            </h3>

                            <p className="mt-1 text-sm text-gray-500">
                                Additional requirements for
                                members seeking election.
                            </p>
                        </div>

                        <div>
                            <label
                                htmlFor="candidate-membership-days"
                                className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
                            >
                                Candidate Minimum Membership Duration (Days)
                            </label>

                            <input
                                id="candidate-membership-days"
                                type="number"
                                min={0}
                                max={36500}
                                step={1}
                                required
                                value={
                                    Number.isFinite(
                                        form.candidateMinimumMembershipDays,
                                    )
                                        ? form.candidateMinimumMembershipDays
                                        : ""
                                }
                                disabled={disabled}
                                className={inputClass}
                                onChange={(event) =>
                                    updateField(
                                        "candidateMinimumMembershipDays",
                                        event.target.valueAsNumber,
                                    )
                                }
                            />

                        </div>

                        <div className="grid gap-3 md:grid-cols-2">

                            {candidateRequirements.map(
                                (requirement) => (
                                    <RequirementToggle
                                        key={requirement.field}
                                        requirement={requirement}
                                        checked={
                                            form[requirement.field]
                                        }
                                        disabled={disabled}
                                        onChange={(checked) =>
                                            updateField(
                                                requirement.field,
                                                checked,
                                            )
                                        }
                                    />
                                ),
                            )}

                        </div>

                        <div className="rounded-lg bg-gray-50 p-4 dark:bg-gray-800">

                            <h4 className="text-sm font-semibold text-gray-800 dark:text-white">
                                Effective Candidate Requirements
                            </h4>

                            <div className="mt-3 grid gap-4 sm:grid-cols-2">

                                <div>
                                    <p className="text-xs text-gray-500">
                                        Minimum Membership Duration
                                    </p>

                                    <p className="mt-1 text-sm font-medium dark:text-white">
                                        {
                                            Math.max(
                                                form.minimumMembershipDays,
                                                form.candidateMinimumMembershipDays,
                                            ) || 0
                                        } days
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-gray-500">
                                        Contribution Compliance
                                    </p>

                                    <p className="mt-1 text-sm font-medium dark:text-white">
                                        {
                                            form.requireContributionCompliance ||
                                            form.candidateRequireContributionCompliance
                                                ? "Required"
                                                : "Not required"
                                        }
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-gray-500">
                                        Penalty Compliance
                                    </p>

                                    <p className="mt-1 text-sm font-medium dark:text-white">
                                        {
                                            form.requirePenaltyCompliance ||
                                            form.candidateRequirePenaltyCompliance
                                                ? "Required"
                                                : "Not required"
                                        }
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-gray-500">
                                        Identity Verification
                                    </p>

                                    <p className="mt-1 text-sm font-medium dark:text-white">
                                        Inherited from voter requirements
                                    </p>
                                </div>

                            </div>

                        </div>

                    </div>

                    {editable && (
                        <div className="flex flex-wrap justify-end gap-3">

                            <button
                                type="button"
                                disabled={
                                    submitting ||
                                    !dirty
                                }
                                className={secondaryButton}
                                onClick={() => {
                                    setForm(
                                        original
                                            ? { ...original }
                                            : null,
                                    );

                                    setError("");
                                    setMessage("");
                                }}
                            >
                                Reset Changes
                            </button>

                            <button
                                type="submit"
                                disabled={
                                    submitting ||
                                    !dirty
                                }
                                className="rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-600 disabled:opacity-50"
                            >
                                {submitting
                                    ? "Saving..."
                                    : "Save Eligibility"}
                            </button>

                        </div>
                    )}

                </form>
            )}

        </section>
    );
}