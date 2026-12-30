import {
    useEffect,
    useState,
} from "react";

import dashboardAdminService
    from "../../../api/DashboardAdminApi";

import type {
    AdminDashboardAssignment,
    DashboardAssignmentType,
    DashboardAssignmentPayload,
    DashboardPage,
} from "../../../types/DashboardAdminType";

import {
    ASSIGNMENT_TARGET_FIELDS,
    DASHBOARD_ASSIGNMENT_TYPES,
    DASHBOARD_INPUT_CLASS as inputClass,
    DASHBOARD_BUTTON_CLASS as buttonClass,
    DASHBOARD_PRIMARY_CLASS as primaryClass,
    DASHBOARD_PANEL_CLASS as panelClass,
} from "../../../utils/dashboardAdminUtils";

import {
    getDashboardError,
    humanizeDashboardText,
} from "../../../utils/dashboardRuntimeUtils";

import {
    getAssignmentTargetLabel,
} from "../../../utils/dashboardAssignmentUtils";

import DashboardAssignmentTargetSelect
    from "./DashboardAssignmentTargetSelect";

// ======================================================
// TYPES
// ======================================================

interface Props {
    dashboardId: string;

    readOnly?: boolean;
}

// ======================================================
// CONSTANTS
// ======================================================

const UUID_PATTERN =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const USER_TYPES = [
    "MEMBER",
    "ADMIN",
    "STAFF",
    "SYSTEM",
];

// ======================================================
// HELPERS
// ======================================================

function localDateTime(
    value?: string | null,
): string {
    if (!value) {
        return "";
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "";
    }

    const local = new Date(
        date.getTime() -
        date.getTimezoneOffset() * 60000,
    );

    return local.toISOString().slice(0, 16);
}

// ======================================================
// COMPONENT
// ======================================================

