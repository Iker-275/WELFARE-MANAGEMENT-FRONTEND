import {
    useEffect,
    useId,
    useState,
} from "react";

import dashboardAssignmentOptionsService
    from "../../../api/DashboardAssignmentOptionsApi";

import type {
    DashboardAssignmentOption,
    DashboardAssignmentOptionsResponse,
} from "../../../api/DashboardAssignmentOptionsApi";

import type {
    DashboardAssignmentType,
} from "../../../types/DashboardAdminType";

import {
    DASHBOARD_INPUT_CLASS as inputClass,
    DASHBOARD_BUTTON_CLASS as buttonClass,
} from "../../../utils/dashboardAdminUtils";

import {
    getDashboardError,
    humanizeDashboardText,
} from "../../../utils/dashboardRuntimeUtils";

// ======================================================
// TYPES
// ======================================================

interface Props {
    assignmentType: DashboardAssignmentType;

    value: string;

    onChange: (value: string) => void;

    disabled?: boolean;

    displayLabel?: string;
}

// ======================================================
// CONSTANTS
// ======================================================

const UUID_PATTERN =
    /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;

// ======================================================
// SAFE DISPLAY HELPERS
// ======================================================

function safeDisplayText(
    value?: string | null,
): string | null {
    if (typeof value !== "string") {
        return null;
    }

    const normalized =
        value.trim();

    if (
        !normalized ||
        UUID_PATTERN.test(normalized)
    ) {
        return null;
    }

    return normalized;
}

// ======================================================
// UNAVAILABLE TARGET LABEL
// ======================================================

function getUnavailableTargetLabel(
    assignmentType: DashboardAssignmentType,
): string {
    switch (assignmentType) {
        case "USER_TYPE":
            return "Unavailable user type";

        case "ROLE":
            return "Unavailable role";

        case "ORGANIZATION_POSITION":
            return "Unavailable position";

        case "REGION":
            return "Unavailable region";

        case "BRANCH":
            return "Unavailable branch";

        case "CHAPTER":
            return "Unavailable chapter";

        case "COUNTY":
            return "Unavailable county";

        case "GROUP":
            return "Unavailable group";

        case "USER":
            return "Unavailable user";

        default:
            return "Unavailable target";
    }
}

// ======================================================
// OPTION LABEL
// ======================================================

function getOptionLabel(
    option: DashboardAssignmentOption,

    assignmentType: DashboardAssignmentType,
): string {
    return (
        safeDisplayText(option.label) ||
        getUnavailableTargetLabel(
            assignmentType,
        )
    );
}

// ======================================================
// COMPONENT
// ======================================================

