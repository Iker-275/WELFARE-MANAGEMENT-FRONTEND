import RegionDropdown from "./RegionDropdown";

import {
    ORGANIZATION_SCOPE_TYPES,
} from "../../types/OrganizationAssignmentType";

import type {
    OrganizationScopeType,
} from "../../types/OrganizationAssignmentType";

import {
    OrganizationField,
    organizationInputClass,
} from "../customComponents/OrganizationSharedComponents";

interface Props {
    scopeType: OrganizationScopeType;
    scopeId: string;

    onScopeTypeChange: (
        scopeType: OrganizationScopeType
    ) => void;

    onScopeIdChange: (scopeId: string) => void;

    disabled?: boolean;
}

export default function OrganizationScopeSelector({
    scopeType,
    scopeId,
    onScopeTypeChange,
    onScopeIdChange,
    disabled = false,
}: Props) {
    return (
        <div className="space-y-4">
            <OrganizationField
                label="Organization Scope"
                required
            >
                <select
                    value={scopeType}
                    disabled={disabled}
                    onChange={(event) => {
                        onScopeIdChange("");

                        onScopeTypeChange(
                            event.target.value as OrganizationScopeType
                        );
                    }}
                    className={organizationInputClass}
                >
                    {ORGANIZATION_SCOPE_TYPES.map((scope) => (
                        <option key={scope} value={scope}>
                            {scope}
                        </option>
                    ))}
                </select>
            </OrganizationField>

            {scopeType === "GLOBAL" && (
                <div className="rounded-lg bg-blue-50 p-3 text-sm text-blue-700">
                    This assignment applies at the national
                    organization level.
                </div>
            )}

            {scopeType === "REGION" && (
                <RegionDropdown
                    value={scopeId}
                    onChange={onScopeIdChange}
                    disabled={disabled}
                    required
                />
            )}

            {scopeType !== "GLOBAL" &&
                scopeType !== "REGION" && (
                    <OrganizationField
                        label={`${scopeType} ID`}
                        required
                    >
                        <input
                            value={scopeId}
                            required
                            disabled={disabled}
                            placeholder="Enter existing record UUID"
                            onChange={(event) =>
                                onScopeIdChange(event.target.value)
                            }
                            className={organizationInputClass}
                        />

                        <span className="block text-xs text-gray-500">
                            Enter the ID of an existing organization
                            scope record.
                        </span>
                    </OrganizationField>
                )}
        </div>
    );
}