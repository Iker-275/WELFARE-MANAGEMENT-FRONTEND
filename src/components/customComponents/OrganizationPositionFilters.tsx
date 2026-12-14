import { useState } from "react";

import type { FormEvent } from "react";

import type {
    OrganizationPositionFilters as Filters,
} from "../../types/OrganizationPositionType";

import {
    OrganizationField,
    organizationInputClass,
    organizationButtonClass,
    organizationSecondaryButtonClass,
} from "./OrganizationSharedComponents";

interface Props {
    filters: Filters;
    onChange: (filters: Filters) => void;
}

export default function OrganizationPositionFilters({
    filters,
    onChange,
}: Props) {
    const [search, setSearch] = useState(
        filters.search ?? ""
    );

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();

        onChange({
            ...filters,
            search: search.trim() || undefined,
            page: 1,
        });
    };

    return (
        <form
            onSubmit={handleSubmit}
            className="space-y-4"
        >
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                <OrganizationField label="Search">
                    <input
                        value={search}
                        maxLength={150}
                        placeholder="Name or position code"
                        onChange={(event) =>
                            setSearch(event.target.value)
                        }
                        className={organizationInputClass}
                    />
                </OrganizationField>

                <OrganizationField label="Status">
                    <select
                        value={
                            filters.isActive === undefined
                                ? ""
                                : String(filters.isActive)
                        }
                        onChange={(event) =>
                            onChange({
                                ...filters,
                                isActive:
                                    event.target.value === ""
                                        ? undefined
                                        : event.target.value === "true",
                                page: 1,
                            })
                        }
                        className={organizationInputClass}
                    >
                        <option value="">All statuses</option>
                        <option value="true">Active</option>
                        <option value="false">Inactive</option>
                    </select>
                </OrganizationField>

                <OrganizationField label="Sort By">
                    <select
                        value={filters.sortBy ?? "createdAt"}
                        onChange={(event) =>
                            onChange({
                                ...filters,
                                sortBy:
                                    event.target.value as Filters["sortBy"],
                                page: 1,
                            })
                        }
                        className={organizationInputClass}
                    >
                        <option value="createdAt">Created Date</option>
                        <option value="updatedAt">Updated Date</option>
                        <option value="name">Name</option>
                        <option value="code">Code</option>
                        <option value="isActive">Status</option>
                    </select>
                </OrganizationField>

                <OrganizationField label="Sort Order">
                    <select
                        value={filters.sortOrder ?? "desc"}
                        onChange={(event) =>
                            onChange({
                                ...filters,
                                sortOrder:
                                    event.target.value as "asc" | "desc",
                                page: 1,
                            })
                        }
                        className={organizationInputClass}
                    >
                        <option value="desc">Descending</option>
                        <option value="asc">Ascending</option>
                    </select>
                </OrganizationField>
            </div>

            <div className="flex gap-3">
                <button
                    type="submit"
                    className={organizationButtonClass}
                >
                    Search
                </button>

                <button
                    type="button"
                    className={organizationSecondaryButtonClass}
                    onClick={() => {
                        setSearch("");

                        onChange({
                            page: 1,
                            limit: filters.limit ?? 20,
                        });
                    }}
                >
                    Reset
                </button>
            </div>
        </form>
    );
}