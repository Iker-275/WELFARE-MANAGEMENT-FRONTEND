// import type {
//     NotificationAudience,
//     NotificationAudienceCriterion,
//     NotificationAudienceCriterionType,
//     NotificationAudienceGroup,
//     NotificationAudienceScopeType,
// } from "../../types/NotificationType";

// import {
//     NOTIFICATION_AUDIENCE_CRITERIA,
//     NOTIFICATION_ACCOUNT_STATUSES,
//     NOTIFICATION_MEMBERSHIP_STATUSES,
//     NOTIFICATION_USER_TYPES,
// } from "../../constants/NotificationConstants";

// import OrganizationUserDropdown from
//     "../customDropdowns/OrganizationUserDropdown";

// import OrganizationPositionDropdown from
//     "../customDropdowns/OrganizationPositionDropdown";

// import OrganizationScopeSelector from
//     "../customDropdowns/OrganizationScopeSelector";

// import {
//     NotificationField,
//     notificationInputClass,
//     notificationSecondaryButtonClass,
// } from "../customComponents/NotificationSharedComponents";

// interface Props {
//     value: NotificationAudience;
//     onChange: (value: NotificationAudience) => void;
//     disabled?: boolean;
// }

// function createCriterion(
//     type: NotificationAudienceCriterionType = "USER_IDS",
// ): NotificationAudienceCriterion {
//     if (type === "ORGANIZATION_POSITIONS") {
//         return {
//             type,
//             values: [{
//                 positionId: "",
//                 scopeType: "GLOBAL",
//                 scopeId: null,
//             }],
//         };
//     }

//     return {
//         type,
//         values: [],
//     };
// }

// function createGroup(): NotificationAudienceGroup {
//     return {
//         operator: "AND",
//         criteria: [createCriterion()],
//     };
// }

// export default function NotificationAudienceBuilder({
//     value,
//     onChange,
//     disabled = false,
// }: Props) {
//     const groups =
//         value.mode === "FILTERED" ? value.groups : [];

//     function updateGroups(
//         updated: NotificationAudienceGroup[],
//     ) {
//         onChange({
//             mode: "FILTERED",
//             groupOperator: value.groupOperator ?? "OR",
//             groups: updated,
//         });
//     }

//     function updateGroup(
//         index: number,
//         group: NotificationAudienceGroup,
//     ) {
//         updateGroups(
//             groups.map((item, i) =>
//                 i === index ? group : item,
//             ),
//         );
//     }

//     function updateCriterion(
//         groupIndex: number,
//         criterionIndex: number,
//         criterion: NotificationAudienceCriterion,
//     ) {
//         const group = groups[groupIndex];

//         updateGroup(groupIndex, {
//             ...group,
//             criteria: group.criteria.map((item, i) =>
//                 i === criterionIndex ? criterion : item,
//             ),
//         });
//     }

//     return (
//         <fieldset disabled={disabled} className="space-y-5">
//             <NotificationField label="Recipient targeting" required>
//                 <select
//                     className={notificationInputClass}
//                     value={value.mode}
//                     onChange={(event) =>
//                         onChange(
//                             event.target.value === "ALL"
//                                 ? { mode: "ALL" }
//                                 : {
//                                     mode: "FILTERED",
//                                     groupOperator: "OR",
//                                     groups: [createGroup()],
//                                 },
//                         )
//                     }
//                 >
//                     <option value="FILTERED">
//                         Selected audience
//                     </option>
//                     <option value="ALL">
//                         All eligible users
//                     </option>
//                 </select>
//             </NotificationField>

//             {value.mode === "ALL" ? (
//                 <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-400">
//                     This notification will target all users
//                     eligible under the backend audience rules.
//                     Preview the audience before continuing.
//                 </div>
//             ) : (
//                 <>
//                     {groups.length > 1 && (
//                         <NotificationField label="Combine recipient groups">
//                             <select
//                                 className={notificationInputClass}
//                                 value={value.groupOperator}
//                                 onChange={(event) =>
//                                     onChange({
//                                         ...value,
//                                         groupOperator:
//                                             event.target.value as "AND" | "OR",
//                                     })
//                                 }
//                             >
//                                 <option value="OR">
//                                     Match any group
//                                 </option>
//                                 <option value="AND">
//                                     Match every group
//                                 </option>
//                             </select>
//                         </NotificationField>
//                     )}

