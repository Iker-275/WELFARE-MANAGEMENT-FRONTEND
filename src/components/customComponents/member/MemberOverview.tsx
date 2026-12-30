import type {
    MemberDetails,
    Member,
} from "../../../types/MemberType";

import {
    formatMemberJoiningDate,
} from "../../../utils/memberHistoryUtils";

interface MemberOverviewProps {
    member: MemberDetails | Member;

    onEdit?: () => void;
}

// ======================================================
// STATUS STYLES
// ======================================================

function getStatusClasses(
    status: string,
): string {
    switch (status) {
        case "ACTIVE":
            return `
                bg-green-100
                text-green-700
                dark:bg-green-900/30
                dark:text-green-400
            `;

        case "PENDING":
            return `
                bg-yellow-100
                text-yellow-700
                dark:bg-yellow-900/30
                dark:text-yellow-400
            `;

        case "SUSPENDED":
            return `
                bg-orange-100
                text-orange-700
                dark:bg-orange-900/30
                dark:text-orange-400
            `;

        case "RETIRED":
            return `
                bg-blue-100
                text-blue-700
                dark:bg-blue-900/30
                dark:text-blue-400
            `;

        default:
            return `
                bg-gray-100
                text-gray-700
                dark:bg-gray-800
                dark:text-gray-400
            `;
    }
}

// ======================================================
// MEMBER OVERVIEW
// ======================================================

const MemberOverview = ({
    member,
    onEdit,
}: MemberOverviewProps) => {
    const profile = member.profile;

    const fullName = [
        profile?.firstName,

        profile?.otherNames,

        profile?.lastName,
    ]
        .filter(Boolean)
        .join(" ");

    const initials = [
        profile?.firstName?.charAt(0),

        profile?.lastName?.charAt(0),
    ]
        .filter(Boolean)
        .join("")
        .toUpperCase();

    const formerMembershipNumber =
        member.formerMembershipNumber?.trim();

    const joinedAt =
        formatMemberJoiningDate(
            member.joinedAt,
        );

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
            <div
                className="
                    flex
                    flex-col
                    gap-5
                    sm:flex-row
                    sm:items-center
                    sm:justify-between
                "
            >
                {/* Member identity */}

                <div className="flex items-center gap-4">
                    <div
                        className="
                            flex
                            h-16
                            w-16
                            shrink-0
                            items-center
                            justify-center
                            rounded-full
                            bg-gray-100
                            text-xl
                            font-semibold
                            text-gray-600
                            dark:bg-gray-800
                            dark:text-gray-300
                        "
                    >
                        {initials || "M"}
                    </div>

                    <div className="min-w-0">
                        <h2
                            className="
                                break-words
                                text-xl
                                font-semibold
                                text-gray-800
                                dark:text-white
                            "
                        >
                            {fullName || "Member"}
                        </h2>

                        <div
                            className="
                                mt-1
                                flex
                                flex-wrap
                                items-center
                                gap-x-3
                                gap-y-1
                                text-sm
                                text-gray-500
                                dark:text-gray-400
                            "
                        >
                            <span>
                                Membership No:{" "}
                                <span
                                    className="
                                        font-medium
                                        text-gray-700
                                        dark:text-gray-300
                                    "
                                >
                                    {member.membershipNumber}
                                </span>
                            </span>

                            {formerMembershipNumber && (
                                <>
                                    <span
                                        aria-hidden="true"
                                        className="hidden sm:inline"
                                    >
                                        •
                                    </span>

                                    <span className="break-all">
                                        Former No:{" "}
                                        <span
                                            className="
                                                font-medium
                                                text-gray-700
                                                dark:text-gray-300
                                            "
                                        >
                                            {formerMembershipNumber}
                                        </span>
                                    </span>
                                </>
                            )}
                        </div>

                        <p
                            className="
                                mt-1
                                text-sm
                                text-gray-500
                                dark:text-gray-400
                            "
                        >
                            Date joined:{" "}
                            <span
                                className="
                                    font-medium
                                    text-gray-700
                                    dark:text-gray-300
                                "
                            >
                                {joinedAt}
                            </span>
                        </p>
                    </div>
                </div>

                {/* Status and actions */}

                <div className="flex shrink-0 items-center gap-3">
                    <span
                        className={`
                            rounded-full
                            px-3
                            py-1
                            text-xs
                            font-medium
                            ${getStatusClasses(member.status)}
                        `}
                    >
                        {member.status}
                    </span>

                    {onEdit && (
                        <button
                            type="button"
                            onClick={onEdit}
                            className="
                                rounded-lg
                                border
                                border-gray-300
                                px-4
                                py-2
                                text-sm
                                font-medium
                                text-gray-700
                                hover:bg-gray-50
                                dark:border-gray-700
                                dark:text-gray-300
                                dark:hover:bg-gray-800
                            "
                        >
                            Edit
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default MemberOverview;