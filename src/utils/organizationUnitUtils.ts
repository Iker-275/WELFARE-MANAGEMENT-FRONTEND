import axios from "axios";

import type {
    OrganizationUnit,
    OrganizationUnitType,
} from "../types/OrganizationUnitType";

export function getOrganizationParentName(
    type: OrganizationUnitType,
    unit: OrganizationUnit,
): string {
    switch (type) {
        case "BRANCH":
        case "COUNTY":
            return (
                unit.region?.name ??
                (
                    unit.regionId
                        ? "Region unavailable"
                        : "Not assigned"
                )
            );

        case "CHAPTER":
            return (
                unit.branch?.name ??
                "Branch unavailable"
            );

        case "GROUP":
            return (
                unit.chapter?.name ??
                "Chapter unavailable"
            );

        default:
            return "Top-level region";
    }
}

export function getOrganizationHierarchy(
    type: OrganizationUnitType,
    unit: OrganizationUnit,
): string {
    const parts: string[] = [];

    switch (type) {
        case "BRANCH":
        case "COUNTY":
            if (unit.region?.name) {
                parts.push(
                    unit.region.name,
                );
            }

            break;

        case "CHAPTER":
            if (
                unit.branch?.region?.name ??
                unit.region?.name
            ) {
                parts.push(
                    (
                        unit.branch?.region?.name ??
                        unit.region?.name
                    )!,
                );
            }

            if (unit.branch?.name) {
                parts.push(
                    unit.branch.name,
                );
            }

            break;

        case "GROUP":
            if (
                unit.chapter?.branch?.region?.name
            ) {
                parts.push(
                    unit.chapter.branch.region.name,
                );
            }

            if (
                unit.chapter?.branch?.name
            ) {
                parts.push(
                    unit.chapter.branch.name,
                );
            }

            if (unit.chapter?.name) {
                parts.push(
                    unit.chapter.name,
                );
            }

            break;
    }

    parts.push(unit.name);

    return parts.join(" / ");
}

export function getOrganizationError(
    error: unknown,
    fallback = "The organization operation failed.",
): string {
    if (axios.isAxiosError(error)) {
        const message =
            error.response?.data?.message;

        if (
            typeof message === "string" &&
            message.trim()
        ) {
            return message;
        }
    }

    if (error instanceof Error) {
        return error.message;
    }

    return fallback;
}

export function isProtectedOrganizationUnit(
    type: OrganizationUnitType,
    unit: OrganizationUnit,
): boolean {
    return (
        type === "REGION" &&
        unit.code?.toLowerCase() === "unassigned"
    );
}

export function formatOrganizationDate(
    value?: string | null,
): string {
    if (!value) {
        return "Not recorded";
    }

    const date = new Date(value);

    if (
        Number.isNaN(date.getTime())
    ) {
        return "Not recorded";
    }

    return new Intl.DateTimeFormat(
        "en-GB",
        {
            day: "2-digit",
            month: "short",
            year: "numeric",
        },
    ).format(date);
}