//                     {groups.map((group, groupIndex) => (
//                         <div
//                             key={groupIndex}
//                             className="space-y-4 rounded-xl border border-gray-200 p-4 dark:border-gray-800"
//                         >
//                             <div className="flex items-center justify-between gap-3">
//                                 <h4 className="font-medium text-gray-800 dark:text-white">
//                                     Recipient group {groupIndex + 1}
//                                 </h4>

//                                 <button
//                                     type="button"
//                                     disabled={groups.length === 1}
//                                     className="text-sm text-red-500 disabled:opacity-40"
//                                     onClick={() =>
//                                         updateGroups(
//                                             groups.filter(
//                                                 (_, i) => i !== groupIndex,
//                                             ),
//                                         )
//                                     }
//                                 >
//                                     Remove group
//                                 </button>
//                             </div>

//                             <NotificationField label="Group name">
//                                 <input
//                                     className={notificationInputClass}
//                                     value={group.name ?? ""}
//                                     placeholder="Optional group name"
//                                     onChange={(event) =>
//                                         updateGroup(groupIndex, {
//                                             ...group,
//                                             name: event.target.value,
//                                         })
//                                     }
//                                 />
//                             </NotificationField>

//                             <NotificationField label="Match conditions">
//                                 <select
//                                     className={notificationInputClass}
//                                     value={group.operator}
//                                     onChange={(event) =>
//                                         updateGroup(groupIndex, {
//                                             ...group,
//                                             operator:
//                                                 event.target.value as "AND" | "OR",
//                                         })
//                                     }
//                                 >
//                                     <option value="AND">
//                                         All conditions (AND)
//                                     </option>
//                                     <option value="OR">
//                                         Any condition (OR)
//                                     </option>
//                                 </select>
//                             </NotificationField>

//                             {group.criteria.map((criterion, criterionIndex) => (
//                                 <div
//                                     key={`${criterionIndex}-${criterion.type}`}
//                                     className="space-y-3 rounded-lg bg-gray-50 p-4 dark:bg-white/[0.03]"
//                                 >
//                                     <div className="flex items-center justify-between">
//                                         <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
//                                             Condition {criterionIndex + 1}
//                                         </span>

//                                         <button
//                                             type="button"
//                                             disabled={group.criteria.length === 1}
//                                             className="text-sm text-red-500 disabled:opacity-40"
//                                             onClick={() =>
//                                                 updateGroup(groupIndex, {
//                                                     ...group,
//                                                     criteria: group.criteria.filter(
//                                                         (_, i) => i !== criterionIndex,
//                                                     ),
//                                                 })
//                                             }
//                                         >
//                                             Remove
//                                         </button>
//                                     </div>

//                                     <select
//                                         aria-label="Condition type"
//                                         className={notificationInputClass}
//                                         value={criterion.type}
//                                         onChange={(event) =>
//                                             updateCriterion(
//                                                 groupIndex,
//                                                 criterionIndex,
//                                                 createCriterion(
//                                                     event.target.value as NotificationAudienceCriterionType,
//                                                 ),
//                                             )
//                                         }
//                                     >
//                                         {NOTIFICATION_AUDIENCE_CRITERIA.map((option) => (
//                                             <option
//                                                 key={option.value}
//                                                 value={option.value}
//                                             >
//                                                 {option.label}
//                                             </option>
//                                         ))}
//                                     </select>

//                                     {criterion.type === "ORGANIZATION_POSITIONS" ? (
//                                         <>
//                                             {criterion.values.map((target, targetIndex) => {
//                                                 function updateTarget(
//                                                     patch: Partial<typeof target>,
//                                                 ) {
//                                                     if (
//                                                         criterion.type !==
//                                                         "ORGANIZATION_POSITIONS"
//                                                     ) return;

//                                                     updateCriterion(
//                                                         groupIndex,
//                                                         criterionIndex,
//                                                         {
//                                                             ...criterion,
//                                                             values: criterion.values.map(
//                                                                 (item, i) =>
//                                                                     i === targetIndex
//                                                                         ? { ...item, ...patch }
//                                                                         : item,
//                                                             ),
//                                                         },
//                                                     );
//                                                 }

