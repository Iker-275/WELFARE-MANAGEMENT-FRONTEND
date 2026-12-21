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
} from "../../../utils/dashboardRuntimeUtils";

interface Props {
    assignmentType: DashboardAssignmentType;

    value: string;

    onChange: (value: string) => void;

    disabled?: boolean;
}

export default function DashboardAssignmentTargetSelect({
    assignmentType,
    value,
    onChange,
    disabled = false,
}: Props) {
    const selectId = useId();

    const [search, setSearch] = useState("");

    const [query, setQuery] = useState("");

    const [page, setPage] = useState(1);

    const [revision, setRevision] = useState(0);

    const [result, setResult] =
        useState<DashboardAssignmentOptionsResponse | null>(
            null,
        );

    const [selected, setSelected] =
        useState<DashboardAssignmentOption | null>(
            null,
        );

    const [loading, setLoading] = useState(true);

    const [error, setError] =
        useState<string | null>(null);

    useEffect(() => {
        const timeout = window.setTimeout(
            () => {
                setQuery(search.trim());
                setPage(1);
            },
            300,
        );

        return () =>
            window.clearTimeout(timeout);

    }, [search]);

    useEffect(() => {
        if (!value) {
            setSelected(null);
        }
    }, [value]);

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
                        ? { search: query }
                        : {}),

                    page,
                    limit: 20,
                },

                controller.signal,
            )
            .then((data) => {
                if (!controller.signal.aborted) {
                    setResult(data);
                }
            })
            .catch((error) => {
                if (!controller.signal.aborted) {
                    setError(
                        getDashboardError(error),
                    );
                }
            })
            .finally(() => {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            });

        return () => controller.abort();

    }, [
        assignmentType,
        query,
        page,
        revision,
        disabled,
    ]);

    const options = result?.items ?? [];

    const visibleOptions =
        selected &&
        selected.value === value &&
        !options.some(
            (option) => option.value === value,
        )
            ? [selected, ...options]
            : options;

    function selectTarget(nextValue: string) {
        const option =
            visibleOptions.find(
                (item) => item.value === nextValue,
            ) ?? null;

        setSelected(option);

        onChange(nextValue);
    }

    if (disabled) {
        return (
            <input
                className={inputClass}
                value={selected?.label ?? value}
                disabled
            />
        );
    }

    return (
        <div className="space-y-2">
            <input
                className={inputClass}
                type="search"
                placeholder="Search audience targets..."
                aria-label="Search audience targets"
                maxLength={100}
                value={search}
                onChange={(event) =>
                    setSearch(event.target.value)
                }
            />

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
                disabled={loading || Boolean(error)}
                onChange={(event) =>
                    selectTarget(event.target.value)
                }
            >
                <option value="">
                    {loading
                        ? "Loading targets..."
                        : "Select audience target"}
                </option>

                {visibleOptions.map((option) => (
                    <option
                        key={option.value}
                        value={option.value}
                    >
                        {option.label}

                        {option.description
                            ? ` — ${option.description}`
                            : ""}
                    </option>
                ))}
            </select>

            {!loading &&
                !error &&
                !options.length && (
                    <p className="text-xs text-gray-500">
                        No matching audience targets.
                    </p>
                )}

            {error && (
                <div className="space-y-2">
                    <p
                        role="alert"
                        className="text-xs text-red-500"
                    >
                        {error}
                    </p>

                    <button
                        type="button"
                        className={buttonClass}
                        onClick={() =>
                            setRevision(
                                (current) => current + 1,
                            )
                        }
                    >
                        Retry
                    </button>
                </div>
            )}

            {!error &&
                (
                    result?.hasPrevious ||
                    result?.hasNext
                ) && (
                    <div className="
                        flex items-center
                        justify-between gap-2
                    ">
                        <span className="
                            text-xs text-gray-500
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