export default function DashboardAssignmentTargetSelect({
    assignmentType,
    value,
    onChange,
    disabled = false,
    displayLabel,
}: Props) {
    // ==================================================
    // STATE
    // ==================================================

    const selectId =
        useId();

    const searchId =
        useId();

    const [search, setSearch] =
        useState("");

    const [query, setQuery] =
        useState("");

    const [page, setPage] =
        useState(1);

    const [revision, setRevision] =
        useState(0);

    const [result, setResult] =
        useState<
            DashboardAssignmentOptionsResponse | null
        >(null);

    const [selected, setSelected] =
        useState<
            DashboardAssignmentOption | null
        >(null);

    const [loading, setLoading] =
        useState(!disabled);

    const [error, setError] =
        useState<string | null>(null);

    // ==================================================
    // DEBOUNCED SEARCH
    // ==================================================

    useEffect(() => {
        if (disabled) {
            return;
        }

        const timeout =
            window.setTimeout(
                () => {
                    setQuery(
                        search.trim(),
                    );

                    setPage(1);
                },
                300,
            );

        return () =>
            window.clearTimeout(timeout);

    }, [
        search,
        disabled,
    ]);

    // ==================================================
    // RESET SELECTED OPTION
    // ==================================================

    useEffect(() => {
        if (!value) {
            setSelected(null);
        }
    }, [value]);

    // ==================================================
    // FETCH AUDIENCE TARGETS
    // ==================================================

    useEffect(() => {
        if (disabled) {
            setLoading(false);

            return;
        }

        const controller =
            new AbortController();

        setLoading(true);

        setError(null);

        setResult(null);

        dashboardAssignmentOptionsService
            .list(
                {
                    assignmentType,

                    ...(query
                        ? {
                            search: query,
                        }
                        : {}),

                    page,

                    limit: 20,
                },

                controller.signal,
            )
            .then((data) => {
                if (
                    !controller.signal.aborted
                ) {
                    setResult(data);
                }
            })
            .catch((error) => {
                if (
                    !controller.signal.aborted
                ) {
                    setError(
                        getDashboardError(error),
                    );
                }
            })
            .finally(() => {
                if (
                    !controller.signal.aborted
                ) {
                    setLoading(false);
                }
            });

        return () =>
            controller.abort();

    }, [
        assignmentType,
        query,
        page,
        revision,
        disabled,
    ]);

    // ==================================================
    // AVAILABLE OPTIONS
    // ==================================================

    const options =
        result?.items ?? [];

    // Preserve a selected option when the user
    // searches for other targets or changes page.

    const visibleOptions =
        selected &&
        selected.value === value &&
        !options.some(
            (option) =>
                option.value === value,
        )
            ? [
                selected,
                ...options,
            ]
            : options;

    // ==================================================
    // SELECT TARGET
    // ==================================================

    function selectTarget(
        nextValue: string,
    ) {
        if (disabled) {
            return;
        }

        const option =
            visibleOptions.find(
                (item) =>
                    item.value === nextValue,
            ) ?? null;

        setSelected(option);

        // The API receives the internal identifier.
        // The user sees only the option label.

        onChange(nextValue);
    }

    // ==================================================
    // RESOLVE CURRENT TARGET LABEL
    // ==================================================

    const selectedLabel =
        selected?.value === value
            ? safeDisplayText(
                selected.label,
            )
            : null;

    const resolvedOption =
        options.find(
            (option) =>
                option.value === value,
        );

    const resolvedLabel =
        safeDisplayText(
            resolvedOption?.label,
        );

    const userTypeLabel =
        assignmentType === "USER_TYPE" &&
        [
            "MEMBER",
            "ADMIN",
            "STAFF",
            "SYSTEM",
        ].includes(value)
            ? humanizeDashboardText(
                value,
            )
            : null;

    const currentLabel =
        safeDisplayText(displayLabel) ||
        selectedLabel ||
        resolvedLabel ||
        userTypeLabel ||
        (
            value
                ? getUnavailableTargetLabel(
                    assignmentType,
                )
                : "No target selected"
        );

    // ==================================================
    // READ-ONLY / EDIT MODE
    // ==================================================

    if (disabled) {
        return (
            <input
                id={selectId}
                type="text"
                aria-label="Audience target"
                className={`
                    ${inputClass}
                    cursor-not-allowed
                    bg-gray-50
                    dark:bg-gray-800
                `}
                value={currentLabel}
                readOnly
                disabled
            />
        );
    }

    // ==================================================
    // CHECK WHETHER SELECTED TARGET IS AVAILABLE
    // ==================================================

    const hasSelectedOption =
        visibleOptions.some(
            (option) =>
                option.value === value,
        );

    // ==================================================
    // RENDER
    // ==================================================

    return (
        <div className="space-y-2">

            {/* Search */}

            <label
                htmlFor={searchId}
                className="sr-only"
            >
                Search audience targets
            </label>

            <input
                id={searchId}
                className={inputClass}
                type="search"
                placeholder="Search audience targets..."
                maxLength={100}
                value={search}
                onChange={(event) =>
                    setSearch(
                        event.target.value,
                    )
                }
            />

            {/* Target selector */}

            <label
                htmlFor={selectId}
                className="sr-only"
            >
                Select audience target
            </label>

            <select
                id={selectId}
                className={inputClass}
                value={value}
                required
                disabled={
                    loading ||
                    Boolean(error)
                }
                onChange={(event) =>
                    selectTarget(
                        event.target.value,
                    )
                }
            >
                <option value="">
                    {loading
                        ? "Loading targets..."
                        : "Select audience target"}
                </option>

                {/* Preserve an externally supplied
                    selection without exposing its ID. */}

                {value &&
                    !hasSelectedOption && (
                        <option
                            value={value}
                            disabled
                        >
                            {currentLabel}
                        </option>
                    )}

                {/* Available targets */}

                {visibleOptions.map((option) => {
                    const label =
                        getOptionLabel(
                            option,

                            assignmentType,
                        );

                    const description =
                        safeDisplayText(
                            option.description,
                        );

                    return (
                        <option
                            key={option.value}
                            value={option.value}
                        >
                            {label}

                            {description
                                ? ` - ${description}`
                                : ""}
                        </option>
                    );
                })}
            </select>

            {/* Loading state */}

            {loading && (
                <p
                    role="status"
                    className="
                        text-xs
                        text-gray-500
                        dark:text-gray-400
                    "
                >
                    Loading audience targets...
                </p>
            )}

            {/* Empty state */}

            {!loading &&
                !error &&
                !options.length && (
                    <p className="
                        text-xs
                        text-gray-500
                        dark:text-gray-400
                    ">
                        {query
                            ? "No matching audience targets."
                            : "No audience targets available."}
                    </p>
                )}

            {/* Error state */}

            {error && (
                <div className="space-y-2">
                    <p
                        role="alert"
                        className="
                            text-xs
                            text-red-500
                        "
                    >
                        {error}
                    </p>

                    <button
                        type="button"
                        className={buttonClass}
                        onClick={() =>
                            setRevision(
                                (current) =>
                                    current + 1,
                            )
                        }
                    >
                        Retry
                    </button>
                </div>
            )}

            {/* Pagination */}

            {!error &&
                (
                    result?.hasPrevious ||
                    result?.hasNext
                ) && (
                    <div className="
                        flex items-center
                        justify-between
                        gap-2
                    ">
                        <span className="
                            text-xs
                            text-gray-500
                            dark:text-gray-400
                        ">
                            Page {page}
                        </span>

                        <div className="flex gap-2">
                            <button
                                type="button"
                                className={buttonClass}
                                disabled={
                                    loading ||
                                    !result?.hasPrevious
                                }
                                onClick={() =>
                                    setPage(
                                        (current) =>
                                            Math.max(
                                                1,
                                                current - 1,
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
                                    !result?.hasNext
                                }
                                onClick={() =>
                                    setPage(
                                        (current) =>
                                            current + 1,
                                    )
                                }
                            >
                                Next
                            </button>
                        </div>
                    </div>
                )}
        </div>
    );
}