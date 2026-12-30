import {
    useEffect,
    useState,
} from "react";

import organizationUnitService
    from "../../api/OrganizationUnitApi";

import {
    ORGANIZATION_UNIT_CONFIG,
} from "../../config/organizationUnitConfig";

import {
    getOrganizationError,
    getOrganizationHierarchy,
} from "../../utils/organizationUnitUtils";

import type {
    OrganizationUnit,
    OrganizationUnitFilters,
    OrganizationUnitType,
} from "../../types/OrganizationUnitType";

interface Props {
    type: OrganizationUnitType;

    value: string;

    onChange: (value: string) => void;

    label?: string;
    placeholder?: string;

    required?: boolean;
    disabled?: boolean;

    activeOnly?: boolean;

    filters?: OrganizationUnitFilters;
}

export default function OrganizationUnitDropdown({
    type,
    value,
    onChange,
    label,
    placeholder,
    required = false,
    disabled = false,
    activeOnly = true,
    filters = {},
}: Props) {
    const [options, setOptions] =
        useState<OrganizationUnit[]>([]);

    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState<string | null>(null);

    const [revision, setRevision] =
        useState(0);

    const config =
        ORGANIZATION_UNIT_CONFIG[type];

    const {
        regionId,
        branchId,
        chapterId,
    } = filters;

    useEffect(() => {
        const controller =
            new AbortController();

        let current = true;

        async function load() {
            setLoading(true);
            setError(null);
            setOptions([]);

            try {
                const result =
                    await organizationUnitService.getOptions(
                        type,
                        {
                            isActive:
                                activeOnly
                                    ? true
                                    : undefined,

                            regionId,
                            branchId,
                            chapterId,
                        },
                        controller.signal,
                    );

                if (current) {
                    setOptions(result);
                }
            } catch (error) {
                if (
                    current &&
                    !controller.signal.aborted
                ) {
                    setError(
                        getOrganizationError(error),
                    );
                }
            } finally {
                if (current) {
                    setLoading(false);
                }
            }
        }

        void load();

        return () => {
            current = false;
            controller.abort();
        };
    }, [
        type,
        activeOnly,
        regionId,
        branchId,
        chapterId,
        revision,
    ]);

    const missingSelection =
        Boolean(value) &&
        !options.some(
            (option) => option.id === value,
        );

    return (
        <div className="space-y-2">
            <label className="
                block text-sm font-medium
                text-gray-700 dark:text-gray-300
            ">
                {label ?? config.label}

                {required && (
                    <span className="ml-1 text-red-500">
                        *
                    </span>
                )}

                <select
                    value={value}
                    required={required}
                    disabled={
                        disabled ||
                        loading ||
                        Boolean(error)
                    }
                    onChange={(event) =>
                        onChange(
                            event.target.value,
                        )
                    }
                    className="
                        mt-2 h-11 w-full rounded-lg
                        border border-gray-300
                        bg-white px-3 text-sm
                        text-gray-800
                        outline-none
                        focus:border-brand-500
                        disabled:opacity-60
                        dark:border-gray-700
                        dark:bg-gray-900
                        dark:text-gray-200
                    "
                >
                    <option value="">
                        {loading
                            ? "Loading..."
                            : placeholder ??
                              `Select ${config.label.toLowerCase()}`}
                    </option>

                    {missingSelection && (
                        <option
                            value={value}
                            disabled
                        >
                            Current selection unavailable
                        </option>
                    )}

                    {options.map((option) => (
                        <option
                            key={option.id}
                            value={option.id}
                        >
                            {getOrganizationHierarchy(
                                type,
                                option,
                            )}

                            {" ("}
                            {option.code}
                            {")"}

                            {!option.isActive
                                ? " - Inactive"
                                : ""}
                        </option>
                    ))}
                </select>
            </label>

            {error && (
                <div className="text-sm text-red-600">
                    <p>{error}</p>

                    <button
                        type="button"
                        className="mt-1 underline"
                        onClick={() =>
                            setRevision(
                                (value) => value + 1,
                            )
                        }
                    >
                        Retry
                    </button>
                </div>
            )}
        </div>
    );
}