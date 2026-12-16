import {
    WELFARE_DISBURSEMENT_ELIGIBLE_STATUSES,
    type WelfareDisbursementEligibleStatus,
    type PendingDisbursementFilters,
} from "../../types/WelfareClaimDisbursementType";
import MemberLookupDropdown from
    "../customDropdowns/MemberLookupDropdown";
import {
    WELFARE_CLAIM_TYPES,
    type WelfareClaimType,
} from "../../types/WelfareWorkflowType";

import {
    OrganizationField,
    organizationInputClass,
    organizationSecondaryButtonClass,
} from "./OrganizationSharedComponents";

import RegionDropdown from
    "../customDropdowns/RegionDropdown";

import {
    formatClaimEnum,
} from "../../utils/welfareClaimUtils";

interface Props {
    filters: PendingDisbursementFilters;

    onChange: (
        filters: PendingDisbursementFilters,
    ) => void;

    onReset: () => void;
}

export default function WelfareDisbursementFilters({
    filters,
    onChange,
    onReset,
}: Props) {
    function update(
        changes: Partial<PendingDisbursementFilters>,
    ) {
        onChange({
            ...filters,
            ...changes,
            page: 1,
        });
    }

    return (
        <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <OrganizationField label="Search claims">
                    <input
                        type="search"
                        className={organizationInputClass}
                        value={filters.search ?? ""}
                        placeholder="Claim number or title..."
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

                        {WELFARE_CLAIM_TYPES.map(
                            (type) => (
                                <option
                                    key={type}
                                    value={type}
                                >
                                    {formatClaimEnum(type)}
                                </option>
                            ),
                        )}
                    </select>
                </OrganizationField>

                <OrganizationField label="Claim status">
                    <select
                        className={organizationInputClass}
                        value={filters.status ?? ""}
                        onChange={(event) =>
                            update({
                                status:
                                    (event.target.value as WelfareDisbursementEligibleStatus) ||
                                    undefined,
                            })
                        }
                    >
                        <option value="">
                            All eligible statuses
                        </option>

                        {WELFARE_DISBURSEMENT_ELIGIBLE_STATUSES.map(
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

                <RegionDropdown
                    label="Region"
                    value={filters.regionId ?? ""}
                    includeAllOption
                    allOptionLabel="All regions"
                    onChange={(value) =>
                        update({
                            regionId: value || undefined,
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

                <OrganizationField label="Sort by">
                    <select
                        className={organizationInputClass}
                        value={
                            filters.sortBy ??
                            "approvedAt"
                        }
                        onChange={(event) =>
                            update({
                                sortBy:
                                    event.target.value as
                                        | "approvedAt"
                                        | "createdAt",
                            })
                        }
                    >
                        <option value="approvedAt">
                            Approval date
                        </option>

                        <option value="createdAt">
                            Creation date
                        </option>
                    </select>
                </OrganizationField>

                <OrganizationField label="Sort order">
                    <select
                        className={organizationInputClass}
                        value={filters.sortOrder ?? "asc"}
                        onChange={(event) =>
                            update({
                                sortOrder:
                                    event.target.value as
                                        | "asc"
                                        | "desc",
                            })
                        }
                    >
                        <option value="asc">
                            Oldest first
                        </option>

                        <option value="desc">
                            Newest first
                        </option>
                    </select>
                </OrganizationField>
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