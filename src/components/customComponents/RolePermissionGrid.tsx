// import {
//   useMemo,
//   useState,
// } from "react";

// import type {
//   Permission,
// } from "../../types/RoleType";

// // ======================================================
// // TYPES
// // ======================================================

// interface RolePermissionGridProps {
//   permissions: Permission[];

//   selectedPermissions: string[];

//   onChange: (
//     permissionIds: string[],
//   ) => void;

//   disabled?: boolean;
// }

// type PermissionFilter =
//   | "ALL"
//   | "SELECTED"
//   | "UNSELECTED";

// interface PermissionGroup {
//   key: string;

//   title: string;

//   description: string;

//   permissions: Permission[];
// }

// // ======================================================
// // GROUP DEFINITIONS
// // ======================================================

// function createPermissionGroups(
//   permissions: Permission[],
// ): PermissionGroup[] {
//   const administrative: Permission[] = [];

//   const personal: Permission[] = [];

//   const operations: Permission[] = [];

//   for (const permission of permissions) {
//     if (
//       permission.slug.startsWith(
//         "module.self.",
//       )
//     ) {
//       personal.push(permission);

//     } else if (
//       permission.slug.startsWith(
//         "module.",
//       )
//     ) {
//       administrative.push(permission);

//     } else {
//       operations.push(permission);
//     }
//   }

//   function sort(
//     items: Permission[],
//   ): Permission[] {
//     return [...items].sort(
//       (first, second) =>
//         first.name.localeCompare(
//           second.name,
//         ),
//     );
//   }

//   return [
//     {
//       key: "ADMINISTRATIVE",

//       title: "Management workspaces",

//       description:
//         "Controls which administrative modules " +
//         "are available in the application sidebar.",

//       permissions:
//         sort(administrative),
//     },

//     {
//       key: "PERSONAL",

//       title: "Personal workspaces",

//       description:
//         "Controls access to personal member " +
//         "features and assigned responsibilities.",

//       permissions:
//         sort(personal),
//     },

//     {
//       key: "OPERATIONS",

//       title: "Operation permissions",

//       description:
//         "Controls individual actions such as " +
//         "viewing, creating, updating, approving " +
//         "and deleting records.",

//       permissions:
//         sort(operations),
//     },
//   ];
// }

// // ======================================================
// // COMPONENT
// // ======================================================

// export default function RolePermissionGrid({
//   permissions,

//   selectedPermissions,

//   onChange,

//   disabled = false,
// }: RolePermissionGridProps) {

//   const [search, setSearch] =
//     useState("");

//   const [filter, setFilter] =
//     useState<PermissionFilter>(
//       "ALL",
//     );

//   const [
//     collapsedGroups,
//     setCollapsedGroups,
//   ] = useState<Set<string>>(
//     new Set(),
//   );

//   // ==================================================
//   // SELECTED PERMISSIONS
//   // ==================================================

//   const selected =
//     useMemo(
//       () =>
//         new Set(
//           selectedPermissions,
//         ),

//       [selectedPermissions],
//     );

//   const groups =
//     useMemo(
//       () =>
//         createPermissionGroups(
//           permissions,
//         ),

//       [permissions],
//     );

//   const selectedCount =
//     permissions.filter(
//       (permission) =>
//         selected.has(
//           permission.id,
//         ),
//     ).length;

//   // ==================================================
//   // SEARCH AND FILTER
//   // ==================================================

//   const visibleGroups =
//     useMemo(() => {
//       const query =
//         search.trim().toLowerCase();

//       return groups.map(
//         (group) => ({
//           ...group,

//           permissions:
//             group.permissions.filter(
//               (permission) => {
//                 const isSelected =
//                   selected.has(
//                     permission.id,
//                   );

//                 if (
//                   filter === "SELECTED" &&
//                   !isSelected
//                 ) {
//                   return false;
//                 }

//                 if (
//                   filter === "UNSELECTED" &&
//                   isSelected
//                 ) {
//                   return false;
//                 }

//                 if (!query) {
//                   return true;
//                 }

//                 const searchable = [
//                   permission.name,

//                   permission.slug,

//                   permission.description ?? "",
//                 ]
//                   .join(" ")
//                   .toLowerCase();

//                 return searchable.includes(
//                   query,
//                 );
//               },
//             ),
//         }),
//       ).filter(
//         (group) =>
//           group.permissions.length > 0,
//       );

//     }, [
//       groups,
//       search,
//       filter,
//       selected,
//     ]);

//   const visibleCount =
//     visibleGroups.reduce(
//       (total, group) =>
//         total +
//         group.permissions.length,

//       0,
//     );

//   // ==================================================
//   // TOGGLE INDIVIDUAL PERMISSION
//   // ==================================================

