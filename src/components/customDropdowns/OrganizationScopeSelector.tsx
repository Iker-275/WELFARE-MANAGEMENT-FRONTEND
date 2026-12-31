
import OrganizationUnitDropdown
    from "./OrganizationUnitDropdown";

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

    onScopeIdChange: (
        scopeId: string
    ) => void;

    disabled?: boolean;

    activeOnly?: boolean;
}

const SCOPE_LABELS: Record<
    OrganizationScopeType,
    string
> = {
    GLOBAL: "Global",

    REGION: "Region",

    BRANCH: "Branch",

    CHAPTER: "Chapter",

    GROUP: "Group",
};

export default function OrganizationScopeSelector({
    scopeType,
    scopeId,
    onScopeTypeChange,
    onScopeIdChange,
    disabled = false,
    activeOnly = true,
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
                        const nextScope =
                            event.target.value   as OrganizationScopeType;

                        if (nextScope !== scopeType) {
                            onScopeIdChange("");

                            onScopeTypeChange(
                                nextScope,
                            );
                        }
                    }}
                    className={organizationInputClass}
                >
                    {ORGANIZATION_SCOPE_TYPES.map(
                        (scope) => (
                            <option
                                key={scope}
                                value={scope}
                            >
                                {SCOPE_LABELS[scope]}
                            </option>
                        ),
                    )}
                </select>
            </OrganizationField>

            {scopeType === "GLOBAL" ? (
                <div className="
                    rounded-lg bg-blue-50 p-3
                    text-sm text-blue-700
                    dark:bg-blue-950/30
                    dark:text-blue-300
                ">
                    This scope applies across
                    the entire organization.
                </div>
            ) : (
                <OrganizationUnitDropdown
                    key={scopeType}
                    type={scopeType}
                    label={SCOPE_LABELS[scopeType]}
                    value={scopeId}
                    onChange={onScopeIdChange}
                    disabled={disabled}
                    activeOnly={activeOnly}
                    required
                />
            )}
        </div>
    );
}