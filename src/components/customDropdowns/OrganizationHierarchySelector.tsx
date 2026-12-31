import OrganizationUnitDropdown
    from "./OrganizationUnitDropdown";

import {
    updateOrganizationSelection,
} from "../../utils/organizationSelectionUtils";

import type {
    OrganizationSelection,
} from "../../types/OrganizationSelectionType";

interface Props {
    value: OrganizationSelection;

    onChange: (
        value: OrganizationSelection,
    ) => void;

    disabled?: boolean;

    regionRequired?: boolean;

    showCounty?: boolean;

    activeOnly?: boolean;

    error?: string | null;
}

export default function OrganizationHierarchySelector({
    value,
    onChange,
    disabled = false,
    regionRequired = false,
    showCounty = true,
    activeOnly = true,
    error,
}: Props) {
    function update(
        field: keyof OrganizationSelection,

        nextValue: string,
    ) {
        onChange(
            updateOrganizationSelection(
                value,
                field,
                nextValue,
            ),
        );
    }

    return (
        <div className="space-y-4">
            <div className="
                grid grid-cols-1 gap-4
                md:grid-cols-2
            ">
                <OrganizationUnitDropdown
                    type="REGION"
                    label="Region"
                    value={value.regionId}
                    onChange={(nextValue) =>
                        update(
                            "regionId",
                            nextValue,
                        )
                    }
                    required={regionRequired}
                    disabled={disabled}
                    activeOnly={activeOnly}
                />

                {value.regionId ? (
                    <OrganizationUnitDropdown
                        key={
                            `branch-${value.regionId}`
                        }
                        type="BRANCH"
                        label="Branch"
                        value={value.branchId}
                        onChange={(nextValue) =>
                            update(
                                "branchId",
                                nextValue,
                            )
                        }
                        filters={{
                            regionId:
                                value.regionId,
                        }}
                        disabled={disabled}
                        activeOnly={activeOnly}
                    />
                ) : (
                    <UnavailableField
                        label="Branch"
                        placeholder="Select a region first"
                    />
                )}

                {value.branchId ? (
                    <OrganizationUnitDropdown
                        key={
                            `chapter-${value.branchId}`
                        }
                        type="CHAPTER"
                        label="Chapter"
                        value={value.chapterId}
                        onChange={(nextValue) =>
                            update(
                                "chapterId",
                                nextValue,
                            )
                        }
                        filters={{
                            branchId:
                                value.branchId,
                        }}
                        disabled={disabled}
                        activeOnly={activeOnly}
                    />
                ) : (
                    <UnavailableField
                        label="Chapter"
                        placeholder="Select a branch first"
                    />
                )}

                {value.chapterId ? (
                    <OrganizationUnitDropdown
                        key={
                            `group-${value.chapterId}`
                        }
                        type="GROUP"
                        label="Group"
                        value={value.groupId}
                        onChange={(nextValue) =>
                            update(
                                "groupId",
                                nextValue,
                            )
                        }
                        filters={{
                            chapterId:
                                value.chapterId,
                        }}
                        disabled={disabled}
                        activeOnly={activeOnly}
                    />
                ) : (
                    <UnavailableField
                        label="Group"
                        placeholder="Select a chapter first"
                    />
                )}

                {showCounty && (
                    <OrganizationUnitDropdown
                        type="COUNTY"
                        label="County"
                        value={value.countyId}
                        onChange={(nextValue) =>
                            update(
                                "countyId",
                                nextValue,
                            )
                        }
                        disabled={disabled}
                        activeOnly={activeOnly}
                    />
                )}
            </div>

            {error && (
                <p
                    role="alert"
                    className="text-sm text-red-500"
                >
                    {error}
                </p>
            )}

            <p className="
                text-xs text-gray-500
                dark:text-gray-400
            ">
                Select the applicable organization
                units. Branches, chapters and groups
                depend on their parent selections.
            </p>
        </div>
    );
}

function UnavailableField({
    label,
    placeholder,
}: {
    label: string;

    placeholder: string;
}) {
    return (
        <label className="
            block text-sm font-medium
            text-gray-700 dark:text-gray-300
        ">
            {label}

            <select
                disabled
                className="
                    mt-2 h-11 w-full
                    rounded-lg border
                    border-gray-300
                    bg-gray-100 px-3
                    text-sm text-gray-500
                    dark:border-gray-700
                    dark:bg-gray-800
                "
            >
                <option>
                    {placeholder}
                </option>
            </select>
        </label>
    );
}