//   function togglePermission(
//     permissionId: string,
//   ) {
//     if (disabled) {
//       return;
//     }

//     const next =
//       new Set(selected);

//     if (next.has(permissionId)) {
//       next.delete(permissionId);

//     } else {
//       next.add(permissionId);
//     }

//     onChange([...next]);
//   }

//   // ==================================================
//   // BULK SELECTION
//   // ==================================================

//   function updateSelection(
//     items: Permission[],

//     shouldSelect: boolean,
//   ) {
//     if (disabled) {
//       return;
//     }

//     const next =
//       new Set(selected);

//     for (const permission of items) {
//       if (shouldSelect) {
//         next.add(permission.id);

//       } else {
//         next.delete(permission.id);
//       }
//     }

//     onChange([...next]);
//   }

//   // ==================================================
//   // COLLAPSE GROUP
//   // ==================================================

//   function toggleGroup(
//     key: string,
//   ) {
//     setCollapsedGroups(
//       (previous) => {
//         const next =
//           new Set(previous);

//         if (next.has(key)) {
//           next.delete(key);

//         } else {
//           next.add(key);
//         }

//         return next;
//       },
//     );
//   }

//   // ==================================================
//   // EMPTY CATALOGUE
//   // ==================================================

//   if (permissions.length === 0) {
//     return (
//       <div className="
//                 rounded-xl border
//                 border-gray-200 p-6
//                 text-center text-sm
//                 text-gray-500
//                 dark:border-gray-800
//                 dark:text-gray-400
//             ">
//         No permissions available.
//       </div>
//     );
//   }

//   // ==================================================
//   // RENDER
//   // ==================================================

//   return (
//     <div className="space-y-6">

//       {/* SUMMARY */}

//       <div className="
//                 rounded-xl border
//                 border-gray-200 p-4
//                 dark:border-gray-800
//             ">
//         <div className="
//                     flex flex-wrap
//                     items-center
//                     justify-between gap-3
//                 ">
//           <div>
//             <h3 className="
//                             text-base font-semibold
//                             text-gray-800
//                             dark:text-white
//                         ">
//               Permission configuration
//             </h3>

//             <p className="
//                             mt-1 text-sm
//                             text-gray-500
//                             dark:text-gray-400
//                         ">
//               {selectedCount} of{" "}
//               {permissions.length}{" "}
//               permissions selected
//             </p>
//           </div>

//           <span className="
//                         rounded-full
//                         bg-brand-50 px-3 py-1
//                         text-sm font-medium
//                         text-brand-600
//                         dark:bg-brand-500/10
//                         dark:text-brand-400
//                     ">
//             {Math.round(
//               selectedCount /
//               permissions.length *
//               100,
//             )}%
//           </span>
//         </div>

//         <div className="
//                     mt-4 h-2 overflow-hidden
//                     rounded-full bg-gray-100
//                     dark:bg-gray-800
//                 ">
//           <div
//             className="
//                             h-full rounded-full
//                             bg-brand-500
//                             transition-all
//                         "

//             style={{
//               width:
//                 `${selectedCount /
//                 permissions.length *
//                 100
//                 }%`,
//             }}
//           />
//         </div>
//       </div>

//       {/* SEARCH AND FILTERS */}

//       <div className="
//                 flex flex-col gap-3
//                 sm:flex-row
//             ">
//         <input
//           type="search"

//           value={search}

//           onChange={(event) =>
//             setSearch(
//               event.target.value,
//             )
//           }

//           placeholder="
//                         Search permissions...
//                     "

//           aria-label="Search permissions"

//           className="
//                         h-11 flex-1 rounded-lg
//                         border border-gray-300
//                         bg-transparent px-4
//                         text-sm text-gray-800
//                         outline-none
//                         focus:border-brand-500
//                         dark:border-gray-700
//                         dark:text-white
//                     "
//         />

//         <select
//           value={filter}

//           aria-label="Filter permissions"


//           onChange={(event) =>
//             setFilter(event.target.value as PermissionFilter)
//           }

//           className="
//                         h-11 rounded-lg
//                         border border-gray-300
//                         bg-white px-3
//                         text-sm text-gray-700
//                         dark:border-gray-700
//                         dark:bg-gray-900
//                         dark:text-gray-200
//                     "
//         >
//           <option value="ALL">
//             All permissions
//           </option>

//           <option value="SELECTED">
//             Selected permissions
//           </option>

//           <option value="UNSELECTED">
//             Unselected permissions
//           </option>
//         </select>
//       </div>

//       {/* SEARCH RESULT SUMMARY */}

//       <div className="
//                 flex flex-wrap
//                 items-center
//                 justify-between gap-2
//             ">
//         <p className="
//                     text-sm text-gray-500
//                     dark:text-gray-400
//                 ">
//           Showing {visibleCount} permissions
//         </p>

