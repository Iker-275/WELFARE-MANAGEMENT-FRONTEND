import {
    useState,
    useEffect,
} from "react";

import type {
    ElectionFilters as Filters,
    ElectionStatus,
    ElectionType,
    ElectionScopeType,
} from "../../types/ElectionType";

import {
    ELECTION_STATUS_LABELS,
    ELECTION_TYPE_LABELS,
    ELECTION_SCOPE_LABELS,
} from "../../constants/electionConstants";

interface Props {
    filters: Filters;

    onChange: (
        filters: Partial<Filters>,
    ) => void;

    onReset: () => void;
}

const fieldClass =
    "h-11 w-full rounded-lg border border-gray-300 " +
    "bg-transparent px-3 text-sm text-gray-800 " +
    "dark:border-gray-700 dark:bg-gray-900 " +
    "dark:text-gray-200";

export default function ElectionFilters({
    filters,
    onChange,
    onReset,
}: Props) {
    const [search, setSearch] =
        useState(filters.search ?? "");

    useEffect(() => {
        setSearch(filters.search ?? "");
    }, [filters.search]);

    return (
        <form
            className="space-y-4"
            onSubmit={(event) => {
                event.preventDefault();

                onChange({
                    search:
                        search.trim() || undefined,
                });
            }}
        >
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
                <div>
                    <label className="mb-1.5 block text-sm font-medium dark:text-gray-300">
                        Search
                    </label>

                    <input
                        className={fieldClass}
                        value={search}
                        onChange={(event) =>
                            setSearch(
                                event.target.value,
                            )
                        }
                        placeholder="Title or election number"
                    />
                </div>

                <div>
                    <label className="mb-1.5 block text-sm font-medium dark:text-gray-300">
                        Status
                    </label>

                    <select
                        className={fieldClass}
                        value={filters.status ?? ""}
                        onChange={(event) =>
                            onChange({
                                status:
                                    (
                                        event.target.value ||
                                        undefined
                                    ) as ElectionStatus | undefined,
                            })
                        }
                    >
                        <option value="">
                            All statuses
                        </option>

                        {Object.entries(
                            ELECTION_STATUS_LABELS,
                        ).map(([value, label]) => (
                            <option
                                key={value}
                                value={value}
                            >
                                {label}
                            </option>
                        ))}
                    </select>
                </div>

                <div>
                    <label className="mb-1.5 block text-sm font-medium dark:text-gray-300">
                        Election Type
                    </label>

                    <select
                        className={fieldClass}
                        value={filters.type ?? ""}
                        onChange={(event) =>
                            onChange({
                                type:
                                    (
                                        event.target.value ||
                                        undefined
                                    ) as ElectionType | undefined,
                            })
                        }
                    >
                        <option value="">
                            All types
                        </option>

                        {Object.entries(
                            ELECTION_TYPE_LABELS,
                        ).map(([value, label]) => (
                            <option
                                key={value}
                                value={value}
                            >
                                {label}
                            </option>
                        ))}
                    </select>
                </div>

                <div>
                    <label className="mb-1.5 block text-sm font-medium dark:text-gray-300">
                        Scope
                    </label>

                    <select
                        className={fieldClass}
                        value={filters.scopeType ?? ""}
                        onChange={(event) =>
                            onChange({
                                scopeType:
                                    (
                                        event.target.value ||
                                        undefined
                                    ) as ElectionScopeType | undefined,
                            })
                        }
                    >
                        <option value="">
                            All scopes
                        </option>

                        {Object.entries(
                            ELECTION_SCOPE_LABELS,
                        ).map(([value, label]) => (
                            <option
                                key={value}
                                value={value}
                            >
                                {label}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            <div className="flex flex-wrap gap-2">
                <button
                    type="submit"
                    className="rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-600"
                >
                    Search
                </button>

                <button
                    type="button"
                    onClick={() => {
                        setSearch("");
                        onReset();
                    }}
                    className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm dark:border-gray-700 dark:text-gray-300"
                >
                    Reset Filters
                </button>
            </div>
        </form>
    );
}