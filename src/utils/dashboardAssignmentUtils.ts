import type {
    AdminDashboardAssignment,
} from "../types/DashboardAdminType";

import {
    humanizeDashboardText,
} from "./dashboardRuntimeUtils";

// ======================================================
// TYPES
// ======================================================

interface NamedTarget {
    id?: string;
    name?: string | null;
    firstName?: string | null;
    lastName?: string | null;
    email?: string | null;
}

type AssignmentWithRelations =
    AdminDashboardAssignment & {
        role?: NamedTarget | null;
        position?: NamedTarget | null;
        user?: NamedTarget | null;
        region?: NamedTarget | null;
        branch?: NamedTarget | null;
        chapter?: NamedTarget | null;
        county?: NamedTarget | null;
        group?: NamedTarget | null;
    };

// ======================================================
// UUID DETECTION
// ======================================================

const UUID_PATTERN =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// ======================================================
// SAFE DISPLAY LABEL
// ======================================================

function safeDisplayLabel(
    value?: string | null,
): string | null {
    if (typeof value !== "string") {
        return null;
    }

    const normalized = value.trim();

    if (
        !normalized ||
        UUID_PATTERN.test(normalized)
    ) {
        return null;
    }

    return normalized;
}

// ======================================================
// NAMED TARGET
// ======================================================

function getNamedTargetLabel(
    target: NamedTarget | null | undefined,
    fallback: string,
): string {
    return (
        safeDisplayLabel(target?.name) ||
        fallback
    );
}

// ======================================================
// USER TARGET
// ======================================================

function getUserTargetLabel(
    user?: NamedTarget | null,
): string {
    if (!user) {
        return "Unavailable user";
    }

    const fullName = [
        safeDisplayLabel(user.firstName),
        safeDisplayLabel(user.lastName),
    ]
        .filter(Boolean)
        .join(" ")
        .trim();

    return (
        fullName ||
        safeDisplayLabel(user.email) ||
        "Unavailable user"
    );
}

// ======================================================
// ASSIGNMENT TARGET LABEL
// ======================================================

export function getAssignmentTargetLabel(
    assignment: AssignmentWithRelations,
): string {
    switch (assignment.assignmentType) {
        case "USER_TYPE": {
            const userType =
                safeDisplayLabel(
                    assignment.userType,
                );

            return userType
                ? humanizeDashboardText(userType)
                : "Unavailable user type";
        }

        case "ROLE":
            return getNamedTargetLabel(
                assignment.role,
                "Unavailable role",
            );

        case "ORGANIZATION_POSITION":
            return getNamedTargetLabel(
                assignment.position,
                "Unavailable position",
            );

        case "REGION":
            return getNamedTargetLabel(
                assignment.region,
                "Unavailable region",
            );

        case "BRANCH":
            return getNamedTargetLabel(
                assignment.branch,
                "Unavailable branch",
            );

        case "CHAPTER":
            return getNamedTargetLabel(
                assignment.chapter,
                "Unavailable chapter",
            );

        case "COUNTY":
            return getNamedTargetLabel(
                assignment.county,
                "Unavailable county",
            );

        case "GROUP":
            return getNamedTargetLabel(
                assignment.group,
                "Unavailable group",
            );

        case "USER":
            return getUserTargetLabel(
                assignment.user,
            );

        default:
            return "Unavailable target";
    }
}