//         {(search || filter !== "ALL") && (
//           <button
//             type="button"

//             onClick={() => {
//               setSearch("");
//               setFilter("ALL");
//             }}

//             className="
//                             text-sm font-medium
//                             text-brand-600
//                             hover:underline
//                             dark:text-brand-400
//                         "
//           >
//             Clear filters
//           </button>
//         )}
//       </div>

//       {/* PERMISSION GROUPS */}

//       {visibleGroups.map((group) => {
//         const collapsed =
//           collapsedGroups.has(
//             group.key,
//           );

//         const groupSelected =
//           group.permissions.filter(
//             (permission) =>
//               selected.has(
//                 permission.id,
//               ),
//           ).length;

//         const allSelected =
//           groupSelected ===
//           group.permissions.length;

//         return (
//           <section
//             key={group.key}

//             className="
//                             overflow-hidden
//                             rounded-xl border
//                             border-gray-200
//                             dark:border-gray-800
//                         "
//           >
//             {/* GROUP HEADER */}

//             <div className="
//                             border-b
//                             border-gray-200
//                             bg-gray-50 p-4
//                             dark:border-gray-800
//                             dark:bg-white/[0.03]
//                         ">
//               <div className="
//                                 flex flex-wrap
//                                 items-start
//                                 justify-between gap-3
//                             ">
//                 <button
//                   type="button"

//                   aria-expanded={
//                     !collapsed
//                   }

//                   onClick={() =>
//                     toggleGroup(
//                       group.key,
//                     )
//                   }

//                   className="
//                                         flex flex-1
//                                         items-start gap-3
//                                         text-left
//                                     "
//                 >
//                   <span className="
//                                         mt-0.5
//                                         text-gray-500
//                                     ">
//                     {collapsed
//                       ? "▸"
//                       : "▾"}
//                   </span>

//                   <div>
//                     <h4 className="
//                                             font-semibold
//                                             text-gray-800
//                                             dark:text-white
//                                         ">
//                       {group.title}
//                     </h4>

//                     <p className="
//                                             mt-1 text-xs
//                                             leading-5
//                                             text-gray-500
//                                             dark:text-gray-400
//                                         ">
//                       {group.description}
//                     </p>

//                     <p className="
//                                             mt-2 text-xs
//                                             font-medium
//                                             text-brand-600
//                                             dark:text-brand-400
//                                         ">
//                       {groupSelected}
//                       {" / "}
//                       {group.permissions.length}
//                       {" selected"}
//                     </p>
//                   </div>
//                 </button>

//                 <button
//                   type="button"

//                   disabled={disabled}

//                   onClick={() =>
//                     updateSelection(
//                       group.permissions,

//                       !allSelected,
//                     )
//                   }

//                   className="
//                                         rounded-lg border
//                                         border-gray-300
//                                         px-3 py-2 text-xs
//                                         font-medium
//                                         text-gray-700
//                                         hover:bg-gray-100
//                                         disabled:opacity-50
//                                         dark:border-gray-700
//                                         dark:text-gray-200
//                                         dark:hover:bg-gray-800
//                                     "
//                 >
//                   {allSelected
//                     ? "Clear shown"
//                     : "Select shown"}
//                 </button>
//               </div>
//             </div>

//             {/* GROUP PERMISSIONS */}

//             {!collapsed && (
//               <div className="
//                                 grid grid-cols-1
//                                 gap-3 p-4
//                                 md:grid-cols-2
//                                 xl:grid-cols-3
//                             ">
//                 {group.permissions.map(
//                   (permission) => {
//                     const isSelected =
//                       selected.has(
//                         permission.id,
//                       );

//                     return (
//                       <label
//                         key={
//                           permission.id
//                         }

//                         className={`
//                                                     flex items-start
//                                                     gap-3 rounded-xl
//                                                     border p-4
//                                                     transition

//                                                     ${disabled
//                             ? "cursor-not-allowed opacity-60"
//                             : "cursor-pointer"
//                           }

//                                                     ${isSelected
//                             ? "border-brand-500 bg-brand-50 dark:bg-brand-500/10"
//                             : "border-gray-200 bg-white hover:border-gray-300 dark:border-gray-800 dark:bg-gray-900"
//                           }
//                                                 `}
//                       >
//                         <input
//                           type="checkbox"

//                           disabled={
//                             disabled
//                           }

//                           checked={
//                             isSelected
//                           }

//                           onChange={() =>
//                             togglePermission(
//                               permission.id,
//                             )
//                           }

//                           className="
//                                                         mt-1 h-4 w-4
//                                                         shrink-0
//                                                         accent-brand-500
//                                                     "
//                         />