//                                                 return (
//                                                     <div
//                                                         key={targetIndex}
//                                                         className="space-y-3 rounded-lg border border-gray-200 p-3 dark:border-gray-700"
//                                                     >
//                                                         <OrganizationPositionDropdown
//                                                             value={target.positionId}
//                                                             onChange={(positionId) =>
//                                                                 updateTarget({ positionId })
//                                                             }
//                                                             disabled={disabled}
//                                                             activeOnly
//                                                         />

//                                                         <OrganizationScopeSelector
//                                                             scopeType={target.scopeType}
//                                                             scopeId={target.scopeId ?? ""}
//                                                             onScopeTypeChange={(scopeType) =>
//                                                                 updateTarget({
//                                                                     scopeType:
//                                                                         scopeType as NotificationAudienceScopeType,
//                                                                     scopeId: null,
//                                                                 })
//                                                             }
//                                                             onScopeIdChange={(scopeId) =>
//                                                                 updateTarget({
//                                                                     scopeId: scopeId || null,
//                                                                 })
//                                                             }
//                                                             disabled={disabled}
//                                                         />

//                                                         <button
//                                                             type="button"
//                                                             className="text-sm text-red-500"
//                                                             disabled={criterion.values.length === 1}
//                                                             onClick={() =>
//                                                                 updateCriterion(
//                                                                     groupIndex,
//                                                                     criterionIndex,
//                                                                     {
//                                                                         ...criterion,
//                                                                         values: criterion.values.filter(
//                                                                             (_, i) => i !== targetIndex,
//                                                                         ),
//                                                                     },
//                                                                 )
//                                                             }
//                                                         >
//                                                             Remove position
//                                                         </button>
//                                                     </div>
//                                                 );
//                                             })}

//                                             <button
//                                                 type="button"
//                                                 className={notificationSecondaryButtonClass}
//                                                 onClick={() =>
//                                                     updateCriterion(
//                                                         groupIndex,
//                                                         criterionIndex,
//                                                         {
//                                                             ...criterion,
//                                                             values: [
//                                                                 ...criterion.values,
//                                                                 {
//                                                                     positionId: "",
//                                                                     scopeType: "GLOBAL",
//                                                                     scopeId: null,
//                                                                 },
//                                                             ],
//                                                         },
//                                                     )
//                                                 }
//                                             >
//                                                 + Add position
//                                             </button>
//                                         </>
//                                     ) : (
//                                         <CriterionValues
//                                             criterion={criterion}
//                                             disabled={disabled}
//                                             onChange={(values) =>
//                                                 updateCriterion(
//                                                     groupIndex,
//                                                     criterionIndex,
//                                                     {
//                                                         ...criterion,
//                                                         values,
//                                                     },
//                                                 )
//                                             }
//                                         />
//                                     )}
//                                 </div>
//                             ))}

//                             <button
//                                 type="button"
//                                 className={notificationSecondaryButtonClass}
//                                 onClick={() =>
//                                     updateGroup(groupIndex, {
//                                         ...group,
//                                         criteria: [
//                                             ...group.criteria,
//                                             createCriterion(),
//                                         ],
//                                     })
//                                 }
//                             >
//                                 + Add condition
//                             </button>
//                         </div>
//                     ))}

//                     <button
//                         type="button"
//                         className={notificationSecondaryButtonClass}
//                         onClick={() =>
//                             updateGroups([...groups, createGroup()])
//                         }
//                     >
//                         + Add recipient group
//                     </button>
//                 </>
//             )}
//         </fieldset>
//     );
// }

// function CriterionValues({
//     criterion,
//     onChange,
//     disabled,
// }: {
//     criterion: Exclude<
//         NotificationAudienceCriterion,
//         { type: "ORGANIZATION_POSITIONS" }
//     >;
//     onChange: (values: string[]) => void;
//     disabled: boolean;
// }) {
//     const options =
//         criterion.type === "ACCOUNT_STATUSES"
//             ? NOTIFICATION_ACCOUNT_STATUSES
//             : criterion.type === "MEMBERSHIP_STATUSES"
//                 ? NOTIFICATION_MEMBERSHIP_STATUSES
//                 : criterion.type === "USER_TYPES"
//                     ? NOTIFICATION_USER_TYPES
//                     : null;

