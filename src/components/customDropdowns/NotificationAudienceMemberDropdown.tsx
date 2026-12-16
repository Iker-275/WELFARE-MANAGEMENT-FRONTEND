// import { useEffect } from "react";

// import { useMember } from "../../hooks/useMember";

// import NotificationAudienceMultiSelect from
//     "./NotificationAudienceMultiSelect";

// interface Props {
//     values: string[];
//     onChange: (values: string[]) => void;
//     disabled?: boolean;
// }

// export default function NotificationAudienceMemberDropdown({
//     values,
//     onChange,
//     disabled = false,
// }: Props) {
//     const {
//         members,
//         loading,
//         fetchMembers,
//     } = useMember();

//     useEffect(() => {
//         void fetchMembers({
//             page: 1,
//             limit: 100,
//         });
//     }, [fetchMembers]);

//     const options = members.map((member) => {
//         const profile = member.profile;

//         const fullName = [
//             profile?.firstName,
//             profile?.otherNames,
//             profile?.lastName,
//         ]
//             .filter(Boolean)
//             .join(" ");

//         return {
//             value: member.id,
//             label: fullName || member.membershipNumber,
//             description: `Membership No: ${member.membershipNumber}`,
//         };
//     });

//     return (
//         <div className="space-y-2">
//             <NotificationAudienceMultiSelect
//                 label="Members"
//                 placeholder="Select recipient members"
//                 options={options}
//                 values={values}
//                 onChange={onChange}
//                 disabled={disabled}
//                 loading={loading}
//                 emptyMessage="No members available."
//             />

//             <p className="text-xs text-gray-500">
//                 Search currently loaded members by name or
//                 membership number. Up to 100 members are loaded.
//             </p>
//         </div>
//     );
// }


import {
    useMemberLookup,
} from "../../hooks/useMemberLookup";

import {
    getMemberFullName,
    getMemberDescription,
} from "../../utils/memberIdentityUtils";

import NotificationAudienceMultiSelect from
    "./NotificationAudienceMultiSelect";


interface Props {
    values: string[];

    onChange: (
        values: string[],
    ) => void;

    disabled?: boolean;
}


export default function NotificationAudienceMemberDropdown({
    values,

    onChange,

    disabled = false,
}: Props) {
    const {
        members,

        loading,

        error,

        refresh,

        total,
    } = useMemberLookup();

    const options = members.map(
        (member) => ({
            value: member.id,

            label: getMemberFullName(member),

            description: [
                member.membershipNumber,

                getMemberDescription(member),
            ]
                .filter(Boolean)
                .join(" • "),
        }),
    );

    return (
        <div className="space-y-2">
            <NotificationAudienceMultiSelect
                label="Members"
                placeholder="Select recipient members"
                options={options}
                values={values}
                onChange={onChange}
                disabled={
                    disabled ||
                    Boolean(error)
                }
                loading={loading}
                emptyMessage="No members available."
            />

            {error ? (
                <div
                    className="
                        flex items-center
                        justify-between gap-3
                        rounded-lg border
                        border-red-200 bg-red-50
                        p-3 dark:border-red-900/40
                        dark:bg-red-900/20
                    "
                >
                    <p className="text-sm text-red-500">
                        {error}
                    </p>

                    <button
                        type="button"
                        onClick={refresh}
                        disabled={disabled}
                        className="
                            text-sm font-medium
                            text-red-600
                        "
                    >
                        Retry
                    </button>
                </div>
            ) : (
                <p className="text-xs text-gray-500">
                    {loading
                        ? "Loading members..."
                        : `${total} members available. Search by name or membership number.`}
                </p>
            )}
        </div>
    );
}