//                         <div className="
//                                                     min-w-0
//                                                 ">
//                           <p className="
//                                                         break-words
//                                                         text-sm
//                                                         font-medium
//                                                         text-gray-900
//                                                         dark:text-white
//                                                     ">
//                             {permission.name}
//                           </p>

//                           {permission.description && (
//                             <p className="
//                                                             mt-1 text-xs
//                                                             leading-5
//                                                             text-gray-500
//                                                             dark:text-gray-400
//                                                         ">
//                               {permission.description}
//                             </p>
//                           )}

//                           <p className="
//                                                         mt-2 break-all
//                                                         font-mono
//                                                         text-[11px]
//                                                         text-gray-400
//                                                     ">
//                             {permission.slug}
//                           </p>
//                         </div>
//                       </label>
//                     );
//                   },
//                 )}
//               </div>
//             )}
//           </section>
//         );
//       })}

//       {/* NO SEARCH RESULTS */}

//       {visibleGroups.length === 0 && (
//         <div className="
//                     rounded-xl border
//                     border-dashed
//                     border-gray-300
//                     p-8 text-center
//                     dark:border-gray-700
//                 ">
//           <p className="
//                         text-sm text-gray-500
//                         dark:text-gray-400
//                     ">
//             No permissions match
//             your current filters.
//           </p>
//         </div>
//       )}
//     </div>
//   );
// }


import {
    useMemo,
    useState,
} from "react";

import type {
    Permission,
} from "../../types/RoleType";

import {
    ADMIN_MODULE_TREE,

    PERSONAL_MODULE_TREE,

    ALL_MODULE_PERMISSIONS,

    collectModulePermissions,

    getModuleAncestors,

    type ModulePermissionNode,
} from "../../config/modulePermissions";

// ======================================================
// TYPES
// ======================================================

interface RolePermissionGridProps {
    permissions: Permission[];

    selectedPermissions: string[];

    onChange: (
        permissionIds: string[],
    ) => void;

    disabled?: boolean;
}

type PermissionFilter =
    | "ALL"
    | "SELECTED"
    | "UNSELECTED";

interface PermissionTreeProps {
    node: ModulePermissionNode;

    permissionMap: ReadonlyMap<string, Permission>;

    selected: ReadonlySet<string>;

    search: string;

    filter: PermissionFilter;

    disabled: boolean;

    ancestorsGranted: boolean;

    onToggle: (
        permissionId: string,
    ) => void;

    onBulkChange: (
        permissionIds: string[],

        grant: boolean,
    ) => void;
}

// ======================================================
// SHARED SEARCH
// ======================================================

function matchesPermission(
    permission: Permission,

    search: string,
): boolean {
    if (!search) {
        return true;
    }

    return [
        permission.name,

        permission.slug,

        permission.description ?? "",
    ]
        .join(" ")
        .toLowerCase()
        .includes(search);
}

// ======================================================
// FILTER MATCH
// ======================================================

function matchesFilter(
    permission: Permission,

    selected: ReadonlySet<string>,

    filter: PermissionFilter,
): boolean {
    if (filter === "SELECTED") {
        return selected.has(permission.id);
    }

    if (filter === "UNSELECTED") {
        return !selected.has(permission.id);
    }

    return true;
}

// ======================================================
// TREE VISIBILITY
// ======================================================

function isNodeVisible(
    node: ModulePermissionNode,

    permissionMap: ReadonlyMap<string, Permission>,

    selected: ReadonlySet<string>,

    search: string,

    filter: PermissionFilter,
): boolean {
    const permission = permissionMap.get(
        node.permission,
    );

    const selfMatches =
        Boolean(
            permission &&

            (
                matchesPermission(
                    permission,
                    search,
                ) ||

                node.label.toLowerCase().includes(
                    search,
                )
            ) &&

            matchesFilter(
                permission,
                selected,
                filter,
            ),
        );

    if (selfMatches) {
        return true;
    }

    return (node.children ?? []).some(
        (child) =>
            isNodeVisible(
                child,

                permissionMap,

                selected,

                search,

                filter,
            ),
    );
}

// ======================================================
// RECURSIVE PERMISSION TREE
// ======================================================