//     function toggle(value: string) {
//         onChange(
//             criterion.values.includes(value)
//                 ? criterion.values.filter((item) => item !== value)
//                 : [...criterion.values, value],
//         );
//     }

//     if (options) {
//         return (
//             <div className="flex flex-wrap gap-4">
//                 {options.map((option) => (
//                     <label
//                         key={option}
//                         className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300"
//                     >
//                         <input
//                             type="checkbox"
//                             disabled={disabled}
//                             checked={criterion.values.includes(option)}
//                             onChange={() => toggle(option)}
//                         />
//                         {option}
//                     </label>
//                 ))}
//             </div>
//         );
//     }

//     if (criterion.type === "USER_IDS") {
//         return (
//             <div className="space-y-3">
//                 <OrganizationUserDropdown
//                     value=""
//                     disabled={disabled}
//                     activeOnly
//                     onChange={(userId) => {
//                         if (
//                             userId &&
//                             !criterion.values.includes(userId)
//                         ) {
//                             onChange([...criterion.values, userId]);
//                         }
//                     }}
//                 />

//                 {criterion.values.map((userId) => (
//                     <div
//                         key={userId}
//                         className="flex items-center justify-between gap-2 rounded-lg border border-gray-200 p-2 text-xs dark:border-gray-700 dark:text-gray-300"
//                     >
//                         <span className="break-all">{userId}</span>

//                         <button
//                             type="button"
//                             className="text-red-500"
//                             onClick={() => toggle(userId)}
//                         >
//                             Remove
//                         </button>
//                     </div>
//                 ))}
//             </div>
//         );
//     }

//     return (
//         <div className="space-y-2">
//             {criterion.values.map((item, index) => (
//                 <div key={index} className="flex gap-2">
//                     <input
//                         className={notificationInputClass}
//                         value={item}
//                         placeholder="Record ID"
//                         onChange={(event) =>
//                             onChange(
//                                 criterion.values.map((current, i) =>
//                                     i === index
//                                         ? event.target.value
//                                         : current,
//                                 ),
//                             )
//                         }
//                     />

//                     <button
//                         type="button"
//                         className="text-sm text-red-500"
//                         onClick={() =>
//                             onChange(
//                                 criterion.values.filter((_, i) => i !== index),
//                             )
//                         }
//                     >
//                         Remove
//                     </button>
//                 </div>
//             ))}

//             <button
//                 type="button"
//                 className={notificationSecondaryButtonClass}
//                 onClick={() => onChange([...criterion.values, ""])}
//             >
//                 + Add record ID
//             </button>
//         </div>
//     );
// }

import type {
    NotificationAudience,
    NotificationAudienceCriterion,
    NotificationAudienceCriterionType,
    NotificationAudienceGroup,
    NotificationAudienceScopeType,
} from "../../types/NotificationType";

import {
    NOTIFICATION_AUDIENCE_CRITERIA,
    NOTIFICATION_ACCOUNT_STATUSES,
    NOTIFICATION_MEMBERSHIP_STATUSES,
    NOTIFICATION_USER_TYPES,
} from "../../constants/NotificationConstants";

import OrganizationUserDropdown from
    "../customDropdowns/OrganizationUserDropdown";

import OrganizationPositionDropdown from
    "../customDropdowns/OrganizationPositionDropdown";

import OrganizationScopeSelector from
    "../customDropdowns/OrganizationScopeSelector";

import NotificationAudienceRoleDropdown from
    "../customDropdowns/NotificationAudienceRoleDropdown";

import NotificationAudienceRegionDropdown from
    "../customDropdowns/NotificationAudienceRegionDropdown";

import NotificationAudienceMemberDropdown from
    "../customDropdowns/NotificationAudienceMemberDropdown";

import NotificationAudienceUnavailableDropdown from
    "../customDropdowns/NotificationAudienceUnavailableDropdown";

import {
    NotificationField,
    notificationInputClass,
    notificationSecondaryButtonClass,
} from "../customComponents/NotificationSharedComponents";

