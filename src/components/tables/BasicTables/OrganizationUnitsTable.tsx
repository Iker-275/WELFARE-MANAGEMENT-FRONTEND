import { Link } from "react-router-dom";

import {
    ORGANIZATION_UNIT_CONFIG,
} from "../../../config/organizationUnitConfig";

import {
    formatOrganizationDate,
    getOrganizationParentName,
    getOrganizationHierarchy,
    isProtectedOrganizationUnit,
} from "../../../utils/organizationUnitUtils";

import type {
    OrganizationUnit,
    OrganizationUnitType,
} from "../../../types/OrganizationUnitType";

interface Props {
    type: OrganizationUnitType;

    items: OrganizationUnit[];

    loading: boolean;

    canManage: boolean;

    onView: (unit: OrganizationUnit) => void;

    onEdit: (unit: OrganizationUnit) => void;

    onStatusChange: (
        unit: OrganizationUnit,
    ) => void;
}

const headerClass = `
    whitespace-nowrap px-4 py-3
    text-left text-xs font-medium
    uppercase text-gray-500
    dark:text-gray-400
`;

const cellClass = `
    px-4 py-4 text-sm
    text-gray-700 dark:text-gray-300
`;

export default function OrganizationUnitsTable({
    type,
    items,
    loading,
    canManage,
    onView,
    onEdit,
    onStatusChange,
}: Props) {
    const config =
        ORGANIZATION_UNIT_CONFIG[type];

    if (loading) {
        return (
            <div className="
                flex min-h-48 items-center
                justify-center text-sm
                text-gray-500
            ">
                Loading {config.pluralLabel.toLowerCase()}...
            </div>
        );
    }

    if (items.length === 0) {
        return (
            <div className="
                flex min-h-48 flex-col
                items-center justify-center
                gap-2 text-center
            ">
                <p className="
                    font-medium text-gray-800
                    dark:text-gray-200
                ">
                    No {config.pluralLabel.toLowerCase()} found
                </p>

                <p className="text-sm text-gray-500">
                    Try changing the search or filters.
                </p>
            </div>
        );
    }

    return (
        <div className="overflow-x-auto">
            <table className="
                w-full border-collapse
                text-left
            ">
                <thead className="
                    border-b border-gray-200
                    bg-gray-50
                    dark:border-gray-700
                    dark:bg-gray-800/50
                ">
                    <tr>
                        <th className={headerClass}>
                            Name
                        </th>

                        <th className={headerClass}>
                            Code
                        </th>

                        {config.parentType && (
                            <th className={headerClass}>
                                {config.parentLabel}
                            </th>
                        )}

                        <th className={headerClass}>
                            Members
                        </th>

                        <th className={headerClass}>
                            Status
                        </th>

                        <th className={headerClass}>
                            Created
                        </th>

                        <th className={headerClass}>
                            Actions
                        </th>
                    </tr>
                </thead>

                <tbody className="
                    divide-y divide-gray-100
                    dark:divide-gray-800
                ">
                    {items.map((unit) => {
                        const protectedUnit =
                            isProtectedOrganizationUnit(
                                type,
                                unit,
                            );

                        return (
                            <tr
                                key={unit.id}
                                className="
                                    hover:bg-gray-50
                                    dark:hover:bg-gray-800/30
                                "
                            >
                                <td className={cellClass}>
                                    <p className="
                                        font-medium
                                        text-gray-900
                                        dark:text-white
                                    ">
                                        {unit.name}
                                    </p>

                                    {type !== "REGION" && (
                                        <p className="
                                            mt-1 text-xs
                                            text-gray-500
                                        ">
                                            {getOrganizationHierarchy(
                                                type,
                                                unit,
                                            )}
                                        </p>
                                    )}
                                </td>

                                <td className={cellClass}>
                                    {unit.code || "Not recorded"}
                                </td>

                                {config.parentType && (
                                    <td className={cellClass}>
                                        {getOrganizationParentName(
                                            type,
                                            unit,
                                        )}
                                    </td>
                                )}

                                <td className={cellClass}>
                                    {unit._count?.members ?? 0}
                                </td>

                                <td className={cellClass}>
                                    <span className={`
                                        inline-flex rounded-full
                                        px-2.5 py-1 text-xs
                                        font-medium

                                        ${unit.isActive
                                            ? `
                                                bg-green-50
                                                text-green-700
                                                dark:bg-green-950/40
                                                dark:text-green-400
                                            `
                                            : `
                                                bg-gray-100
                                                text-gray-600
                                                dark:bg-gray-800
                                                dark:text-gray-400
                                            `
                                        }
                                    `}>
                                        {unit.isActive
                                            ? "Active"
                                            : "Inactive"}
                                    </span>
                                </td>

                                <td className={cellClass}>
                                    {formatOrganizationDate(
                                        unit.createdAt,
                                    )}
                                </td>

                                <td className={cellClass}>
                                    <div className="
                                        flex flex-wrap
                                        items-center gap-3
                                        whitespace-nowrap
                                    ">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                onView(unit)
                                            }
                                            className="
                                                text-sm
                                                text-brand-500
                                            "
                                        >
                                            View
                                        </button>

                                        {type === "REGION" && (
                                            <Link
                                                to={`/regions/${unit.id}/members`}
                                                className="
                                                    text-sm
                                                    text-brand-500
                                                "
                                            >
                                                Members
                                            </Link>
                                        )}

                                        {canManage &&
                                            !protectedUnit && (
                                            <>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        onEdit(unit)
                                                    }
                                                    className="
                                                        text-sm
                                                        text-brand-500
                                                    "
                                                >
                                                    Edit
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        onStatusChange(
                                                            unit,
                                                        )
                                                    }
                                                    className={`
                                                        text-sm
                                                        ${unit.isActive
                                                            ? "text-red-600"
                                                            : "text-green-600"}
                                                    `}
                                                >
                                                    {unit.isActive
                                                        ? "Deactivate"
                                                        : "Activate"}
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}