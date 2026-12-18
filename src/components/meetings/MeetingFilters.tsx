import {
    MEETING_STATUS_OPTIONS,
    MEETING_TYPE_OPTIONS,
} from "../../constants/meetingConstants";

import type {
    MeetingFilters as Filters,
    MeetingStatus,
    MeetingType,
} from "../../types/MeetingType";

interface Props {
    filters: Filters;
    onChange: (filters: Filters) => void;
    loading?: boolean;
}

const inputClass =
    "h-11 w-full rounded-lg border border-gray-300 " +
    "bg-transparent px-3 text-sm text-gray-800 " +
    "outline-none focus:border-brand-500 " +
    "dark:border-gray-700 dark:text-white/90";

const labelClass =
    "mb-2 block text-sm font-medium " +
    "text-gray-700 dark:text-gray-300";

export default function MeetingFilters({
    filters,
    onChange,
    loading = false,
}: Props) {
    function update(
        changes: Partial<Filters>,
    ) {
        onChange({
            ...filters,
            ...changes,
            page: 1,
        });
    }

    return (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            <div>
                <label
                    htmlFor="meeting-search"
                    className={labelClass}
                >
                    Search
                </label>

                <input
                    id="meeting-search"
                    type="search"
                    className={inputClass}
                    placeholder="Meeting title or number"
                    value={filters.search ?? ""}
                    onChange={(event) =>
                        update({
                            search:
                                event.target.value,
                        })
                    }
                />
            </div>

            <div>
                <label
                    htmlFor="meeting-status"
                    className={labelClass}
                >
                    Status
                </label>

                <select
                    id="meeting-status"
                    className={inputClass}
                    value={filters.status ?? ""}
                    onChange={(event) =>
                        update({
                            status:
                                (event.target.value as MeetingStatus) ||
                                undefined,
                        })
                    }
                >
                    <option value="">
                        All Statuses
                    </option>

                    {MEETING_STATUS_OPTIONS.map(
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
            </div>

            <div>
                <label
                    htmlFor="meeting-type"
                    className={labelClass}
                >
                    Meeting Type
                </label>

                <select
                    id="meeting-type"
                    className={inputClass}
                    value={filters.type ?? ""}
                    onChange={(event) =>
                        update({
                            type:
                                (event.target.value as MeetingType) ||
                                undefined,
                        })
                    }
                >
                    <option value="">
                        All Meeting Types
                    </option>

                    {MEETING_TYPE_OPTIONS.map(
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
            </div>

            <div>
                <label
                    htmlFor="meeting-from"
                    className={labelClass}
                >
                    From Date
                </label>

                <input
                    id="meeting-from"
                    type="date"
                    className={inputClass}
                    value={filters.from ?? ""}
                    onChange={(event) =>
                        update({
                            from:
                                event.target.value ||
                                undefined,
                        })
                    }
                />
            </div>

            <div>
                <label
                    htmlFor="meeting-to"
                    className={labelClass}
                >
                    To Date
                </label>

                <input
                    id="meeting-to"
                    type="date"
                    className={inputClass}
                    min={filters.from}
                    value={filters.to ?? ""}
                    onChange={(event) =>
                        update({
                            to:
                                event.target.value ||
                                undefined,
                        })
                    }
                />
            </div>

            <div className="flex items-end">
                <button
                    type="button"
                    disabled={loading}
                    className="
                        h-11 rounded-lg
                        border border-gray-300
                        px-5 text-sm font-medium
                        text-gray-700
                        hover:bg-gray-50
                        disabled:opacity-50
                        dark:border-gray-700
                        dark:text-gray-300
                        dark:hover:bg-gray-800
                    "
                    onClick={() =>
                        onChange({
                            page: 1,
                            limit:
                                filters.limit ?? 20,
                        })
                    }
                >
                    Reset Filters
                </button>
            </div>
        </div>
    );
}