export default function DashboardAssignmentsPanel({
    dashboardId,
    readOnly = false,
}: Props) {
    // ==================================================
    // STATE
    // ==================================================

    const [result, setResult] =
        useState<
            DashboardPage<AdminDashboardAssignment> | null
        >(null);

    const [page, setPage] =
        useState(1);

    const [revision, setRevision] =
        useState(0);

    const [loading, setLoading] =
        useState(true);

    const [saving, setSaving] =
        useState(false);

    const [error, setError] =
        useState<string | null>(null);

    const [editing, setEditing] =
        useState<AdminDashboardAssignment | null>(
            null,
        );

    const [assignmentType, setAssignmentType] =
        useState<DashboardAssignmentType>(
            "USER_TYPE",
        );

    const [target, setTarget] =
        useState("MEMBER");

    const [priority, setPriority] =
        useState(100);

    const [isDefault, setIsDefault] =
        useState(false);

    const [isActive, setIsActive] =
        useState(true);

    const [startsAt, setStartsAt] =
        useState("");

    const [endsAt, setEndsAt] =
        useState("");

    // ==================================================
    // FETCH ASSIGNMENTS
    // ==================================================

    useEffect(() => {
        let cancelled = false;

        setLoading(true);

        dashboardAdminService
            .listAssignments(
                dashboardId,
                {
                    page,
                    limit: 20,
                },
            )
            .then((data) => {
                if (!cancelled) {
                    setResult(data);
                }
            })
            .catch((error) => {
                if (!cancelled) {
                    setError(
                        getDashboardError(error),
                    );
                }
            })
            .finally(() => {
                if (!cancelled) {
                    setLoading(false);
                }
            });

        return () => {
            cancelled = true;
        };

    }, [
        dashboardId,
        page,
        revision,
    ]);

    // ==================================================
    // RESET FORM
    // ==================================================

    function reset() {
        setEditing(null);

        setAssignmentType("USER_TYPE");

        setTarget("MEMBER");

        setPriority(100);

        setIsDefault(false);

        setIsActive(true);

        setStartsAt("");

        setEndsAt("");

        setError(null);
    }

    // ==================================================
    // EDIT ASSIGNMENT
    // ==================================================

    function edit(
        assignment: AdminDashboardAssignment,
    ) {
        if (readOnly || saving) {
            return;
        }

        setError(null);

        setEditing(assignment);

        setAssignmentType(
            assignment.assignmentType,
        );

        // Retain the actual target ID internally.
        // The form displays its human-readable label.

        setTarget(
            assignment[
                ASSIGNMENT_TARGET_FIELDS[
                    assignment.assignmentType
                ]
            ] ?? "",
        );

        setPriority(
            assignment.priority,
        );

        setIsDefault(
            assignment.isDefault,
        );

        setIsActive(
            assignment.isActive,
        );

        setStartsAt(
            localDateTime(
                assignment.startsAt,
            ),
        );

        setEndsAt(
            localDateTime(
                assignment.endsAt,
            ),
        );
    }

    // ==================================================
    // CHANGE AUDIENCE TYPE
    // ==================================================

    function changeAssignmentType(
        type: DashboardAssignmentType,
    ) {
        if (editing || saving || readOnly) {
            return;
        }

        setError(null);

        setAssignmentType(type);

        setTarget(
            type === "USER_TYPE"
                ? "MEMBER"
                : "",
        );
    }

    // ==================================================
    // SUBMIT ASSIGNMENT
    // ==================================================

    async function submit() {
        if (readOnly || saving) {
            return;
        }

        setError(null);

        // ==============================================
        // VALIDATE TARGET
        // ==============================================

        const normalizedTarget =
            target.trim();

        // Existing assignment targets are immutable.
        // Only validate target selection when creating.

        if (!editing) {
            if (!normalizedTarget) {
                setError(
                    "Please select an audience target.",
                );

                return;
            }

            if (
                assignmentType === "USER_TYPE" &&
                !USER_TYPES.includes(
                    normalizedTarget,
                )
            ) {
                setError(
                    "Please select a valid user type.",
                );

                return;
            }

            if (
                assignmentType !== "USER_TYPE" &&
                !UUID_PATTERN.test(
                    normalizedTarget,
                )
            ) {
                setError(
                    "Please select a valid audience target.",
                );

                return;
            }
        }

        // ==============================================
        // VALIDATE PRIORITY
        // ==============================================

        if (
            !Number.isInteger(priority) ||
            priority < 0 ||
            priority > 10000
        ) {
            setError(
                "Priority must be between 0 and 10000.",
            );

            return;
        }

        // ==============================================
        // VALIDATE EFFECTIVE DATES
        // ==============================================

        const startDate =
            startsAt
                ? new Date(startsAt)
                : null;

        const endDate =
            endsAt
                ? new Date(endsAt)
                : null;

        if (
            startDate &&
            Number.isNaN(
                startDate.getTime(),
            )
        ) {
            setError(
                "Please enter a valid effective start date.",
            );

            return;
        }

        if (
            endDate &&
            Number.isNaN(
                endDate.getTime(),
            )
        ) {
            setError(
                "Please enter a valid effective end date.",
            );

            return;
        }

        if (
            startDate &&
            endDate &&
            startDate >= endDate
        ) {
            setError(
                "The end date must follow the start date.",
            );

            return;
        }

        // ==============================================
        // SHARED ASSIGNMENT SETTINGS
        // ==============================================

        const settings = {
            priority,

            isDefault,

            isActive,

            startsAt:
                startDate
                    ? startDate.toISOString()
                    : null,

            endsAt:
                endDate
                    ? endDate.toISOString()
                    : null,
        };

        setSaving(true);

        try {
            if (editing) {
                // Audience type and target are not
                // changed when editing an assignment.

                await dashboardAdminService.updateAssignment(
                    dashboardId,

                    editing.id,

                    settings,
                );

            } else {
                const payload: DashboardAssignmentPayload = {
                    assignmentType,

                    [ASSIGNMENT_TARGET_FIELDS[
                        assignmentType
                    ]]: normalizedTarget,

                    ...settings,
                };

                await dashboardAdminService.createAssignment(
                    dashboardId,

                    payload,
                );
            }

            reset();

            setPage(1);

            setRevision(
                (value) => value + 1,
            );

        } catch (error) {
            setError(
                getDashboardError(error),
            );

        } finally {
            setSaving(false);
        }
    }

    // ==================================================
    // REMOVE ASSIGNMENT
    // ==================================================

    async function remove(
        assignment: AdminDashboardAssignment,
    ) {
        if (readOnly || saving) {
            return;
        }

        const targetLabel =
            getAssignmentTargetLabel(
                assignment,
            );

        const confirmed =
            window.confirm(
                `Remove the dashboard audience assignment for "${targetLabel}"?`,
            );

        if (!confirmed) {
            return;
        }

        setSaving(true);

        setError(null);

        try {
            await dashboardAdminService.removeAssignment(
                dashboardId,

                assignment.id,
            );

            if (
                editing?.id === assignment.id
            ) {
                reset();
            }

            setPage(1);

            setRevision(
                (value) => value + 1,
            );

        } catch (error) {
            setError(
                getDashboardError(error),
            );

        } finally {
            setSaving(false);
        }
    }

    // ==================================================
    // RENDER
    // ==================================================

    return (
        <div className="space-y-5">

            {/* Error message */}

            {error && (
                <p
                    role="alert"
                    className="
                        rounded-lg
                        bg-red-50 p-3
                        text-sm text-red-600
                        dark:bg-red-500/10
                        dark:text-red-400
                    "
                >
                    {error}
                </p>
            )}

            {/* Assignment form */}

            {!readOnly && (
                <form
                    className={panelClass}
                    onSubmit={(event) => {
                        event.preventDefault();

                        void submit();
                    }}
                >
                    {/* Form header */}

                    <div className="mb-5">
                        <h2 className="
                            font-semibold
                            text-gray-800
                            dark:text-white
                        ">
                            {editing
                                ? "Edit audience assignment"
                                : "Assign dashboard"}
                        </h2>

                        {editing && (
                            <p className="
                                mt-1 text-sm
                                text-gray-500
                                dark:text-gray-400
                            ">
                                Updating assignment for{" "}

                                <span className="
                                    font-medium
                                    text-gray-700
                                    dark:text-gray-200
                                ">
                                    {getAssignmentTargetLabel(
                                        editing,
                                    )}
                                </span>
                            </p>
                        )}
                    </div>

                    <fieldset
                        disabled={saving}
                        className="
                            grid grid-cols-1 gap-4
                            md:grid-cols-2
                            xl:grid-cols-3
                        "
                    >
                        {/* Audience type */}

                        <label className="block text-sm">
                            Audience type

                            <select
                                className={`${inputClass} mt-1`}
                                value={assignmentType}
                                disabled={Boolean(editing)}
                                onChange={(event) => {
                                    changeAssignmentType(
                                        event.target.value as
                                            DashboardAssignmentType,
                                    );
                                }}
                            >
                                {DASHBOARD_ASSIGNMENT_TYPES.map(
                                    (type) => (
                                        <option
                                            key={type}
                                            value={type}
                                        >
                                            {humanizeDashboardText(
                                                type,
                                            )}
                                        </option>
                                    ),
                                )}
                            </select>
                        </label>

                        {/* Audience target */}

                        <div className="space-y-1">
                            <p className="text-sm">
                                Audience target
                            </p>

                            {editing ? (
                                // Edit mode:
                                // Display the resolved name,
                                // never the underlying UUID.

                                <DashboardAssignmentTargetSelect
                                    key={`${assignmentType}-${editing.id}`}
                                    assignmentType={assignmentType}
                                    value={target}
                                    onChange={setTarget}
                                    disabled
                                    displayLabel={
                                        getAssignmentTargetLabel(
                                            editing,
                                        )
                                    }
                                />

                            ) : assignmentType === "USER_TYPE" ? (
                                // Create mode: user type.

                                <select
                                    className={inputClass}
                                    value={target}
                                    required
                                    onChange={(event) =>
                                        setTarget(
                                            event.target.value,
                                        )
                                    }
                                >
                                    {USER_TYPES.map(
                                        (type) => (
                                            <option
                                                key={type}
                                                value={type}
                                            >
                                                {humanizeDashboardText(
                                                    type,
                                                )}
                                            </option>
                                        ),
                                    )}
                                </select>

                            ) : (
                                // Create mode: searchable
                                // audience target selector.

                                <DashboardAssignmentTargetSelect
                                    key={`${assignmentType}-new`}
                                    assignmentType={assignmentType}
                                    value={target}
                                    onChange={setTarget}
                                    disabled={saving}
                                />
                            )}
                        </div>

                        {/* Priority */}

                        <label className="block text-sm">
                            Priority

                            <input
                                className={`${inputClass} mt-1`}
                                type="number"
                                min={0}
                                max={10000}
                                step={1}
                                required
                                value={priority}
                                onChange={(event) =>
                                    setPriority(
                                        Number(
                                            event.target.value,
                                        ),
                                    )
                                }
                            />
                        </label>

                        {/* Effective from */}

                        <label className="block text-sm">
                            Effective from

                            <input
                                className={`${inputClass} mt-1`}
                                type="datetime-local"
                                value={startsAt}
                                onChange={(event) =>
                                    setStartsAt(
                                        event.target.value,
                                    )
                                }
                            />
                        </label>

                        {/* Effective until */}

                        <label className="block text-sm">
                            Effective until

                            <input
                                className={`${inputClass} mt-1`}
                                type="datetime-local"
                                value={endsAt}
                                onChange={(event) =>
                                    setEndsAt(
                                        event.target.value,
                                    )
                                }
                            />
                        </label>

                        {/* Assignment options */}

                        <div className="space-y-3">
                            <label className="
                                flex items-center
                                gap-2 text-sm
                            ">
                                <input
                                    type="checkbox"
                                    checked={isDefault}
                                    onChange={(event) =>
                                        setIsDefault(
                                            event.target.checked,
                                        )
                                    }
                                />

                                Default dashboard
                            </label>

                            <label className="
                                flex items-center
                                gap-2 text-sm
                            ">
                                <input
                                    type="checkbox"
                                    checked={isActive}
                                    onChange={(event) =>
                                        setIsActive(
                                            event.target.checked,
                                        )
                                    }
                                />

                                Active assignment
                            </label>
                        </div>
                    </fieldset>

                    {/* Assignment information */}

                    {editing && (
                        <div className="
                            mt-4 rounded-lg
                            bg-gray-50 p-3
                            text-xs leading-relaxed
                            text-gray-600
                            dark:bg-gray-800
                            dark:text-gray-400
                        ">
                            The audience type and target
                            cannot be changed for an
                            existing assignment.

                            To assign this dashboard to
                            another audience, create a
                            new assignment.
                        </div>
                    )}

                    <p className="
                        mt-4 text-xs
                        text-gray-500
                        dark:text-gray-400
                    ">
                        Assignment grants dashboard access
                        only. It does not grant additional
                        business permissions or expand
                        data scope.
                    </p>

                    {/* Form actions */}

                    <div className="
                        mt-4 flex
                        justify-end gap-2
                    ">
                        {editing && (
                            <button
                                type="button"
                                className={buttonClass}
                                onClick={reset}
                                disabled={saving}
                            >
                                Cancel
                            </button>
                        )}

                        <button
                            type="submit"
                            className={primaryClass}
                            disabled={saving}
                        >
                            {saving
                                ? "Saving..."
                                : editing
                                    ? "Update assignment"
                                    : "Create assignment"}
                        </button>
                    </div>
                </form>
            )}

            {/* Dashboard audiences */}

            <section className={panelClass}>
                <h2 className="
                    mb-4 font-semibold
                    text-gray-800
                    dark:text-white
                ">
                    Dashboard audiences
                </h2>

                {loading ? (
                    <p className="
                        py-5 text-sm
                        text-gray-500
                    ">
                        Loading assignments...
                    </p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="
                            w-full text-left text-sm
                        ">
                            {/* Table header */}

                            <thead className="
                                border-b
                                border-gray-200
                                text-gray-500
                                dark:border-gray-700
                                dark:text-gray-400
                            ">
                                <tr>
                                    {[
                                        "Audience",
                                        "Target",
                                        "Priority",
                                        "Default",
                                        "Status",
                                        ...(
                                            readOnly
                                                ? []
                                                : ["Actions"]
                                        ),
                                    ].map((title) => (
                                        <th
                                            key={title}
                                            className="
                                                whitespace-nowrap
                                                px-3 py-3
                                                font-medium
                                            "
                                        >
                                            {title}
                                        </th>
                                    ))}
                                </tr>
                            </thead>

                            {/* Table body */}

                            <tbody className="
                                divide-y
                                divide-gray-100
                                dark:divide-gray-800
                            ">
                                {result?.items.map(
                                    (item) => (
                                        <tr
                                            key={item.id}
                                            className="
                                                transition-colors
                                                hover:bg-gray-50
                                                dark:hover:bg-white/[0.02]
                                            "
                                        >
                                            {/* Audience type */}

                                            <td className="
                                                whitespace-nowrap
                                                px-3 py-4
                                                text-gray-700
                                                dark:text-gray-300
                                            ">
                                                {humanizeDashboardText(
                                                    item.assignmentType,
                                                )}
                                            </td>

                                            {/* Audience target */}

                                            <td className="px-3 py-4">
                                                <span className="
                                                    text-sm
                                                    font-medium
                                                    text-gray-800
                                                    dark:text-gray-200
                                                ">
                                                    {getAssignmentTargetLabel(
                                                        item,
                                                    )}
                                                </span>
                                            </td>

                                            {/* Priority */}

                                            <td className="
                                                px-3 py-4
                                                text-gray-700
                                                dark:text-gray-300
                                            ">
                                                {item.priority}
                                            </td>

                                            {/* Default */}

                                            <td className="px-3 py-4">
                                                {item.isDefault ? (
                                                    <span className="
                                                        inline-flex
                                                        rounded-full
                                                        bg-brand-50
                                                        px-2.5 py-1
                                                        text-xs
                                                        font-medium
                                                        text-brand-600
                                                        dark:bg-brand-500/10
                                                        dark:text-brand-400
                                                    ">
                                                        Yes
                                                    </span>
                                                ) : (
                                                    <span className="
                                                        text-gray-500
                                                        dark:text-gray-400
                                                    ">
                                                        No
                                                    </span>
                                                )}
                                            </td>

                                            {/* Status */}

                                            <td className="px-3 py-4">
                                                <span
                                                    className={`
                                                        inline-flex
                                                        rounded-full
                                                        px-2.5 py-1
                                                        text-xs
                                                        font-medium
                                                        ${
                                                            item.isActive
                                                                ? `
                                                                    bg-green-50
                                                                    text-green-700
                                                                    dark:bg-green-500/10
                                                                    dark:text-green-400
                                                                `
                                                                : `
                                                                    bg-gray-100
                                                                    text-gray-600
                                                                    dark:bg-gray-800
                                                                    dark:text-gray-400
                                                                `
                                                        }
                                                    `}
                                                >
                                                    {item.isActive
                                                        ? "Active"
                                                        : "Inactive"}
                                                </span>
                                            </td>

                                            {/* Actions */}

                                            {!readOnly && (
                                                <td className="px-3 py-4">
                                                    <div className="
                                                        flex items-center
                                                        gap-3
                                                    ">
                                                        <button
                                                            type="button"
                                                            className="
                                                                text-brand-500
                                                                hover:text-brand-600
                                                                disabled:opacity-50
                                                            "
                                                            disabled={saving}
                                                            onClick={() =>
                                                                edit(item)
                                                            }
                                                        >
                                                            Edit
                                                        </button>

                                                        <button
                                                            type="button"
                                                            className="
                                                                text-red-500
                                                                hover:text-red-600
                                                                disabled:opacity-50
                                                            "
                                                            disabled={saving}
                                                            onClick={() => {
                                                                void remove(
                                                                    item,
                                                                );
                                                            }}
                                                        >
                                                            Remove
                                                        </button>
                                                    </div>
                                                </td>
                                            )}
                                        </tr>
                                    ),
                                )}

                                {/* Empty state */}

                                {!result?.items.length && (
                                    <tr>
                                        <td
                                            colSpan={
                                                readOnly
                                                    ? 5
                                                    : 6
                                            }
                                            className="
                                                py-10
                                                text-center
                                                text-gray-500
                                                dark:text-gray-400
                                            "
                                        >
                                            No audience assignments.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Pagination */}

                <div className="
                    mt-4 flex
                    items-center
                    justify-between
                    gap-3
                ">
                    <p className="
                        text-xs
                        text-gray-500
                        dark:text-gray-400
                    ">
                        {result?.total ?? 0}{" "}

                        {(result?.total ?? 0) === 1
                            ? "assignment"
                            : "assignments"}
                    </p>

                    <div className="flex gap-2">
                        <button
                            type="button"
                            className={buttonClass}
                            disabled={
                                loading ||
                                saving ||
                                !result?.hasPrevious
                            }
                            onClick={() =>
                                setPage(
                                    (value) =>
                                        Math.max(
                                            1,
                                            value - 1,
                                        ),
                                )
                            }
                        >
                            Previous
                        </button>

                        <button
                            type="button"
                            className={buttonClass}
                            disabled={
                                loading ||
                                saving ||
                                !result?.hasNext
                            }
                            onClick={() =>
                                setPage(
                                    (value) =>
                                        value + 1,
                                )
                            }
                        >
                            Next
                        </button>
                    </div>
                </div>
            </section>
        </div>
    );
}