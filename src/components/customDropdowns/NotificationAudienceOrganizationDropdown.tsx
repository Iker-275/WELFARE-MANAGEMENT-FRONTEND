import {
    useEffect,
    useState,
} from "react";

import NotificationAudienceMultiSelect
    from "./NotificationAudienceMultiSelect";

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
    OrganizationUnitType,
} from "../../types/OrganizationUnitType";

interface Props {
    type: OrganizationUnitType;

    values: string[];

    onChange: (
        values: string[],
    ) => void;

    disabled?: boolean;
}

export default function NotificationAudienceOrganizationDropdown({
    type,
    values,
    onChange,
    disabled = false,
}: Props) {
    const config =
        ORGANIZATION_UNIT_CONFIG[type];

    const [units, setUnits] =
        useState<OrganizationUnit[]>([]);

    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState<string | null>(null);

    const [revision, setRevision] =
        useState(0);

    useEffect(() => {
        const controller =
            new AbortController();

        let current = true;

        async function load() {
            setLoading(true);
            setError(null);
            setUnits([]);

            try {
                const result =
                    await organizationUnitService.getOptions(
                        type,
                        {},
                        controller.signal,
                    );

                if (current) {
                    setUnits(result);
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
        revision,
    ]);

    const options = units
        .filter(
            (unit) =>
                unit.isActive ||
                values.includes(unit.id),
        )
        .map((unit) => ({
            value: unit.id,

            label: unit.isActive
                ? unit.name
                : `${unit.name} (Inactive)`,

            description:
                getOrganizationHierarchy(
                    type,
                    unit,
                ) + ` (${unit.code})`,
        }));

    const inactiveSelected =
        units.some(
            (unit) =>
                !unit.isActive &&
                values.includes(unit.id),
        );

    function handleChange(
        nextValues: string[],
    ) {
        const allowed =
            new Set(
                units
                    .filter(
                        (unit) =>
                            unit.isActive ||
                            values.includes(unit.id),
                    )
                    .map((unit) => unit.id),
            );

        onChange(
            nextValues.filter(
                (value) =>
                    allowed.has(value) ||
                    values.includes(value),
            ),
        );
    }

    return (
        <div className="space-y-2">
            <NotificationAudienceMultiSelect
                label={config.pluralLabel}
                placeholder={
                    `Select recipient ${config.pluralLabel.toLowerCase()}`
                }
                options={options}
                values={values}
                onChange={handleChange}
                disabled={
                    disabled ||
                    loading ||
                    Boolean(error)
                }
                loading={loading}
                emptyMessage={
                    `No ${config.pluralLabel.toLowerCase()} available.`
                }
            />

            {inactiveSelected && (
                <div className="
                    rounded-lg border
                    border-amber-200
                    bg-amber-50 p-3
                    text-xs text-amber-700
                    dark:border-amber-900
                    dark:bg-amber-950/30
                    dark:text-amber-300
                ">
                    This audience contains an inactive
                    organization unit. Review the
                    selection before saving.
                </div>
            )}

            {error && (
                <div
                    role="alert"
                    className="
                        rounded-lg border
                        border-red-200
                        bg-red-50 p-3
                        text-sm text-red-700
                        dark:border-red-900
                        dark:bg-red-950/30
                        dark:text-red-300
                    "
                >
                    <p>{error}</p>

                    <button
                        type="button"
                        className="mt-2 underline"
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