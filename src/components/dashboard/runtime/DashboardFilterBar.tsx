import type {
    DashboardFilterDefinition,
    DashboardFilters,
} from "../../../types/DashboardRuntimeType";

interface Props {
    definitions: DashboardFilterDefinition[];
    values: DashboardFilters;
    onChange: (filters: DashboardFilters) => void;
    onApply: () => void;
    onReset: () => void;
    loading?: boolean;
    error?: string | null;
}

const inputClass =
    "h-10 w-full rounded-lg border border-gray-300 " +
    "bg-white px-3 text-sm text-gray-700 outline-none " +
    "focus:border-brand-500 dark:border-gray-700 " +
    "dark:bg-gray-900 dark:text-gray-200 " +
    "disabled:opacity-50";

export default function DashboardFilterBar({
    definitions,
    values,
    onChange,
    onApply,
    onReset,
    loading = false,
    error,
}: Props) {
    const visibleDefinitions =
        definitions.filter(
            (definition) =>
                definition.type !== "UNAVAILABLE",
        );

    if (!visibleDefinitions.length) {
        return null;
    }

    function update(
        definition: DashboardFilterDefinition,
        value: string,
    ) {
        const next = { ...values };

        if (value === "") {
            delete next[definition.key];
        } else {
            next[definition.key] =
                definition.type === "NUMBER"
                    ? Number(value)
                    : value;
        }

        onChange(next);
    }

    return (
        <form
            onSubmit={(event) => {
                event.preventDefault();
                onApply();
            }}
            className="
                rounded-2xl border border-gray-200
                bg-white p-4 dark:border-gray-800
                dark:bg-white/[0.03] sm:p-5
            "
        >
            <div className="mb-4">
                <h2 className="
                    text-sm font-semibold text-gray-800
                    dark:text-white/90
                ">
                    Dashboard filters
                </h2>

                <p className="
                    mt-1 text-xs text-gray-500
                    dark:text-gray-400
                ">
                    Filter the data available to your account.
                </p>
            </div>

            <div className="
                grid grid-cols-1 gap-4
                sm:grid-cols-2 lg:grid-cols-4
                xl:grid-cols-5
            ">
                {visibleDefinitions.map((definition) => {
                    const value =
                        values[definition.key] ?? "";

                    const hasSelectedOption =
                        definition.options?.some(
                            (option) =>
                                option.value === String(value),
                        );

                    return (
                        <div key={definition.key}>
                            <label
                                htmlFor={`dashboard-filter-${definition.key}`}
                                className="
                                    mb-1.5 block text-xs
                                    font-medium text-gray-600
                                    dark:text-gray-300
                                "
                            >
                                {definition.label}
                            </label>

                            {definition.type === "SELECT" ? (
                                <>
                                    <select
                                        id={`dashboard-filter-${definition.key}`}
                                        className={inputClass}
                                        value={value}
                                        disabled={loading}
                                        onChange={(event) =>
                                            update(
                                                definition,
                                                event.target.value,
                                            )
                                        }
                                    >
                                        <option value="">
                                            All
                                        </option>

                                        {value !== "" &&
                                            !hasSelectedOption && (
                                                <option
                                                    value={value}
                                                    disabled
                                                >
                                                    Saved selection
                                                </option>
                                            )}

                                        {definition.options.map(
                                            (option) => (
                                                <option
                                                    key={option.value}
                                                    value={option.value}
                                                >
                                                    {option.label}
                                                </option>
                                            ),
                                        )}
                                    </select>

                                    {definition.hasMore && (
                                        <p className="
                                            mt-1 text-xs
                                            text-gray-500
                                        ">
                                            Showing the first 100 options.
                                        </p>
                                    )}
                                </>
                            ) : (
                                <input
                                    id={`dashboard-filter-${definition.key}`}
                                    className={inputClass}
                                    type={
                                        definition.type === "DATE"
                                            ? "date"
                                            : definition.type === "NUMBER"
                                                ? "number"
                                                : "text"
                                    }
                                    min={
                                        definition.type === "NUMBER"
                                            ? 1
                                            : undefined
                                    }
                                    max={
                                        definition.type === "NUMBER"
                                            ? 100
                                            : undefined
                                    }
                                    step={
                                        definition.type === "NUMBER"
                                            ? 1
                                            : undefined
                                    }
                                    placeholder={
                                        definition.type === "TIMEZONE"
                                            ? "Africa/Nairobi"
                                            : undefined
                                    }
                                    value={value}
                                    disabled={loading}
                                    onChange={(event) =>
                                        update(
                                            definition,
                                            event.target.value,
                                        )
                                    }
                                />
                            )}
                        </div>
                    );
                })}
            </div>

            {error && (
                <p
                    role="alert"
                    className="mt-3 text-sm text-red-500"
                >
                    {error}
                </p>
            )}

            <div className="
                mt-4 flex flex-wrap
                justify-end gap-2
            ">
                <button
                    type="button"
                    onClick={onReset}
                    disabled={loading}
                    className="
                        rounded-lg border border-gray-300
                        px-4 py-2 text-sm font-medium
                        text-gray-600 dark:border-gray-700
                        dark:text-gray-300
                        disabled:opacity-50
                    "
                >
                    Reset filters
                </button>

                <button
                    type="submit"
                    disabled={loading}
                    className="
                        rounded-lg bg-brand-500
                        px-4 py-2 text-sm font-medium
                        text-white hover:bg-brand-600
                        disabled:opacity-50
                    "
                >
                    Apply filters
                </button>
            </div>
        </form>
    );
}