function PermissionTreeNode({
    node,

    permissionMap,

    selected,

    search,

    filter,

    disabled,

    ancestorsGranted,

    onToggle,

    onBulkChange,
}: PermissionTreeProps) {
    const [expanded, setExpanded] =
        useState(true);

    const permission = permissionMap.get(
        node.permission,
    );

    const isGranted = Boolean(
        permission &&
        selected.has(permission.id),
    );

    const effectiveAccess =
        ancestorsGranted &&
        isGranted;

    const children =
        node.children ?? [];

    const hasChildren =
        children.length > 0;

    const subtreePermissions =
        collectModulePermissions(node);

    const subtreeIds =
        subtreePermissions.flatMap(
            (slug) => {
                const item =
                    permissionMap.get(slug);

                return item
                    ? [item.id]
                    : [];
            },
        );

    const requiredAncestorIds =
        getModuleAncestors(
            node.permission,
        ).flatMap(
            (slug) => {
                const item =
                    permissionMap.get(slug);

                return item
                    ? [item.id]
                    : [];
            },
        );

    const missingAncestor =
        getModuleAncestors(
            node.permission,
        ).some(
            (slug) =>
                !permissionMap.has(slug),
        );

    const allGranted =
        subtreeIds.length === subtreePermissions.length &&
        subtreeIds.every(
            (id) => selected.has(id),
        );

    const selectedCount =
        subtreeIds.filter(
            (id) => selected.has(id),
        ).length;

    const visibleChildren =
        children.filter(
            (child) =>
                isNodeVisible(
                    child,

                    permissionMap,

                    selected,

                    search,

                    filter,
                ),
        );

    if (
        !isNodeVisible(
            node,

            permissionMap,

            selected,

            search,

            filter,
        )
    ) {
        return null;
    }

    const showChildren =
        expanded ||
        Boolean(search) ||
        filter !== "ALL";

    return (
        <div className="
            rounded-xl border
            border-gray-200
            dark:border-gray-800
        ">
            <div className="
                flex flex-wrap
                items-start
                justify-between gap-3 p-4
            ">
                <div className="
                    flex min-w-0 flex-1
                    items-start gap-3
                ">
                    {hasChildren && (
                        <button
                            type="button"

                            aria-expanded={
                                showChildren
                            }

                            aria-label={
                                `Toggle ${node.label}`
                            }

                            onClick={() =>
                                setExpanded(
                                    (previous) =>
                                        !previous,
                                )
                            }

                            className="
                                mt-0.5 text-gray-500
                                dark:text-gray-400
                            "
                        >
                            {showChildren
                                ? "▾"
                                : "▸"}
                        </button>
                    )}

                    <input
                        type="checkbox"

                        checked={isGranted}

                        disabled={
                            disabled ||
                            !permission
                        }

                        aria-label={
                            `Grant ${node.label}`
                        }

                        onChange={() => {
                            if (permission) {
                                onToggle(
                                    permission.id,
                                );
                            }
                        }}

                        className="
                            mt-1 h-4 w-4
                            shrink-0
                            accent-brand-500
                        "
                    />

                    <div className="min-w-0">
                        <p className="
                            text-sm font-semibold
                            text-gray-800
                            dark:text-white
                        ">
                            {node.label}
                        </p>

                        <p className="
                            mt-1 break-all
                            font-mono text-[11px]
                            text-gray-400
                        ">
                            {node.permission}
                        </p>

                        {!permission && (
                            <p className="
                                mt-2 text-xs
                                text-red-600
                                dark:text-red-400
                            ">
                                Permission not available
                                in the loaded catalogue.
                            </p>
                        )}

                        {isGranted &&
                            !ancestorsGranted && (
                                <p className="
                                    mt-2 text-xs
                                    text-amber-600
                                    dark:text-amber-400
                                ">
                                    Granted, but inactive
                                    because a parent module
                                    is not granted.
                                </p>
                            )}

                        {effectiveAccess && (
                            <p className="
                                mt-2 text-xs
                                text-green-600
                                dark:text-green-400
                            ">
                                Workspace access granted
                            </p>
                        )}

                        {hasChildren && (
                            <p className="
                                mt-2 text-xs
                                text-gray-500
                                dark:text-gray-400
                            ">
                                {selectedCount}
                                {" / "}
                                {subtreePermissions.length}
                                {" permissions selected"}
                            </p>
                        )}
                    </div>
                </div>

                {hasChildren && (
                    <div className="
                        flex flex-wrap gap-2
                    ">
                        <button
                            type="button"

                            disabled={
                                disabled ||

                                missingAncestor ||

                                subtreeIds.length !==
                                    subtreePermissions.length
                            }

                            onClick={() =>
                                onBulkChange(
                                    [
                                        ...requiredAncestorIds,

                                        ...subtreeIds,
                                    ],

                                    true,
                                )
                            }

                            className="
                                rounded-lg border
                                border-gray-300
                                px-3 py-1.5
                                text-xs font-medium
                                text-gray-700
                                disabled:opacity-50
                                dark:border-gray-700
                                dark:text-gray-200
                            "
                        >
                            {allGranted
                                ? "Grant with parents"
                                : "Grant entire module"}
                        </button>

                        <button
                            type="button"

                            disabled={
                                disabled ||
                                selectedCount === 0
                            }

                            onClick={() =>
                                onBulkChange(
                                    subtreeIds,

                                    false,
                                )
                            }

                            className="
                                rounded-lg border
                                border-gray-300
                                px-3 py-1.5
                                text-xs font-medium
                                text-gray-700
                                disabled:opacity-50
                                dark:border-gray-700
                                dark:text-gray-200
                            "
                        >
                            Clear module
                        </button>
                    </div>
                )}
            </div>

            {hasChildren &&
                showChildren &&
                visibleChildren.length > 0 && (
                    <div className="
                        space-y-3 border-t
                        border-gray-100
                        py-3 pl-5 pr-3
                        dark:border-gray-800
                    ">
                        {visibleChildren.map(
                            (child) => (
                                <PermissionTreeNode
                                    key={child.permission}

                                    node={child}

                                    permissionMap={
                                        permissionMap
                                    }

                                    selected={
                                        selected
                                    }

                                    search={
                                        search
                                    }

                                    filter={
                                        filter
                                    }

                                    disabled={
                                        disabled
                                    }

                                    ancestorsGranted={
                                        effectiveAccess
                                    }

                                    onToggle={
                                        onToggle
                                    }

                                    onBulkChange={
                                        onBulkChange
                                    }
                                />
                            ),
                        )}
                    </div>
                )}
        </div>
    );
}

