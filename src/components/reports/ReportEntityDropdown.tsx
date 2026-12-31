import {
    useEffect,
    useState,
} from "react";

import {
    reportFilterOptionsService,
} from "../../api/ReportFilterOptionsApi";

import type {
    ReportFilterOption,
} from "../../api/ReportFilterOptionsApi";

import {
    getReportError,
} from "../../api/ReportApi";

import {
    reportStyles as styles,
} from "./reportStyles";

interface Props {
    code: string;

    field: string;

    label: string;

    value: string;

    onChange: (value: string) => void;

    planId?: string;

    disabled?: boolean;
}

export default function ReportEntityDropdown({
    code,

    field,

    label,

    value,

    onChange,

    planId,

    disabled = false,
}: Props) {
    const [options, setOptions] =
        useState<ReportFilterOption[]>([]);

    const [search, setSearch] =
        useState("");

    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState("");

    const [hasMore, setHasMore] =
        useState(false);

    const [retry, setRetry] =
        useState(0);

    // ==================================================
    // LOAD AUTHORIZED OPTIONS
    // ==================================================

    useEffect(() => {
        const controller =
            new AbortController();

        let active = true;

        setLoading(true);

        setError("");

        setOptions([]);

        setHasMore(false);

        const timer = window.setTimeout(
            async () => {
                try {
                    const result =
                        await reportFilterOptionsService.list(
                            code,

                            field,

                            {
                                planId:
                                    field === "periodId"
                                        ? planId
                                        : undefined,

                                search:
                                    search.trim() ||
                                    undefined,
                            },

                            controller.signal,
                        );

                    if (!active) {
                        return;
                    }

                    setOptions(result.items);

                    setHasMore(result.hasMore);
                } catch (err) {
                    if (
                        !active ||
                        controller.signal.aborted
                    ) {
                        return;
                    }

                    const message =
                        await getReportError(err);

                    if (active) {
                        setError(message);
                    }
                } finally {
                    if (active) {
                        setLoading(false);
                    }
                }
            },

            250,
        );

        return () => {
            active = false;

            window.clearTimeout(timer);

            controller.abort();
        };
    }, [
        code,
        field,
        planId,
        search,
        retry,
    ]);

    const selectedOption =
        options.find(
            (option) =>
                option.value === value,
        );

    // ==================================================
    // RENDER
    // ==================================================

    return (
        <div className="space-y-2">
            <label
                htmlFor={`report-entity-${field}`}

                className={styles.label}
            >
                {label}
            </label>

            <input
                type="search"

                aria-label={`Search ${label}`}

                placeholder={`Search ${label.toLowerCase()}...`}

                className={styles.input}

                value={search}

                maxLength={150}

                disabled={disabled}

                onChange={(event) =>
                    setSearch(
                        event.target.value,
                    )
                }
            />

            <select
                id={`report-entity-${field}`}

                className={styles.input}

                value={value}

                disabled={
                    disabled ||
                    loading ||
                    Boolean(error)
                }

                onChange={(event) =>
                    onChange(
                        event.target.value,
                    )
                }
            >
                <option value="">
                    {loading
                        ? "Loading options..."
                        : `All ${label.toLowerCase()}`}
                </option>

                {value && !selectedOption && (
                    <option value={value}>
                        Selected filter
                    </option>
                )}

                {options.map((option) => (
                    <option
                        key={option.value}

                        value={option.value}
                    >
                        {option.label}
                    </option>
                ))}
            </select>

            {!loading &&
                !error &&
                options.length === 0 && (
                    <p className="text-xs text-gray-500">
                        No matching options found.
                    </p>
                )}

            {hasMore && (
                <p className="text-xs text-gray-500">
                    More options are available.
                    Search to narrow the results.
                </p>
            )}

            {error && (
                <div className="space-y-1">
                    <p className="text-xs text-red-600">
                        {error}
                    </p>

                    <button
                        type="button"

                        disabled={disabled}

                        className="text-xs font-medium text-brand-500"

                        onClick={() =>
                            setRetry(
                                (previous) =>
                                    previous + 1,
                            )
                        }
                    >
                        Retry
                    </button>
                </div>
            )}
        </div>
    );
}