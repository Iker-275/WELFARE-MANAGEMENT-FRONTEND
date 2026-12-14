import { useEffect, useState } from "react";

import organizationPositionService
    from "../../api/OrganizationPositionApi";

import type {
    OrganizationPosition,
} from "../../types/OrganizationPositionType";

import {
    OrganizationField,
    organizationInputClass,
} from "../customComponents/OrganizationSharedComponents";

import { getApiError } from "../../utils/apiError";

interface Props {
    value: string;
    onChange: (id: string) => void;

    label?: string;
    required?: boolean;
    disabled?: boolean;
    activeOnly?: boolean;
    includeAllOption?: boolean;
}

export default function OrganizationPositionDropdown({
    value,
    onChange,
    label = "Organization Position",
    required = false,
    disabled = false,
    activeOnly = true,
    includeAllOption = false,
}: Props) {
    const [positions, setPositions] =
        useState<OrganizationPosition[]>([]);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

    useEffect(() => {
        let cancelled = false;

        const loadPositions = async () => {
            try {
                setLoading(true);
                setError("");

                const records: OrganizationPosition[] = [];

                let page = 1;
                let totalPages = 1;

                do {
                    const response =
                        await organizationPositionService.getAll({
                            page,
                            limit: 100,
                            isActive: activeOnly
                                ? true
                                : undefined,
                            sortBy: "name",
                            sortOrder: "asc",
                        });

                    if (cancelled) return;

                    if (!response.success) {
                        throw new Error(response.message);
                    }

                    records.push(...response.data.data);

                    totalPages = response.data.totalPages;

                    page++;
                } while (page <= totalPages);

                setPositions(records);
            } catch (error) {
                if (!cancelled) {
                    setError(getApiError(error).message);
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        };

        void loadPositions();

        return () => {
            cancelled = true;
        };
    }, [activeOnly]);

    return (
        <OrganizationField label={label} required={required}>
            <select
                value={value}
                required={required}
                disabled={disabled || loading}
                onChange={(event) =>
                    onChange(event.target.value)
                }
                className={organizationInputClass}
            >
                <option value="">
                    {loading
                        ? "Loading positions..."
                        : includeAllOption
                            ? "All positions"
                            : "Select position"}
                </option>

                {positions.map((position) => (
                    <option
                        key={position.id}
                        value={position.id}
                    >
                        {position.name} ({position.code})
                    </option>
                ))}
            </select>

            {error && (
                <span className="block text-sm text-red-500">
                    {error}
                </span>
            )}
        </OrganizationField>
    );
}