// ======================================================
// FLAT OPERATION PERMISSION CARD
// ======================================================

interface OperationPermissionProps {
    permission: Permission;

    selected: boolean;

    disabled: boolean;

    onToggle: (
        permissionId: string,
    ) => void;
}

function OperationPermissionCard({
    permission,

    selected,

    disabled,

    onToggle,
}: OperationPermissionProps) {
    return (
        <label className={`
            flex items-start gap-3
            rounded-xl border p-4
            transition

            ${
                selected
                    ? "border-brand-500 bg-brand-50 dark:bg-brand-500/10"
                    : "border-gray-200 dark:border-gray-800"
            }

            ${
                disabled
                    ? "cursor-not-allowed opacity-60"
                    : "cursor-pointer"
            }
        `}>
            <input
                type="checkbox"

                checked={selected}

                disabled={disabled}

                onChange={() =>
                    onToggle(permission.id)
                }

                className="
                    mt-1 h-4 w-4
                    shrink-0
                    accent-brand-500
                "
            />

            <div className="min-w-0">
                <p className="
                    break-words text-sm
                    font-medium text-gray-800
                    dark:text-white
                ">
                    {permission.name}
                </p>

                {permission.description && (
                    <p className="
                        mt-1 text-xs
                        leading-5 text-gray-500
                        dark:text-gray-400
                    ">
                        {permission.description}
                    </p>
                )}

                <p className="
                    mt-2 break-all
                    font-mono text-[11px]
                    text-gray-400
                ">
                    {permission.slug}
                </p>
            </div>
        </label>
    );
}

// ======================================================
// MAIN COMPONENT
// ======================================================

