// import type {
//     OrganizationAssignment,
// } from "../types/OrganizationAssignmentType";

// export function getAssignmentScopeName(
//     assignment: OrganizationAssignment
// ): string {
//     switch (assignment.scopeType) {
//         case "GLOBAL":
//             return "National / Global";

//         case "REGION":
//             return assignment.region?.name
//                 ?? assignment.regionId
//                 ?? "—";

//         case "BRANCH":
//             return assignment.branch?.name
//                 ?? assignment.branchId
//                 ?? "—";

//         case "CHAPTER":
//             return assignment.chapter?.name
//                 ?? assignment.chapterId
//                 ?? "—";

//         case "GROUP":
//             return assignment.group?.name
//                 ?? assignment.groupId
//                 ?? "—";
//     }
// }

// export function getAssignmentUserName(
//     assignment: OrganizationAssignment
// ): string {
//     return [
//         assignment.user.firstName,
//         assignment.user.lastName,
//     ].filter(Boolean).join(" ")
//         || assignment.user.email
//         || assignment.userId;
// }


import type {
    OrganizationAssignment,
} from "../types/OrganizationAssignmentType";

import {
    getDisplayValue,
    getFirstDisplayValue,
} from "./displayValueUtils";

export function getAssignmentScopeName(
    assignment: OrganizationAssignment,
): string {
    switch (assignment.scopeType) {
        case "GLOBAL":
            return "National / Global";

        case "REGION":
            return getDisplayValue(
                assignment.region?.name,
                "Region unavailable",
            );

        case "BRANCH":
            return getDisplayValue(
                assignment.branch?.name,
                "Branch unavailable",
            );

        case "CHAPTER":
            return getDisplayValue(
                assignment.chapter?.name,
                "Chapter unavailable",
            );

        case "GROUP":
            return getDisplayValue(
                assignment.group?.name,
                "Group unavailable",
            );

        default:
            return "Scope unavailable";
    }
}

export function getAssignmentUserName(
    assignment: OrganizationAssignment,
): string {
    const name = [
        assignment.user?.firstName,
        assignment.user?.lastName,
    ]
        .filter(Boolean)
        .join(" ");

    return getFirstDisplayValue(
        [
            name,
            assignment.user?.email,
        ],
        "User unavailable",
    );
}