import { useState } from "react";

import type { FormEvent } from "react";

import OrganizationPositionDropdown
    from "../customDropdowns/OrganizationPositionDropdown";

import OrganizationUserDropdown
    from "../customDropdowns/OrganizationUserDropdown";

import OrganizationScopeSelector
    from "../customDropdowns/OrganizationScopeSelector";

import type {
    OrganizationAssignment,
    OrganizationScopeType,
    CreateOrganizationAssignmentDto,
    UpdateOrganizationAssignmentDto,
} from "../../types/OrganizationAssignmentType";

import {
    OrganizationField,
    OrganizationFeedback,
    organizationInputClass,
    organizationButtonClass,
    organizationSecondaryButtonClass,
    toLocalDateTimeInput,
} from "../customComponents/OrganizationSharedComponents";

type Props = {
    submitting: boolean;
    onCancel: () => void;
} & (
    | {
        mode: "create";
        initialPositionId?: string;
        onSubmit: (
            payload: CreateOrganizationAssignmentDto
        ) => Promise<boolean>;
    }
    | {
        mode: "edit";
        initialData: OrganizationAssignment;
        onSubmit: (
            payload: UpdateOrganizationAssignmentDto
        ) => Promise<boolean>;
    }
);

export default function OrganizationAssignmentForm(
    props: Props
) {
    const initial =
        props.mode === "edit"
            ? props.initialData
            : undefined;

    const [userId, setUserId] = useState(
        initial?.userId ?? ""
    );

    const [positionId, setPositionId] = useState(
        initial?.positionId ??
        (props.mode === "create"
            ? props.initialPositionId ?? ""
            : "")
    );

    const [scopeType, setScopeType] =
        useState<OrganizationScopeType>(
            initial?.scopeType ?? "GLOBAL"
        );

    const [scopeId, setScopeId] = useState(
        initial?.regionId ??
        initial?.branchId ??
        initial?.chapterId ??
        initial?.groupId ??
        ""
    );

    const [startsAt, setStartsAt] = useState(
        toLocalDateTimeInput(initial?.startsAt)
    );

    const [endsAt, setEndsAt] = useState(
        toLocalDateTimeInput(initial?.endsAt)
    );

    const [notes, setNotes] = useState(
        initial?.notes ?? ""
    );

    const [error, setError] = useState("");

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();

        setError("");

        const startDate =
            startsAt ? new Date(startsAt) : null;

        const endDate =
            endsAt ? new Date(endsAt) : null;

        if (
            (startDate && Number.isNaN(startDate.getTime())) ||
            (endDate && Number.isNaN(endDate.getTime()))
        ) {
            setError("Enter valid assignment dates.");
            return;
        }

        if (
            endDate &&
            endDate <= (startDate ?? new Date())
        ) {
            setError(
                "End date must be after the start date."
            );

            return;
        }

        if (notes.trim().length > 1000) {
            setError("Notes must not exceed 1000 characters.");
            return;
        }

        const datePayload = {
            ...(startDate
                ? { startsAt: startDate.toISOString() }
                : {}),

            endsAt: endDate?.toISOString() ?? null,

            notes: notes.trim() || null,
        };

        if (props.mode === "edit") {
            if (!startDate) {
                setError("Start date is required.");
                return;
            }

            await props.onSubmit(datePayload);

            return;
        }

        if (!userId || !positionId) {
            setError(
                "Select a user and organization position."
            );

            return;
        }

        if (
            scopeType !== "GLOBAL" &&
            !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
                scopeId.trim()
            )
        ) {
            setError("Select or enter a valid scope ID.");
            return;
        }

        const payload: CreateOrganizationAssignmentDto = {
            userId,
            positionId,
            scopeType,
            ...datePayload,
        };

        switch (scopeType) {
            case "REGION":
                payload.regionId = scopeId.trim();
                break;

            case "BRANCH":
                payload.branchId = scopeId.trim();
                break;

            case "CHAPTER":
                payload.chapterId = scopeId.trim();
                break;

            case "GROUP":
                payload.groupId = scopeId.trim();
                break;
        }

        await props.onSubmit(payload);
    };

    return (
        <form
            onSubmit={handleSubmit}
            className="space-y-6"
        >
            <OrganizationFeedback error={error} />

            {props.mode === "create" ? (
                <>
                    <div className="grid gap-5 md:grid-cols-2">
                        <OrganizationUserDropdown
                            value={userId}
                            onChange={setUserId}
                            disabled={props.submitting}
                            required
                        />

                        <OrganizationPositionDropdown
                            value={positionId}
                            onChange={setPositionId}
                            disabled={props.submitting}
                            required
                        />
                    </div>

                    <OrganizationScopeSelector
                        scopeType={scopeType}
                        scopeId={scopeId}
                        onScopeTypeChange={setScopeType}
                        onScopeIdChange={setScopeId}
                        disabled={props.submitting}
                    />
                </>
            ) : (
                <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-800">
                    <div className="grid gap-4 md:grid-cols-3">
                        <div>
                            <p className="text-xs text-gray-500">
                                Assigned User
                            </p>

                            <p className="font-medium dark:text-white">
                                {[
                                    initial?.user.firstName,
                                    initial?.user.lastName,
                                ].filter(Boolean).join(" ")
                                    || initial?.user.email}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs text-gray-500">
                                Position
                            </p>

                            <p className="font-medium dark:text-white">
                                {initial?.position.name}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs text-gray-500">
                                Scope
                            </p>

                            <p className="font-medium dark:text-white">
                                {initial?.scopeType}
                            </p>
                        </div>
                    </div>

                    <p className="mt-4 text-xs text-gray-500">
                        The assigned user, position and scope
                        cannot be changed.
                    </p>
                </div>
            )}

            <div className="grid gap-5 md:grid-cols-2">
                <OrganizationField
                    label="Start Date"
                    required={props.mode === "edit"}
                >
                    <input
                        type="datetime-local"
                        value={startsAt}
                        required={props.mode === "edit"}
                        disabled={props.submitting}
                        onChange={(event) =>
                            setStartsAt(event.target.value)
                        }
                        className={organizationInputClass}
                    />

                    {props.mode === "create" && (
                        <span className="text-xs text-gray-500">
                            Leave empty to start immediately.
                        </span>
                    )}
                </OrganizationField>

                <OrganizationField label="End Date">
                    <input
                        type="datetime-local"
                        value={endsAt}
                        disabled={props.submitting}
                        onChange={(event) =>
                            setEndsAt(event.target.value)
                        }
                        className={organizationInputClass}
                    />

                    <span className="text-xs text-gray-500">
                        Leave empty for an open-ended appointment.
                    </span>
                </OrganizationField>
            </div>

            <OrganizationField label="Appointment Notes">
                <textarea
                    rows={4}
                    value={notes}
                    maxLength={1000}
                    disabled={props.submitting}
                    onChange={(event) =>
                        setNotes(event.target.value)
                    }
                    className={organizationInputClass}
                />

                <span className="block text-right text-xs text-gray-500">
                    {notes.length}/1000
                </span>
            </OrganizationField>

            <div className="flex justify-end gap-3">
                <button
                    type="button"
                    disabled={props.submitting}
                    onClick={props.onCancel}
                    className={organizationSecondaryButtonClass}
                >
                    Cancel
                </button>

                <button
                    type="submit"
                    disabled={props.submitting}
                    className={organizationButtonClass}
                >
                    {props.submitting
                        ? "Saving..."
                        : props.mode === "create"
                            ? "Create Assignment"
                            : "Update Assignment"}
                </button>
            </div>
        </form>
    );
}