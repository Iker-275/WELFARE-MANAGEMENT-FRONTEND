import {
    WELFARE_CLAIM_TYPES,
} from "../../types/WelfareWorkflowType";

import type {
    WelfareClaimType,
    WelfareWorkflowFilters as Filters,
} from "../../types/WelfareWorkflowType";

import {
    welfareInputClass,
    welfareSecondaryButtonClass,
    WelfareField,
} from "./WelfareWorkflowSharedComponents";

import {
    formatWelfareEnum,
} from "../../utils/welfareWorkflowUtils";

interface Props {
    filters: Filters;
    onChange: (filters: Filters) => void;
    onReset: () => void;
}

export default function WelfareWorkflowFilters({
    filters,
    onChange,
    onReset,
}: Props) {
    const updateFilters = (
        changes: Partial<Filters>,
    ) => {
        onChange({
            ...filters,
            ...changes,
            page: 1,
        });
    };

    return (
        <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <WelfareField label="Search">
                    <input
                        type="search"
                        className={welfareInputClass}
                        placeholder="Search name or code..."
                        value={filters.search ?? ""}
                        onChange={(event) =>
                            updateFilters({
                                search: event.target.value,
                            })
                        }
                    />
                </WelfareField>

                <WelfareField label="Claim type">
                    <select
                        className={welfareInputClass}
                        value={filters.claimType ?? ""}
                        onChange={(event) =>
                            updateFilters({
                                claimType:
                                    (event.target.value as WelfareClaimType) ||
                                    undefined,
                            })
                        }
                    >
                        <option value="">
                            All claim types
                        </option>

                        {WELFARE_CLAIM_TYPES.map(
                            (type) => (
                                <option
                                    key={type}
                                    value={type}
                                >
                                    {formatWelfareEnum(type)}
                                </option>
                            ),
                        )}
                    </select>
                </WelfareField>

                <WelfareField label="Status">
                    <select
                        className={welfareInputClass}
                        value={
                            filters.isActive === undefined
                                ? ""
                                : String(filters.isActive)
                        }
                        onChange={(event) =>
                            updateFilters({
                                isActive:
                                    event.target.value === ""
                                        ? undefined
                                        : event.target.value === "true",
                            })
                        }
                    >
                        <option value="">All statuses</option>
                        <option value="true">Active</option>
                        <option value="false">Inactive</option>
                    </select>
                </WelfareField>

                <WelfareField label="Sort by">
                    <select
                        className={welfareInputClass}
                        value={`${filters.sortBy ?? "createdAt"}:${filters.sortOrder ?? "desc"}`}
                        onChange={(event) => {
                            const [sortBy, sortOrder] =
                                event.target.value.split(":");

                            updateFilters({
                                sortBy: sortBy as Filters["sortBy"],
                                sortOrder: sortOrder as Filters["sortOrder"],
                            });
                        }}
                    >
                        <option value="createdAt:desc">
                            Newest first
                        </option>

                        <option value="createdAt:asc">
                            Oldest first
                        </option>

                        <option value="name:asc">
                            Name A–Z
                        </option>

                        <option value="name:desc">
                            Name Z–A
                        </option>

                        <option value="updatedAt:desc">
                            Recently updated
                        </option>
                    </select>
                </WelfareField>
            </div>

            <div className="flex justify-end">
                <button
                    type="button"
                    className={welfareSecondaryButtonClass}
                    onClick={onReset}
                >
                    Reset filters
                </button>
            </div>
        </div>
    );
}