interface Props {
    value: NotificationAudience;
    onChange: (value: NotificationAudience) => void;
    disabled?: boolean;
}

const UNAVAILABLE_CRITERIA = new Set<
    NotificationAudienceCriterionType
>([
    "BRANCH_IDS",
    "CHAPTER_IDS",
    "COUNTY_IDS",
    "GROUP_IDS",
]);

function createCriterion(
    type: NotificationAudienceCriterionType = "USER_IDS",
): NotificationAudienceCriterion {
    if (type === "ORGANIZATION_POSITIONS") {
        return {
            type,
            values: [
                {
                    positionId: "",
                    scopeType: "GLOBAL",
                    scopeId: null,
                },
            ],
        };
    }

    return {
        type,
        values: [],
    };
}

function createGroup(): NotificationAudienceGroup {
    return {
        operator: "AND",
        criteria: [createCriterion()],
    };
}

export default function NotificationAudienceBuilder({
    value,
    onChange,
    disabled = false,
}: Props) {
    const groups =
        value.mode === "FILTERED" ? value.groups : [];

    function updateGroups(
        updated: NotificationAudienceGroup[],
    ) {
        onChange({
            mode: "FILTERED",
            groupOperator: value.groupOperator ?? "OR",
            groups: updated,
        });
    }

    function updateGroup(
        index: number,
        group: NotificationAudienceGroup,
    ) {
        updateGroups(
            groups.map((item, i) =>
                i === index ? group : item,
            ),
        );
    }

    function updateCriterion(
        groupIndex: number,
        criterionIndex: number,
        criterion: NotificationAudienceCriterion,
    ) {
        const group = groups[groupIndex];

        updateGroup(groupIndex, {
            ...group,
            criteria: group.criteria.map((item, i) =>
                i === criterionIndex ? criterion : item,
            ),
        });
    }

    return (
        <fieldset
            disabled={disabled}
            className="space-y-5"
        >
            {/* RECIPIENT TARGETING MODE */}

            <NotificationField
                label="Recipient targeting"
                required
            >
                <select
                    className={notificationInputClass}
                    value={value.mode}
                    onChange={(event) =>
                        onChange(
                            event.target.value === "ALL"
                                ? { mode: "ALL" }
                                : {
                                    mode: "FILTERED",
                                    groupOperator: "OR",
                                    groups: [createGroup()],
                                },
                        )
                    }
                >
                    <option value="FILTERED">
                        Selected audience
                    </option>

                    <option value="ALL">
                        All eligible users
                    </option>
                </select>
            </NotificationField>

            {value.mode === "ALL" ? (
                <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-400">
                    This notification will target all users
                    eligible under the backend audience rules.
                    Preview the audience before continuing.
                </div>
            ) : (
                <>
                    {/* GROUP COMBINATION OPERATOR */}

                    {groups.length > 1 && (
                        <NotificationField
                            label="Combine recipient groups"
                        >
                            <select
                                className={notificationInputClass}
                                value={value.groupOperator}
                                onChange={(event) =>
                                    onChange({
                                        ...value,
                                        groupOperator:
                                            event.target.value as
                                            "AND" | "OR",
                                    })
                                }
                            >
                                <option value="OR">
                                    Match any group
                                </option>

                                <option value="AND">
                                    Match every group
                                </option>
                            </select>
                        </NotificationField>
                    )}

                    {/* RECIPIENT GROUPS */}

                    {groups.map((group, groupIndex) => (
                        <div
                            key={groupIndex}
                            className="space-y-4 rounded-xl border border-gray-200 p-4 dark:border-gray-800"
                        >
                            <div className="flex items-center justify-between gap-3">
                                <h4 className="font-medium text-gray-800 dark:text-white">
                                    Recipient group {groupIndex + 1}
                                </h4>

                                <button
                                    type="button"
                                    disabled={groups.length === 1}
                                    className="text-sm text-red-500 disabled:opacity-40"
                                    onClick={() =>
                                        updateGroups(
                                            groups.filter(
                                                (_, i) =>
                                                    i !== groupIndex,
                                            ),
                                        )
                                    }
                                >
                                    Remove group
                                </button>
                            </div>

                            {/* GROUP NAME */}

                            <NotificationField label="Group name">
                                <input
                                    className={notificationInputClass}
                                    value={group.name ?? ""}
                                    placeholder="Optional group name"
                                    onChange={(event) =>
                                        updateGroup(groupIndex, {
                                            ...group,
                                            name: event.target.value,
                                        })
                                    }
                                />
                            </NotificationField>

                            {/* GROUP CONDITION OPERATOR */}

                            <NotificationField label="Match conditions">
                                <select
                                    className={notificationInputClass}
                                    value={group.operator}
                                    onChange={(event) =>
                                        updateGroup(groupIndex, {
                                            ...group,
                                            operator:
                                                event.target.value as
                                                "AND" | "OR",
                                        })
                                    }
                                >
                                    <option value="AND">
                                        All conditions (AND)
                                    </option>

                                    <option value="OR">
                                        Any condition (OR)
                                    </option>
                                </select>
                            </NotificationField>

                            {/* GROUP CRITERIA */}

                            {group.criteria.map(
                                (criterion, criterionIndex) => (
                                    <div
                                        key={`${criterionIndex}-${criterion.type}`}
                                        className="space-y-3 rounded-lg bg-gray-50 p-4 dark:bg-white/[0.03]"
                                    >
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                                Condition {criterionIndex + 1}
                                            </span>

                                            <button
                                                type="button"
                                                disabled={
                                                    group.criteria.length === 1
                                                }
                                                className="text-sm text-red-500 disabled:opacity-40"
                                                onClick={() =>
                                                    updateGroup(
                                                        groupIndex,
                                                        {
                                                            ...group,
                                                            criteria:
                                                                group.criteria.filter(
                                                                    (_, i) =>
                                                                        i !==
                                                                        criterionIndex,
                                                                ),
                                                        },
                                                    )
                                                }
                                            >
                                                Remove
                                            </button>
                                        </div>

                                        {/* CONDITION TYPE */}

                                        <select
                                            aria-label="Condition type"
                                            className={notificationInputClass}
                                            value={criterion.type}
                                            onChange={(event) =>
                                                updateCriterion(
                                                    groupIndex,
                                                    criterionIndex,
                                                    createCriterion(
                                                        event.target.value as
                                                        NotificationAudienceCriterionType,
                                                    ),
                                                )
                                            }
                                        >
                                            {NOTIFICATION_AUDIENCE_CRITERIA.map(
                                                (option) => (
                                                    <option
                                                        key={option.value}
                                                        value={option.value}
                                                    >
                                                        {option.label}
                                                        {UNAVAILABLE_CRITERIA.has(
                                                            option.value as
                                                            NotificationAudienceCriterionType,
                                                        )
                                                            ? " (Unavailable)"
                                                            : ""}
                                                    </option>
                                                ),
                                            )}
                                        </select>

                                        {/* ORGANIZATION POSITIONS */}

                                        {criterion.type ===
                                            "ORGANIZATION_POSITIONS" ? (
                                            <>
                                                {criterion.values.map(
                                                    (target, targetIndex) => {
                                                        function updateTarget(
                                                            patch: Partial<
                                                                typeof target
                                                            >,
                                                        ) {
                                                            if (
                                                                criterion.type !==
                                                                "ORGANIZATION_POSITIONS"
                                                            ) {
                                                                return;
                                                            }

                                                            updateCriterion(
                                                                groupIndex,
                                                                criterionIndex,
                                                                {
                                                                    ...criterion,
                                                                    values:
                                                                        criterion.values.map(
                                                                            (item, i) =>
                                                                                i ===
                                                                                    targetIndex
                                                                                    ? {
                                                                                        ...item,
                                                                                        ...patch,
                                                                                    }
                                                                                    : item,
                                                                        ),
                                                                },
                                                            );
                                                        }

                                                        return (
                                                            <div
                                                                key={targetIndex}
                                                                className="space-y-3 rounded-lg border border-gray-200 p-3 dark:border-gray-700"
                                                            >
                                                                <OrganizationPositionDropdown
                                                                    value={
                                                                        target.positionId
                                                                    }
                                                                    onChange={(
                                                                        positionId,
                                                                    ) =>
                                                                        updateTarget({
                                                                            positionId,
                                                                        })
                                                                    }
                                                                    disabled={
                                                                        disabled
                                                                    }
                                                                    activeOnly
                                                                    required
                                                                />



                                                                <OrganizationScopeSelector
                                                                    scopeType={target.scopeType}
                                                                    scopeId={target.scopeId ?? ""}
                                                                    onScopeTypeChange={(scopeType) =>
                                                                        updateTarget({
                                                                            scopeType:
                                                                                scopeType as NotificationAudienceScopeType,
                                                                            scopeId: null,
                                                                        })
                                                                    }
                                                                    onScopeIdChange={(scopeId) =>
                                                                        updateTarget({
                                                                            scopeId: scopeId || null,
                                                                        })
                                                                    }
                                                                    disabled={disabled}
                                                                />

                                                                <button
                                                                    type="button"
                                                                    className="text-sm text-red-500 disabled:opacity-40"
                                                                    disabled={
                                                                        criterion
                                                                            .values
                                                                            .length === 1
                                                                    }
                                                                    onClick={() =>
                                                                        updateCriterion(
                                                                            groupIndex,
                                                                            criterionIndex,
                                                                            {
                                                                                ...criterion,
                                                                                values:
                                                                                    criterion.values.filter(
                                                                                        (_, i) =>
                                                                                            i !==
                                                                                            targetIndex,
                                                                                    ),
                                                                            },
                                                                        )
                                                                    }
                                                                >
                                                                    Remove position
                                                                </button>
                                                            </div>
                                                        );
                                                    },
                                                )}

                                                <button
                                                    type="button"
                                                    className={
                                                        notificationSecondaryButtonClass
                                                    }
                                                    onClick={() =>
                                                        updateCriterion(
                                                            groupIndex,
                                                            criterionIndex,
                                                            {
                                                                ...criterion,
                                                                values: [
                                                                    ...criterion.values,
                                                                    {
                                                                        positionId:
                                                                            "",
                                                                        scopeType:
                                                                            "GLOBAL",
                                                                        scopeId:
                                                                            null,
                                                                    },
                                                                ],
                                                            },
                                                        )
                                                    }
                                                >
                                                    + Add position
                                                </button>
                                            </>
                                        ) : (
                                            <CriterionValues
                                                criterion={criterion}
                                                disabled={disabled}
                                                onChange={(values) =>
                                                    updateCriterion(
                                                        groupIndex,
                                                        criterionIndex,
                                                        {
                                                            ...criterion,
                                                            values: Array.from(
                                                                new Set(
                                                                    values.filter(
                                                                        Boolean,
                                                                    ),
                                                                ),
                                                            ),
                                                        },
                                                    )
                                                }
                                            />
                                        )}
                                    </div>
                                ),
                            )}

                            <button
                                type="button"
                                className={notificationSecondaryButtonClass}
                                onClick={() =>
                                    updateGroup(groupIndex, {
                                        ...group,
                                        criteria: [
                                            ...group.criteria,
                                            createCriterion(),
                                        ],
                                    })
                                }
                            >
                                + Add condition
                            </button>
                        </div>
                    ))}

                    <button
                        type="button"
                        className={notificationSecondaryButtonClass}
                        onClick={() =>
                            updateGroups([
                                ...groups,
                                createGroup(),
                            ])
                        }
                    >
                        + Add recipient group
                    </button>
                </>
            )}
        </fieldset>
    );
}

