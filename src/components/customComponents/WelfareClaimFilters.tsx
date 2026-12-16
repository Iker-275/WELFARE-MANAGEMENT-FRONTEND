import {
    WELFARE_CLAIM_STATUSES,
    type WelfareClaimStatus,
} from "../../types/WelfareClaimType";

import {
    WELFARE_CLAIM_TYPES,
    type WelfareClaimType,
} from "../../types/WelfareWorkflowType";

import type {
    WelfareClaimFilters as Filters,
} from "../../types/WelfareClaimApiType";

import {
    OrganizationField,
    organizationInputClass,
    organizationSecondaryButtonClass,
} from "./OrganizationSharedComponents";

import RegionDropdown from "../customDropdowns/RegionDropdown";

import {
    formatClaimEnum,
} from "../../utils/welfareClaimUtils";

import MemberLookupDropdown from
    "../customDropdowns/MemberLookupDropdown";
interface Props {
    filters: Filters;
    admin?: boolean;
    onChange: (filters: Filters) => void;
    onReset: () => void;
}

export default function WelfareClaimFilters({
    filters,
    admin = false,
    onChange,
    onReset,
}: Props) {
    function update(changes: Partial<Filters>) {
        onChange({
            ...filters,
            ...changes,
            page: 1,
        });
    }

    return (
        <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <OrganizationField label="Search">
                    <input
                        type="search"
                        className={organizationInputClass}
                        placeholder="Claim number or title..."
                        value={filters.search ?? ""}
                        onChange={(event) =>
                            update({
                                search: event.target.value,
                            })
                        }
                    />
                </OrganizationField>

                <OrganizationField label="Claim type">
                    <select
                        className={organizationInputClass}
                        value={filters.claimType ?? ""}
                        onChange={(event) =>
                            update({
                                claimType:
                                    (event.target.value as WelfareClaimType) ||
                                    undefined,
                            })
                        }
                    >
                        <option value="">
                            All claim types
                        </option>

                        {WELFARE_CLAIM_TYPES.map((type) => (
                            <option key={type} value={type}>
                                {formatClaimEnum(type)}
                            </option>
                        ))}
                    </select>
                </OrganizationField>

                <OrganizationField label="Status">
                    <select
                        className={organizationInputClass}
                        value={filters.status ?? ""}
                        onChange={(event) =>
                            update({
                                status:
                                    (event.target.value as WelfareClaimStatus) ||
                                    undefined,
                            })
                        }
                    >
                        <option value="">
                            All statuses
                        </option>

                        {WELFARE_CLAIM_STATUSES.map(
                            (status) => (
                                <option
                                    key={status}
                                    value={status}
                                >
                                    {formatClaimEnum(status)}
                                </option>
                            ),
                        )}
                    </select>
                </OrganizationField>

                <OrganizationField label="Sort order">
                    <select
                        className={organizationInputClass}
                        value={filters.sortOrder ?? "desc"}
                        onChange={(event) =>
                            update({
                                sortBy: "createdAt",
                                sortOrder:
                                    event.target.value as
                                        | "asc"
                                        | "desc",
                            })
                        }
                    >
                        <option value="desc">
                            Newest first
                        </option>

                        <option value="asc">
                            Oldest first
                        </option>
                    </select>
                </OrganizationField>

                {admin && (
                    <>
                        <RegionDropdown
                            label="Region"
                            value={filters.regionId ?? ""}
                            includeAllOption
                            allOptionLabel="All regions"
                            onChange={(value) =>
                                update({
                                    regionId:
                                        value || undefined,
                                })
                            }
                        />

                        {/* <OrganizationField label="Member ID">
                            <input
                                className={organizationInputClass}
                                value={filters.memberId ?? ""}
                                placeholder="Member UUID"
                                onChange={(event) =>
                                    update({
                                        memberId:
                                            event.target.value ||
                                            undefined,
                                    })
                                }
                            />
                        </OrganizationField> */}
                        <MemberLookupDropdown
    value={filters.memberId ?? ""}
    onChange={(value) =>
        update({
            memberId: value || undefined,
        })
    }
    label="Member"
    placeholder="Search and select member"
    includeAllOption
    allOptionLabel="All members"
    includeContact
    includeEmployment
/>
                    </>
                )}
            </div>

            <div className="flex justify-end">
                <button
                    type="button"
                    className={organizationSecondaryButtonClass}
                    onClick={onReset}
                >
                    Reset filters
                </button>
            </div>
        </div>
    );
}