import {
    Link,
} from "react-router-dom";

import {
    getMemberFullName,
} from "../../../utils/memberIdentityUtils";

import type {
    MemberDisplaySource,
} from "../../../utils/memberIdentityUtils";


interface MemberIdentityDisplayProps {
    member?: MemberDisplaySource | null;

    showRegion?: boolean;

    showStatus?: boolean;

    showContact?: boolean;

    href?: string;

    className?: string;
}


const statusClasses: Record<string, string> = {
    ACTIVE:
        "bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400",

    PENDING:
        "bg-yellow-50 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-400",

    SUSPENDED:
        "bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400",

    RETIRED:
        "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300",

    RESIGNED:
        "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300",
};


export default function MemberIdentityDisplay({
    member,

    showRegion = false,

    showStatus = false,

    showContact = false,

    href,

    className = "",
}: MemberIdentityDisplayProps) {
    if (!member) {
        return (
            <span className="text-sm text-gray-400">
                Member unavailable
            </span>
        );
    }

    const fullName =
        getMemberFullName(member);

    const email =
        member.email ??
        member.user?.email;

    const phoneNumber =
        member.phoneNumber ??
        member.user?.phoneNumber;

    return (
        <div
            className={`min-w-0 space-y-1 ${className}`}
        >
            {href ? (
                <Link
                    to={href}
                    className="
                        break-words text-sm font-medium
                        text-blue-600 hover:underline
                        dark:text-blue-400
                    "
                >
                    {fullName}
                </Link>
            ) : (
                <p
                    className="
                        break-words text-sm font-medium
                        text-gray-800 dark:text-gray-200
                    "
                >
                    {fullName}
                </p>
            )}

            {member.membershipNumber && (
                <p className="text-xs text-gray-500">
                    {member.membershipNumber}
                </p>
            )}

            {showRegion && member.region?.name && (
                <p className="text-xs text-gray-500">
                    {member.region.name}
                </p>
            )}

            {showStatus && member.status && (
                <span
                    className={`
                        inline-flex rounded-full
                        px-2 py-0.5 text-xs font-medium
                        ${
                            statusClasses[member.status] ??
                            "bg-gray-100 text-gray-600"
                        }
                    `}
                >
                    {member.status}
                </span>
            )}

            {showContact && (
                <div className="space-y-1">
                    {email && (
                        <p className="break-all text-xs text-gray-500">
                            {email}
                        </p>
                    )}

                    {phoneNumber && (
                        <p className="text-xs text-gray-500">
                            {phoneNumber}
                        </p>
                    )}
                </div>
            )}
        </div>
    );
}