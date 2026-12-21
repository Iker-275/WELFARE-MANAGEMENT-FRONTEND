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

import DashboardAssignmentTargetSelect
    from "./DashboardAssignmentTargetSelect";
import {
    getAssignmentTargetLabel,
} from "../../../utils/dashboardAssignmentUtils";
interface Props {
    dashboardId: string;
    readOnly?: boolean;
}

const UUID_PATTERN =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function localDateTime(value?: string | null) {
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

export default function DashboardAssignmentsPanel({
    dashboardId,
    readOnly = false,
}: Props) {
    const [result, setResult] =
        useState<DashboardPage<AdminDashboardAssignment> | null>(null);

    const [page, setPage] = useState(1);
    const [revision, setRevision] = useState(0);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [error, setError] =
        useState<string | null>(null);

    const [editing, setEditing] =
        useState<AdminDashboardAssignment | null>(null);

    const [assignmentType, setAssignmentType] =
        useState<DashboardAssignmentType>("USER_TYPE");

    const [target, setTarget] = useState("MEMBER");
    const [priority, setPriority] = useState(100);
    const [isDefault, setIsDefault] = useState(false);
    const [isActive, setIsActive] = useState(true);
    const [startsAt, setStartsAt] = useState("");
    const [endsAt, setEndsAt] = useState("");

    useEffect(() => {
        let cancelled = false;

        setLoading(true);

        dashboardAdminService
            .listAssignments(dashboardId, {
                page,
                limit: 20,
            })
            .then((data) => {
                if (!cancelled) {
                    setResult(data);
                }
            })
            .catch((error) => {
                if (!cancelled) {
                    setError(getDashboardError(error));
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

    }, [dashboardId, page, revision]);

    function reset() {
        setEditing(null);
        setAssignmentType("USER_TYPE");
        setTarget("MEMBER");
        setPriority(100);
        setIsDefault(false);
        setIsActive(true);
        setStartsAt("");
        setEndsAt("");
    }

    function edit(assignment: AdminDashboardAssignment) {
        setEditing(assignment);
        setAssignmentType(assignment.assignmentType);

        setTarget(
            assignment[
            ASSIGNMENT_TARGET_FIELDS[
            assignment.assignmentType
            ]
            ] ?? "",
        );

        setPriority(assignment.priority);
        setIsDefault(assignment.isDefault);
        setIsActive(assignment.isActive);

        setStartsAt(localDateTime(assignment.startsAt));
        setEndsAt(localDateTime(assignment.endsAt));
    }

    async function submit() {
        if (readOnly || saving) {
            return;
        }

        setError(null);

        if (
            assignmentType !== "USER_TYPE" &&
            !UUID_PATTERN.test(target.trim())
        ) {
            setError("Enter a valid target UUID.");
            return;
        }

        if (
            !Number.isInteger(priority) ||
            priority < 0 ||
            priority > 10000
        ) {
            setError("Priority must be between 0 and 10000.");
            return;
        }

        if (
            startsAt &&
            endsAt &&
            new Date(startsAt) >= new Date(endsAt)
        ) {
            setError("The end date must follow the start date.");
            return;
        }

        const payload: DashboardAssignmentPayload = {
            assignmentType,

            [ASSIGNMENT_TARGET_FIELDS[assignmentType]]:
                target.trim(),

            priority,
            isDefault,
            isActive,

            startsAt: startsAt
                ? new Date(startsAt).toISOString()
                : null,

            endsAt: endsAt
                ? new Date(endsAt).toISOString()
                : null,
        };

        setSaving(true);

        try {
            if (editing) {
                await dashboardAdminService.updateAssignment(
                    dashboardId,
                    editing.id,
                    {
                        priority: payload.priority,
                        isDefault: payload.isDefault,
                        isActive: payload.isActive,
                        startsAt: payload.startsAt,
                        endsAt: payload.endsAt,
                    },
                );
            } else {
                await dashboardAdminService.createAssignment(
                    dashboardId,
                    payload,
                );
            }

            reset();
            setPage(1);
            setRevision((value) => value + 1);

        } catch (error) {
            setError(getDashboardError(error));

        } finally {
            setSaving(false);
        }
    }

    async function remove(
        assignment: AdminDashboardAssignment,
    ) {
        if (
            readOnly ||
            saving ||
            !window.confirm(
                "Remove this dashboard audience assignment?",
            )
        ) {
            return;
        }

        setSaving(true);
        setError(null);

        try {
            await dashboardAdminService.removeAssignment(
                dashboardId,
                assignment.id,
            );

            if (editing?.id === assignment.id) {
                reset();
            }

            setPage(1);
            setRevision((value) => value + 1);

        } catch (error) {
            setError(getDashboardError(error));

        } finally {
            setSaving(false);
        }
    }

    return (
        <div className="space-y-5">
            {error && (
                <p
                    role="alert"
                    className="
                        rounded-lg bg-red-50 p-3
                        text-sm text-red-600
                        dark:bg-red-500/10
                    "
                >
                    {error}
                </p>
            )}

            {!readOnly && (
                <form
                    className={panelClass}
                    onSubmit={(event) => {
                        event.preventDefault();
                        void submit();
                    }}
                >
                    <h2 className="
                        mb-4 font-semibold
                        text-gray-800 dark:text-white
                    ">
                        {editing
                            ? "Edit audience assignment"
                            : "Assign dashboard"}
                    </h2>

                    <fieldset
                        disabled={saving}
                        className="
                            grid grid-cols-1 gap-4
                            md:grid-cols-2 xl:grid-cols-3
                        "
                    >
                        <label className="block text-sm">
                            Audience type

                            <select
                                className={`${inputClass} mt-1`}
                                value={assignmentType}
                                disabled={Boolean(editing)}
                                onChange={(event) => {
                                    const type =
                                        event.target.value as
                                        DashboardAssignmentType;

                                    setAssignmentType(type);

                                    setTarget(
                                        type === "USER_TYPE"
                                            ? "MEMBER"
                                            : "",
                                    );
                                }}
                            >
                                {DASHBOARD_ASSIGNMENT_TYPES.map(
                                    (type) => (
                                        <option key={type} value={type}>
                                            {humanizeDashboardText(type)}
                                        </option>
                                    ),
                                )}
                            </select>
                        </label>

                        {/* <label className="block text-sm">
                            Audience target

                            {assignmentType === "USER_TYPE" ? (
                                <select
                                    className={`${inputClass} mt-1`}
                                    value={target}
                                    disabled={Boolean(editing)}
                                    onChange={(event) =>
                                        setTarget(event.target.value)
                                    }
                                >
                                    {["MEMBER", "ADMIN", "STAFF", "SYSTEM"]
                                        .map((type) => (
                                            <option key={type} value={type}>
                                                {humanizeDashboardText(type)}
                                            </option>
                                        ))}
                                </select>
                            ) : (
                                <input
                                    className={`${inputClass} mt-1`}
                                    value={target}
                                    disabled={Boolean(editing)}
                                    placeholder="Target UUID"
                                    required
                                    onChange={(event) =>
                                        setTarget(event.target.value)
                                    }
                                />
                            )}
                        </label> */}
                        <div className="space-y-1">
                            <p className="text-sm">
                                Audience target
                            </p>

                            {assignmentType === "USER_TYPE" ? (
                                <select
                                    className={inputClass}
                                    value={target}
                                    disabled={Boolean(editing)}
                                    onChange={(event) =>
                                        setTarget(event.target.value)
                                    }
                                >
                                    {[
                                        "MEMBER",
                                        "ADMIN",
                                        "STAFF",
                                        "SYSTEM",
                                    ].map((type) => (
                                        <option key={type} value={type}>
                                            {humanizeDashboardText(type)}
                                        </option>
                                    ))}
                                </select>
                            ) : (
                                <DashboardAssignmentTargetSelect
                                    key={`${assignmentType}-${editing?.id ?? "new"}`}
                                    assignmentType={assignmentType}
                                    value={target}
                                    onChange={setTarget}
                                    disabled={Boolean(editing) || saving}
                                />
                            )}
                        </div>
                        <label className="block text-sm">
                            Priority

                            <input
                                className={`${inputClass} mt-1`}
                                type="number"
                                min={0}
                                max={10000}
                                value={priority}
                                onChange={(event) =>
                                    setPriority(
                                        Number(event.target.value),
                                    )
                                }
                            />
                        </label>

                        <label className="block text-sm">
                            Effective from

                            <input
                                className={`${inputClass} mt-1`}
                                type="datetime-local"
                                value={startsAt}
                                onChange={(event) =>
                                    setStartsAt(event.target.value)
                                }
                            />
                        </label>

                        <label className="block text-sm">
                            Effective until

                            <input
                                className={`${inputClass} mt-1`}
                                type="datetime-local"
                                value={endsAt}
                                onChange={(event) =>
                                    setEndsAt(event.target.value)
                                }
                            />
                        </label>

                        <div className="space-y-3">
                            <label className="
                                flex items-center gap-2 text-sm
                            ">
                                <input
                                    type="checkbox"
                                    checked={isDefault}
                                    onChange={(event) =>
                                        setIsDefault(event.target.checked)
                                    }
                                />

                                Default dashboard
                            </label>

                            <label className="
                                flex items-center gap-2 text-sm
                            ">
                                <input
                                    type="checkbox"
                                    checked={isActive}
                                    onChange={(event) =>
                                        setIsActive(event.target.checked)
                                    }
                                />

                                Active assignment
                            </label>
                        </div>
                    </fieldset>

                    <p className="mt-4 text-xs text-gray-500">
                        Assignment grants dashboard access only.
                        It does not grant additional business
                        permissions or expand data scope.
                    </p>

                    <div className="
                        mt-4 flex justify-end gap-2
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

            <section className={panelClass}>
                <h2 className="
                    mb-4 font-semibold
                    text-gray-800 dark:text-white
                ">
                    Dashboard audiences
                </h2>

                {loading ? (
                    <p className="text-sm text-gray-500">
                        Loading assignments...
                    </p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="
                                border-b border-gray-200
                                text-gray-500 dark:border-gray-700
                            ">
                                <tr>
                                    {[
                                        "Audience",
                                        "Target",
                                        "Priority",
                                        "Default",
                                        "Status",
                                        "Actions",
                                    ].map((title) => (
                                        <th
                                            key={title}
                                            className="px-3 py-3"
                                        >
                                            {title}
                                        </th>
                                    ))}
                                </tr>
                            </thead>

                            <tbody className="
                                divide-y divide-gray-100
                                dark:divide-gray-800
                            ">
                                {result?.items.map((item) => (
                                    <tr key={item.id}>
                                        <td className="px-3 py-4">
                                            {humanizeDashboardText(
                                                item.assignmentType,
                                            )}
                                        </td>

                                        <td className="px-3 py-4">
                                            {item[
                                                ASSIGNMENT_TARGET_FIELDS[
                                                item.assignmentType
                                                ]
                                            ]}
                                        </td>

                                        <td className="px-3 py-4">
                                            {item.priority}
                                        </td>

                                        <td className="px-3 py-4">
                                            {item.isDefault ? "Yes" : "No"}
                                        </td>

                                        <td className="px-3 py-4">
                                            {item.isActive
                                                ? "Active"
                                                : "Inactive"}
                                        </td>

                                        <td className="px-3 py-4">
                                            {!readOnly && (
                                                <div className="flex gap-3">
                                                    <button
                                                        className="text-brand-500"
                                                        disabled={saving}
                                                        onClick={() => edit(item)}
                                                    >
                                                        Edit
                                                    </button>

                                                    <button
                                                        className="text-red-500"
                                                        disabled={saving}
                                                        onClick={() => {
                                                            void remove(item);
                                                        }}
                                                    >
                                                        Remove
                                                    </button>
                                                </div>
                                            )}
                                        </td>
                                    </tr>
                                ))}

                                {!result?.items.length && (
                                    <tr>
                                        <td
                                            colSpan={6}
                                            className="
                                                py-8 text-center
                                                text-gray-500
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

                <div className="
                    mt-4 flex items-center
                    justify-between gap-3
                ">
                    <p className="text-xs text-gray-500">
                        {result?.total ?? 0} assignments
                    </p>

                    <div className="flex gap-2">
                        <button
                            className={buttonClass}
                            disabled={
                                loading || !result?.hasPrevious
                            }
                            onClick={() =>
                                setPage((value) => value - 1)
                            }
                        >
                            Previous
                        </button>

                        <button
                            className={buttonClass}
                            disabled={
                                loading || !result?.hasNext
                            }
                            onClick={() =>
                                setPage((value) => value + 1)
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