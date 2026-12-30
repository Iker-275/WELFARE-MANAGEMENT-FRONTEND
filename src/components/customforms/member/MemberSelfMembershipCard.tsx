import type {
    Member,
    MemberDetails,
} from "../../../types/MemberType";

import {
    formatMemberJoiningDate,
} from "../../../utils/memberHistoryUtils";

// ======================================================
// TYPES
// ======================================================

interface MemberSelfMembershipCardProps {
    member: Member | MemberDetails;
}

// ======================================================
// HELPERS
// ======================================================

function getAssignmentName(
    assignment?: {
        name: string;
    } | null,
    assignmentId?: string | null,
): string {
    if (assignment?.name) {
        return assignment.name;
    }

    return assignmentId
        ? "Assigned — details unavailable"
        : "Not assigned";
}

// ======================================================
// COMPONENT
// ======================================================

const MemberSelfMembershipCard = ({
    member,
}: MemberSelfMembershipCardProps) => {

    const region =
        "region" in member
            ? member.region
            : null;

    const branch =
        "branch" in member
            ? member.branch
            : null;

    const chapter =
        "chapter" in member
            ? member.chapter
            : null;

    const county =
        "county" in member
            ? member.county
            : null;

    const group =
        "group" in member
            ? member.group
            : null;

    // ==================================================
    // MEMBERSHIP INFORMATION
    // ==================================================

    const fields = [
        {
            label: "Membership Number",

            value:
                member.membershipNumber ||
                "Not recorded",
        },

        {
            label: "Former Membership Number",

            value:
                member.formerMembershipNumber?.trim() ||
                "Not recorded",
        },

        {
            label: "Date of Joining",

            value:
                formatMemberJoiningDate(
                    member.joinedAt,
                ),
        },

        {
            label: "Membership Status",

            value: member.status,
        },

        {
            label: "Region",

            value: getAssignmentName(
                region,
                member.regionId,
            ),
        },

        {
            label: "Branch",

            value: getAssignmentName(
                branch,
                member.branchId,
            ),
        },

        {
            label: "Chapter",

            value: getAssignmentName(
                chapter,
                member.chapterId,
            ),
        },

        {
            label: "County",

            value: getAssignmentName(
                county,
                member.countyId,
            ),
        },

        {
            label: "Group",

            value: getAssignmentName(
                group,
                member.groupId,
            ),
        },
    ];

    // ==================================================
    // RENDER
    // ==================================================

    return (
        <div
            className="
                rounded-2xl
                border
                border-gray-200
                bg-white
                p-6
                dark:border-gray-800
                dark:bg-white/[0.03]
            "
        >
            {/* Header */}

            <div className="mb-5">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
                    Membership Information
                </h3>

                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    Official membership information
                    managed by your organization.
                </p>
            </div>

            {/* Membership fields */}

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {fields.map((field) => (
                    <div key={field.label}>
                        <p className="mb-2 text-sm text-gray-500 dark:text-gray-400">
                            {field.label}
                        </p>

                        <div
                            className="
                                min-h-[44px]
                                break-words
                                rounded-lg
                                border
                                border-gray-200
                                bg-gray-50
                                px-4
                                py-3
                                text-sm
                                font-medium
                                text-gray-700
                                dark:border-gray-700
                                dark:bg-gray-800
                                dark:text-gray-300
                            "
                        >
                            {field.value}
                        </div>
                    </div>
                ))}
            </div>

            {/* Information notice */}

            <div
                className="
                    mt-5
                    rounded-lg
                    bg-gray-50
                    p-4
                    text-sm
                    text-gray-600
                    dark:bg-gray-800
                    dark:text-gray-400
                "
            >
                Contact your organization administrator
                if any membership information needs
                to be corrected.
            </div>
        </div>
    );
};

export default MemberSelfMembershipCard;