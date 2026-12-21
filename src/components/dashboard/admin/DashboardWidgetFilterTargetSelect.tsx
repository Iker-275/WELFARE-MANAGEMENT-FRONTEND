import {
    useEffect,
    useState,
} from "react";

import dashboardWidgetFilterOptionsService
    from "../../../api/DashboardWidgetFilterOptionsApi";

import type {
    DashboardWidgetFilterOption,
    DashboardWidgetFilterOptionsPage,
} from "../../../api/DashboardWidgetFilterOptionsApi";

import type {
    DashboardDataScope,
    DashboardFilterKey,
} from "../../../types/DashboardRuntimeType";

import {
    DASHBOARD_INPUT_CLASS as inputClass,
    DASHBOARD_BUTTON_CLASS as buttonClass,
} from "../../../utils/dashboardAdminUtils";

import {
    getDashboardError,
} from "../../../utils/dashboardRuntimeUtils";

interface Props {
    providerCode: string;

    dataScope: DashboardDataScope;

    filter: DashboardFilterKey;

    value?: string;

    disabled?: boolean;

    onChange: (
        value: string | undefined,
    ) => void;
}

const PAGE_SIZE = 20;

export default function DashboardWidgetFilterTargetSelect(
    props: Props,
) {
    return (
        <FilterSelector
            key={[
                props.providerCode,
                props.dataScope,
                props.filter,
            ].join(":")}
            {...props}
        />
    );
}

function FilterSelector({
    providerCode,
    dataScope,
    filter,
    value,
    disabled = false,
    onChange,
}: Props) {
    const [search, setSearch] =
        useState("");

    const [page, setPage] =
        useState(1);

    const [result, setResult] =
        useState<DashboardWidgetFilterOptionsPage | null>(
            null,
        );

    const [selectedOption, setSelectedOption] =
        useState<DashboardWidgetFilterOption | null>(
            null,
        );

    const [loading, setLoading] =
        useState(false);

    const [error, setError] =
        useState<string | null>(null);

    const [retry, setRetry] =
        useState(0);

    // ==================================================
    // LOAD SEARCH RESULTS
    // ==================================================

    useEffect(() => {
        if (disabled) {
            return;
        }

        const controller =
            new AbortController();

        setLoading(true);
        setError(null);
        setResult(null);

        const timeout = window.setTimeout(
            async () => {
                try {
                    const response =
                        await dashboardWidgetFilterOptionsService.list(
                            {
                                providerCode,

                                dataScope,

                                filter,

                                search:
                                    search.trim(),

                                page,

                                limit:
                                    PAGE_SIZE,
                            },

                            controller.signal,
                        );

                    if (
                        controller.signal.aborted
                    ) {
                        return;
                    }

                    setResult(response);

                } catch (error) {
                    if (
                        !controller.signal.aborted
                    ) {
                        setError(
                            getDashboardError(error),
                        );
                    }

                } finally {
                    if (
                        !controller.signal.aborted
                    ) {
                        setLoading(false);
                    }
                }
            },

            300,
        );

        return () => {
            window.clearTimeout(timeout);

            controller.abort();
        };

    }, [
        providerCode,
        dataScope,
        filter,
        search,
        page,
        retry,
        disabled,
    ]);

    // ==================================================
    // RESOLVE AN EXISTING SAVED VALUE
    // ==================================================

    useEffect(() => {
        if (!value) {
            setSelectedOption(null);
            return;
        }

        if (disabled) {
            return;
        }

        const controller =
            new AbortController();

        setSelectedOption(null);

        async function resolveSelected() {
            try {
                const response =
                    await dashboardWidgetFilterOptionsService.list(
                        {
                            providerCode,

                            dataScope,

                            filter,

                            search: value,

                            page: 1,

                            limit: 20,
                        },

                        controller.signal,
                    );

                if (
                    controller.signal.aborted
                ) {
                    return;
                }

                const selected =
                    response.items.find(
                        (item) =>
                            item.value === value,
                    );

                setSelectedOption(
                    selected ?? null,
                );

            } catch {
                // Retain the existing configured value.
                // Never clear saved configuration because
                // its label could not be resolved.
            }
        }

        void resolveSelected();

        return () => {
            controller.abort();
        };

    }, [
        value,
        providerCode,
        dataScope,
        filter,
        disabled,
    ]);

    // ==================================================
    // MERGE CURRENT SELECTION WITH SEARCH RESULTS
    // ==================================================

    const options =
        [...(result?.items ?? [])];

    if (
        value &&
        !options.some(
            (option) =>
                option.value === value,
        )
    ) {
        options.unshift(
            selectedOption?.value === value

                ? selectedOption

                : {
                    value,

                    label:
                        `Saved selection (${value})`,
                },
        );
    }

    const unavailable =
        result?.available === false;

    // ==================================================
    // RENDER
    // ==================================================

    return (
        <div className="space-y-2">
            <input
                type="search"
                className={inputClass}
                value={search}
                maxLength={100}
                disabled={
                    disabled ||
                    unavailable
                }
                placeholder="Search available options..."
                onChange={(event) => {
                    setSearch(
                        event.target.value,
                    );

                    setPage(1);
                    setResult(null);
                }}
            />

            <select
                className={inputClass}
                value={value ?? ""}
                disabled={
                    disabled ||
                    loading ||
                    unavailable ||
                    Boolean(error)
                }
                onChange={(event) => {
                    const nextValue =
                        event.target.value;

                    const option =
                        options.find(
                            (item) =>
                                item.value === nextValue,
                        );

                    setSelectedOption(
                        option ?? null,
                    );

                    onChange(
                        nextValue || undefined,
                    );
                }}
            >
                <option value="">
                    {loading
                        ? "Loading options..."
                        : "Select an option"}
                </option>

                {options.map((option) => (
                    <option
                        key={option.value}
                        value={option.value}
                    >
                        {option.label}
                    </option>
                ))}
            </select>

            {loading && (
                <p className="
                    text-xs text-gray-500
                ">
                    Loading authorized options...
                </p>
            )}

            {unavailable && (
                <p className="
                    text-xs text-amber-600
                ">
                    Options are unavailable for
                    this provider and data scope.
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
                        disabled={disabled}
                        onClick={() =>
                            setRetry(
                                (current) =>
                                    current + 1,
                            )
                        }
                    >
                        Retry
                    </button>
                </div>
            )}

            {!loading &&
                !error &&
                !unavailable &&
                result &&
                result.items.length === 0 && (
                    <p className="
                        text-xs text-gray-500
                    ">
                        No matching options found.
                    </p>
                )}

            {result &&
                !loading &&
                !error &&
                (
                    result.hasPrevious ||
                    result.hasNext
                ) && (
                    <div className="
                        flex items-center
                        justify-between gap-2
                    ">
                        <button
                            type="button"
                            className={buttonClass}
                            disabled={
                                disabled ||
                                !result.hasPrevious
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

                        <span className="
                            text-xs text-gray-500
                        ">
                            Page {page}
                        </span>

                        <button
                            type="button"
                            className={buttonClass}
                            disabled={
                                disabled ||
                                !result.hasNext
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
                )}

            {value && !disabled && (
                <button
                    type="button"
                    className="
                        text-xs font-medium
                        text-red-500
                    "
                    onClick={() => {
                        setSelectedOption(null);

                        onChange(undefined);
                    }}
                >
                    Clear selection
                </button>
            )}
        </div>
    );
}