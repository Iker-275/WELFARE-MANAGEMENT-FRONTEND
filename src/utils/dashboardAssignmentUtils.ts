import type {
    AdminDashboardAssignment,
} from "../types/DashboardAdminType";

import {
    ASSIGNMENT_TARGET_FIELDS,
} from "./dashboardAdminUtils";

import {
    humanizeDashboardText,
} from "./dashboardRuntimeUtils";

interface NamedTarget {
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

export function getAssignmentTargetLabel(
    assignment: AssignmentWithRelations,
): string {

    const fallback =
        assignment[
            ASSIGNMENT_TARGET_FIELDS[
                assignment.assignmentType
            ]
        ] ?? "Unavailable";

    switch (assignment.assignmentType) {
        case "USER_TYPE":
            return humanizeDashboardText(fallback);

        case "ROLE":
            return assignment.role?.name ?? fallback;

        case "ORGANIZATION_POSITION":
            return assignment.position?.name ?? fallback;

        case "REGION":
            return assignment.region?.name ?? fallback;

        case "BRANCH":
            return assignment.branch?.name ?? fallback;

        case "CHAPTER":
            return assignment.chapter?.name ?? fallback;

        case "COUNTY":
            return assignment.county?.name ?? fallback;

        case "GROUP":
            return assignment.group?.name ?? fallback;

        case "USER": {
            const user = assignment.user;

            if (!user) {
                return fallback;
            }

            const fullName = [
                user.firstName,
                user.lastName,
            ]
                .filter(Boolean)
                .join(" ")
                .trim();

            return fullName ||
                user.email ||
                fallback;
        }

        default:
            return fallback;
    }
}