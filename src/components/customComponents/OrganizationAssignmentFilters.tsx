

import { useState } from "react";

import type { FormEvent } from "react";

import OrganizationPositionDropdown
    from "../customDropdowns/OrganizationPositionDropdown";

import OrganizationUserDropdown
    from "../customDropdowns/OrganizationUserDropdown";

import OrganizationUnitDropdown
    from "../customDropdowns/OrganizationUnitDropdown";

import {
    ORGANIZATION_SCOPE_TYPES,
} from "../../types/OrganizationAssignmentType";

import type {
    OrganizationAssignmentFilters as Filters,
    OrganizationScopeType,
} from "../../types/OrganizationAssignmentType";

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

const SCOPE_FIELDS = {
    REGION: "regionId",

    BRANCH: "branchId",

    CHAPTER: "chapterId",

    GROUP: "groupId",
} as const;

export default function OrganizationAssignmentFilters({
    filters,
    onChange,
}: Props) {
    const [search, setSearch] = useState(
        filters.search ?? "",
    );

    const update = (
        changes: Partial<Filters>,
    ) => {
        onChange({
            ...filters,
            ...changes,
            page: 1,
        });
    };

    const handleSubmit = (
        event: FormEvent,
    ) => {
        event.preventDefault();

        update({
            search:
                search.trim() || undefined,
        });
    };

    const scopeType =
        filters.scopeType;

    const scopedType =
        scopeType &&
        scopeType !== "GLOBAL"
            ? scopeType
            : undefined;

    const scopeField =
        scopedType
            ? SCOPE_FIELDS[scopedType]
            : undefined;

    return (
        <form
            onSubmit={handleSubmit}
            className="space-y-5"
        >
            <div className="
                grid gap-4
                md:grid-cols-2
                xl:grid-cols-3
            ">
                <OrganizationField label="Search">
                    <input
                        value={search}
                        maxLength={150}
                        placeholder="Search assignments..."
                        onChange={(event) =>
                            setSearch(
                                event.target.value,
                            )
                        }
                        className={organizationInputClass}
                    />
                </OrganizationField>

                <OrganizationPositionDropdown
                    value={filters.positionId ?? ""}
                    onChange={(positionId) =>
                        update({
                            positionId:
                                positionId || undefined,
                        })
                    }
                    activeOnly={false}
                    includeAllOption
                />

                <OrganizationUserDropdown
                    value={filters.userId ?? ""}
                    onChange={(userId) =>
                        update({
                            userId:
                                userId || undefined,
                        })
                    }
                    activeOnly={false}
                />

                <OrganizationField label="Scope">
                    <select
                        value={filters.scopeType ?? ""}
                        onChange={(event) =>
                            update({
                                scopeType:
                                    (
                                        event.target.value ||
                                        undefined
                                    ) as
                                        OrganizationScopeType |
                                        undefined,

                                regionId: undefined,

                                branchId: undefined,

                                chapterId: undefined,

                                groupId: undefined,
                            })
                        }
                        className={organizationInputClass}
                    >
                        <option value="">
                            All scopes
                        </option>

                        {ORGANIZATION_SCOPE_TYPES.map(
                            (scope) => (
                                <option
                                    key={scope}
                                    value={scope}
                                >
                                    {scope}
                                </option>
                            ),
                        )}
                    </select>
                </OrganizationField>

                {scopedType && scopeField && (
                    <OrganizationUnitDropdown
                        key={scopedType}
                        type={scopedType}
                        value={
                            filters[scopeField] ?? ""
                        }
                        onChange={(value) =>
                            update({
                                [scopeField]:
                                    value || undefined,
                            })
                        }
                        activeOnly={false}
                        placeholder={
                            `All ${scopedType.toLowerCase()} records`
                        }
                    />
                )}

                <OrganizationField label="Status">
                    <select
                        value={
                            filters.isActive === undefined
                                ? ""
                                : String(filters.isActive)
                        }
                        onChange={(event) =>
                            update({
                                isActive:
                                    event.target.value === ""
                                        ? undefined
                                        : event.target.value === "true",
                            })
                        }
                        className={organizationInputClass}
                    >
                        <option value="">
                            All statuses
                        </option>

                        <option value="true">
                            Active
                        </option>

                        <option value="false">
                            Inactive
                        </option>
                    </select>
                </OrganizationField>

                <OrganizationField label="Sort By">
                    <select
                        value={
                            filters.sortBy ?? "createdAt"
                        }
                        onChange={(event) =>
                            update({
                                sortBy:
                                    event.target.value as Filters["sortBy"],
                            })
                        }
                        className={organizationInputClass}
                    >
                        <option value="createdAt">
                            Created Date
                        </option>

                        <option value="updatedAt">
                            Updated Date
                        </option>

                        <option value="startsAt">
                            Start Date
                        </option>

                        <option value="endsAt">
                            End Date
                        </option>

                        <option value="scopeType">
                            Scope
                        </option>
                    </select>
                </OrganizationField>

                <OrganizationField label="Sort Order">
                    <select
                        value={
                            filters.sortOrder ?? "desc"
                        }
                        onChange={(event) =>
                            update({
                                sortOrder:
                                    event.target.value   as "asc" | "desc",
                            })
                        }
                        className={organizationInputClass}
                    >
                        <option value="desc">
                            Descending
                        </option>

                        <option value="asc">
                            Ascending
                        </option>
                    </select>
                </OrganizationField>
            </div>

            <label className="
                flex items-center gap-2
                text-sm dark:text-gray-300
            ">
                <input
                    type="checkbox"
                    checked={
                        filters.effectiveOnly ?? false
                    }
                    onChange={(event) =>
                        update({
                            effectiveOnly:
                                event.target.checked,
                        })
                    }
                />

                Currently effective assignments only
            </label>

            <div className="flex gap-3">
                <button
                    type="submit"
                    className={organizationButtonClass}
                >
                    Search
                </button>

                <button
                    type="button"
                    className={
                        organizationSecondaryButtonClass
                    }
                    onClick={() => {
                        setSearch("");

                        onChange({
                            page: 1,

                            limit:
                                filters.limit ?? 20,
                        });
                    }}
                >
                    Reset
                </button>
            </div>
        </form>
    );
}