export default function RolePermissionGrid({
    permissions,

    selectedPermissions,

    onChange,

    disabled = false,
}: RolePermissionGridProps) {
    const [search, setSearch] =
        useState("");

    const [filter, setFilter] =
        useState<PermissionFilter>("ALL");

    const [activeTab, setActiveTab] =
        useState<
            "MODULES" |
            "PERSONAL" |
            "OPERATIONS"
        >("MODULES");

    const selected = useMemo(
        () => new Set(
            selectedPermissions,
        ),

        [selectedPermissions],
    );

    const permissionMap = useMemo(
        () =>
            new Map(
                permissions.map(
                    (permission) => [
                        permission.slug,

                        permission,
                    ],
                ),
            ),

        [permissions],
    );

    const knownModuleSlugs = useMemo(
        () => new Set<string>(
            ALL_MODULE_PERMISSIONS,
        ),

        [],
    );

    const normalizedSearch =
        search.trim().toLowerCase();

    const selectedCount =
        permissions.filter(
            (permission) =>
                selected.has(permission.id),
        ).length;

    const missingModules =
        ALL_MODULE_PERMISSIONS.filter(
            (slug) =>
                !permissionMap.has(slug),
        );

    // ==================================================
    // INDIVIDUAL SELECTION
    // ==================================================

    function togglePermission(
        permissionId: string,
    ) {
        if (disabled) {
            return;
        }

        const next = new Set(selected);

        if (next.has(permissionId)) {
            next.delete(permissionId);

        } else {
            next.add(permissionId);
        }

        onChange([...next]);
    }

    // ==================================================
    // BULK SELECTION
    // ==================================================

    function updateSelection(
        permissionIds: string[],

        grant: boolean,
    ) {
        if (disabled) {
            return;
        }

        const next = new Set(selected);

        for (const id of permissionIds) {
            if (grant) {
                next.add(id);

            } else {
                next.delete(id);
            }
        }

        onChange([...next]);
    }

    // ==================================================
    // OPERATION PERMISSIONS
    // ==================================================

    const operationPermissions = useMemo(
        () =>
            permissions
                .filter(
                    (permission) =>
                        !knownModuleSlugs.has(
                            permission.slug,
                        ),
                )
                .filter(
                    (permission) =>
                        matchesPermission(
                            permission,

                            normalizedSearch,
                        ) &&

                        matchesFilter(
                            permission,

                            selected,

                            filter,
                        ),
                )
                .sort(
                    (first, second) =>
                        first.name.localeCompare(
                            second.name,
                        ),
                ),

        [
            permissions,
            knownModuleSlugs,
            normalizedSearch,
            selected,
            filter,
        ],
    );

    // ==================================================
    // ACTIVE MODULE TREE
    // ==================================================

    const activeTree =
        activeTab === "PERSONAL"

            ? PERSONAL_MODULE_TREE

            : ADMIN_MODULE_TREE;

    const visibleNodes =
        activeTree.filter(
            (node) =>
                isNodeVisible(
                    node,

                    permissionMap,

                    selected,

                    normalizedSearch,

                    filter,
                ),
        );

    // ==================================================
    // EMPTY CATALOGUE
    // ==================================================

    if (permissions.length === 0) {
        return (
            <div className="
                rounded-xl border
                border-gray-200 p-6
                text-center text-sm
                text-gray-500
                dark:border-gray-800
            ">
                No permissions available.
            </div>
        );
    }

    // ==================================================
    // RENDER
    // ==================================================

    return (
        <div className="space-y-5">

            {/* SUMMARY */}

            <div className="
                rounded-xl border
                border-gray-200 p-4
                dark:border-gray-800
            ">
                <div className="
                    flex flex-wrap
                    items-center
                    justify-between gap-3
                ">
                    <div>
                        <h3 className="
                            font-semibold
                            text-gray-800
                            dark:text-white
                        ">
                            Permission configuration
                        </h3>

                        <p className="
                            mt-1 text-sm
                            text-gray-500
                            dark:text-gray-400
                        ">
                            {selectedCount}
                            {" of "}
                            {permissions.length}
                            {" permissions selected"}
                        </p>
                    </div>

                    <span className="
                        text-sm font-semibold
                        text-brand-600
                        dark:text-brand-400
                    ">
                        {Math.round(
                            selectedCount /
                            permissions.length *
                            100,
                        )}%
                    </span>
                </div>

                <div className="
                    mt-4 h-2 overflow-hidden
                    rounded-full bg-gray-100
                    dark:bg-gray-800
                ">
                    <div
                        className="
                            h-full rounded-full
                            bg-brand-500
                            transition-all
                        "

                        style={{
                            width: `${
                                selectedCount /
                                permissions.length *
                                100
                            }%`,
                        }}
                    />
                </div>
            </div>

            {/* CATALOGUE WARNING */}

            {missingModules.length > 0 && (
                <div className="
                    rounded-lg border
                    border-amber-200
                    bg-amber-50 p-3
                    text-sm text-amber-700
                    dark:border-amber-500/20
                    dark:bg-amber-500/10
                    dark:text-amber-400
                ">
                    {missingModules.length}
                    {" configured module permissions "}
                    are missing from the loaded
                    permission catalogue.

                    Confirm that the complete catalogue
                    has been seeded and retrieved.
                </div>
            )}

            {/* TABS */}

            <div className="
                flex flex-wrap gap-2
                border-b border-gray-200 pb-3
                dark:border-gray-800
            ">
                {([
                    ["MODULES", "Management workspaces"],

                    ["PERSONAL", "Personal workspaces"],

                    ["OPERATIONS", "Operation permissions"],
                ] as const).map(
                    ([key, label]) => (
                        <button
                            key={key}

                            type="button"

                            onClick={() =>
                                setActiveTab(key)
                            }

                            className={`
                                rounded-lg px-4 py-2
                                text-sm font-medium

                                ${
                                    activeTab === key

                                        ? "bg-brand-500 text-white"

                                        : "text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
                                }
                            `}
                        >
                            {label}
                        </button>
                    ),
                )}
            </div>

            {/* SEARCH AND FILTER */}

            <div className="
                flex flex-col gap-3
                sm:flex-row
            ">
                <input
                    type="search"

                    value={search}

                    onChange={(event) =>
                        setSearch(
                            event.target.value,
                        )
                    }

                    placeholder="Search permissions..."

                    aria-label="Search permissions"

                    className="
                        h-11 flex-1 rounded-lg
                        border border-gray-300
                        bg-transparent px-4
                        text-sm text-gray-800
                        outline-none
                        focus:border-brand-500
                        dark:border-gray-700
                        dark:text-white
                    "
                />

                <select
                    value={filter}

                    aria-label="Filter permissions"

                    onChange={(event) => {
                        const value =
                            event.target.value;

                        if (
                            value === "ALL" ||

                            value === "SELECTED" ||

                            value === "UNSELECTED"
                        ) {
                            setFilter(value);
                        }
                    }}

                    className="
                        h-11 rounded-lg
                        border border-gray-300
                        bg-white px-3 text-sm
                        dark:border-gray-700
                        dark:bg-gray-900
                        dark:text-white
                    "
                >
                    <option value="ALL">
                        All permissions
                    </option>

                    <option value="SELECTED">
                        Selected
                    </option>

                    <option value="UNSELECTED">
                        Unselected
                    </option>
                </select>
            </div>

            {/* MODULE PERMISSION TREE */}

            {activeTab !== "OPERATIONS" && (
                <div className="space-y-3">

                    <p className="
                        text-sm text-gray-500
                        dark:text-gray-400
                    ">
                        Parent permissions and individual
                        submodule permissions are required
                        for effective workspace access.

                        Granting a complete module includes
                        its required parent permissions.
                    </p>

                    {visibleNodes.map(
                        (node) => (
                            <PermissionTreeNode
                                key={node.permission}

                                node={node}

                                permissionMap={
                                    permissionMap
                                }

                                selected={
                                    selected
                                }

                                search={
                                    normalizedSearch
                                }

                                filter={
                                    filter
                                }

                                disabled={
                                    disabled
                                }

                                ancestorsGranted={
                                    true
                                }

                                onToggle={
                                    togglePermission
                                }

                                onBulkChange={
                                    updateSelection
                                }
                            />
                        ),
                    )}

                    {visibleNodes.length === 0 && (
                        <div className="
                            rounded-xl border
                            border-dashed
                            border-gray-300 p-6
                            text-center text-sm
                            text-gray-500
                            dark:border-gray-700
                        ">
                            No matching module permissions.
                        </div>
                    )}
                </div>
            )}

            {/* OPERATION PERMISSIONS */}

            {activeTab === "OPERATIONS" && (
                <div className="space-y-4">

                    <div className="
                        flex flex-wrap
                        items-center
                        justify-between gap-3
                    ">
                        <p className="
                            text-sm text-gray-500
                            dark:text-gray-400
                        ">
                            {operationPermissions.length}
                            {" operation permissions shown"}
                        </p>

                        <div className="
                            flex flex-wrap gap-2
                        ">
                            <button
                                type="button"

                                disabled={
                                    disabled ||
                                    operationPermissions.length === 0
                                }

                                onClick={() =>
                                    updateSelection(
                                        operationPermissions.map(
                                            (permission) =>
                                                permission.id,
                                        ),

                                        true,
                                    )
                                }

                                className="
                                    rounded-lg border
                                    border-gray-300
                                    px-3 py-2 text-xs
                                    disabled:opacity-50
                                    dark:border-gray-700
                                    dark:text-gray-300
                                "
                            >
                                Select shown
                            </button>

                            <button
                                type="button"

                                disabled={
                                    disabled ||
                                    operationPermissions.length === 0
                                }

                                onClick={() =>
                                    updateSelection(
                                        operationPermissions.map(
                                            (permission) =>
                                                permission.id,
                                        ),

                                        false,
                                    )
                                }

                                className="
                                    rounded-lg border
                                    border-gray-300
                                    px-3 py-2 text-xs
                                    disabled:opacity-50
                                    dark:border-gray-700
                                    dark:text-gray-300
                                "
                            >
                                Clear shown
                            </button>
                        </div>
                    </div>

                    <div className="
                        grid grid-cols-1
                        gap-3 md:grid-cols-2
                        xl:grid-cols-3
                    ">
                        {operationPermissions.map(
                            (permission) => (
                                <OperationPermissionCard
                                    key={permission.id}

                                    permission={
                                        permission
                                    }

                                    selected={
                                        selected.has(
                                            permission.id,
                                        )
                                    }

                                    disabled={
                                        disabled
                                    }

                                    onToggle={
                                        togglePermission
                                    }
                                />
                            ),
                        )}
                    </div>

                    {operationPermissions.length === 0 && (
                        <p className="
                            py-6 text-center
                            text-sm text-gray-500
                            dark:text-gray-400
                        ">
                            No matching operation permissions.
                        </p>
                    )}
                </div>
            )}
        </div>
    );
}