// ======================================================
// CRITERION VALUES
// ======================================================

interface CriterionValuesProps {
    criterion: Exclude<
        NotificationAudienceCriterion,
        { type: "ORGANIZATION_POSITIONS" }
    >;

    onChange: (values: string[]) => void;
    disabled: boolean;
}

function CriterionValues({
    criterion,
    onChange,
    disabled,
}: CriterionValuesProps) {
    const options =
        criterion.type === "ACCOUNT_STATUSES"
            ? NOTIFICATION_ACCOUNT_STATUSES
            : criterion.type === "MEMBERSHIP_STATUSES"
                ? NOTIFICATION_MEMBERSHIP_STATUSES
                : criterion.type === "USER_TYPES"
                    ? NOTIFICATION_USER_TYPES
                    : null;

    function toggle(value: string) {
        onChange(
            criterion.values.includes(value)
                ? criterion.values.filter(
                    (item) => item !== value,
                )
                : [...criterion.values, value],
        );
    }

    // ==================================================
    // ENUM-BASED CRITERIA
    // ==================================================

    if (options) {
        return (
            <div className="flex flex-wrap gap-4">
                {options.map((option) => (
                    <label
                        key={option}
                        className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300"
                    >
                        <input
                            type="checkbox"
                            disabled={disabled}
                            checked={criterion.values.includes(
                                option,
                            )}
                            onChange={() => toggle(option)}
                        />

                        {option.replace(/_/g, " ")}
                    </label>
                ))}
            </div>
        );
    }

    // ==================================================
    // USERS
    // ==================================================

    if (criterion.type === "USER_IDS") {
        return (
            <div className="space-y-3">
                <OrganizationUserDropdown
                    value=""
                    disabled={disabled}
                    activeOnly
                    onChange={(userId) => {
                        if (
                            userId &&
                            !criterion.values.includes(userId)
                        ) {
                            onChange([
                                ...criterion.values,
                                userId,
                            ]);
                        }
                    }}
                />

                {criterion.values.map((userId) => (
                    <div
                        key={userId}
                        className="flex items-center justify-between gap-2 rounded-lg border border-gray-200 p-2 dark:border-gray-700"
                    >
                        <div className="min-w-0 flex-1">
                            <OrganizationUserDropdown
                                value={userId}
                                disabled
                                activeOnly={false}
                                onChange={() => undefined}
                            />
                        </div>

                        <button
                            type="button"
                            disabled={disabled}
                            className="text-xs text-red-500"
                            onClick={() => toggle(userId)}
                        >
                            Remove
                        </button>
                    </div>
                ))}

                {criterion.values.length > 0 && (
                    <button
                        type="button"
                        disabled={disabled}
                        className="text-xs text-red-500"
                        onClick={() => onChange([])}
                    >
                        Clear selection
                    </button>
                )}
            </div>
        );
    }

    // ==================================================
    // MEMBERS
    // ==================================================

    if (criterion.type === "MEMBER_IDS") {
        return (
            <NotificationAudienceMemberDropdown
                values={criterion.values}
                onChange={onChange}
                disabled={disabled}
            />
        );
    }

    // ==================================================
    // ROLES
    // ==================================================

    if (criterion.type === "ROLE_IDS") {
        return (
            <NotificationAudienceRoleDropdown
                values={criterion.values}
                onChange={onChange}
                disabled={disabled}
            />
        );
    }

    // ==================================================
    // REGIONS
    // ==================================================

    if (criterion.type === "REGION_IDS") {
        return (
            <NotificationAudienceRegionDropdown
                values={criterion.values}
                onChange={onChange}
                disabled={disabled}
            />
        );
    }

    // ==================================================
    // BRANCHES
    // ==================================================

    if (criterion.type === "BRANCH_IDS") {
        return (
            <NotificationAudienceUnavailableDropdown
                label="Branches"
                values={criterion.values}
                onChange={onChange}
                disabled={disabled}
            />
        );
    }

    // ==================================================
    // CHAPTERS
    // ==================================================

    if (criterion.type === "CHAPTER_IDS") {
        return (
            <NotificationAudienceUnavailableDropdown
                label="Chapters"
                values={criterion.values}
                onChange={onChange}
                disabled={disabled}
            />
        );
    }

    // ==================================================
    // COUNTIES
    // ==================================================

    if (criterion.type === "COUNTY_IDS") {
        return (
            <NotificationAudienceUnavailableDropdown
                label="Counties"
                values={criterion.values}
                onChange={onChange}
                disabled={disabled}
            />
        );
    }

    // ==================================================
    // GROUPS
    // ==================================================

    if (criterion.type === "GROUP_IDS") {
        return (
            <NotificationAudienceUnavailableDropdown
                label="Groups"
                values={criterion.values}
                onChange={onChange}
                disabled={disabled}
            />
        );
    }

    // ==================================================
    // UNSUPPORTED CRITERION
    // ==================================================

    return (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-400">
            This recipient condition is not currently supported.
            Select another condition.
        </div>
    );
}