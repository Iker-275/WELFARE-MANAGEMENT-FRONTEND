import type {
    OrganizationAssignment,
} from "../types/OrganizationAssignmentType";

export function getAssignmentScopeName(
    assignment: OrganizationAssignment
): string {
    switch (assignment.scopeType) {
        case "GLOBAL":
            return "National / Global";

        case "REGION":
            return assignment.region?.name
                ?? assignment.regionId
                ?? "—";

        case "BRANCH":
            return assignment.branch?.name
                ?? assignment.branchId
                ?? "—";

        case "CHAPTER":
            return assignment.chapter?.name
                ?? assignment.chapterId
                ?? "—";

        case "GROUP":
            return assignment.group?.name
                ?? assignment.groupId
                ?? "—";
    }
}

export function getAssignmentUserName(
    assignment: OrganizationAssignment
): string {
    return [
        assignment.user.firstName,
        assignment.user.lastName,
    ].filter(Boolean).join(" ")
        || assignment.user.email
        || assignment.userId;
}