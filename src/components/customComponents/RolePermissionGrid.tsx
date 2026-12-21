import {
  useMemo,
  useState,
} from "react";

import type {
  Permission,
} from "../../types/RoleType";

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

interface PermissionGroup {
  key: string;

  title: string;

  description: string;

  permissions: Permission[];
}

// ======================================================
// GROUP DEFINITIONS
// ======================================================

function createPermissionGroups(
  permissions: Permission[],
): PermissionGroup[] {
  const administrative: Permission[] = [];

  const personal: Permission[] = [];

  const operations: Permission[] = [];

  for (const permission of permissions) {
    if (
      permission.slug.startsWith(
        "module.self.",
      )
    ) {
      personal.push(permission);

    } else if (
      permission.slug.startsWith(
        "module.",
      )
    ) {
      administrative.push(permission);

    } else {
      operations.push(permission);
    }
  }

  function sort(
    items: Permission[],
  ): Permission[] {
    return [...items].sort(
      (first, second) =>
        first.name.localeCompare(
          second.name,
        ),
    );
  }

  return [
    {
      key: "ADMINISTRATIVE",

      title: "Management workspaces",

      description:
        "Controls which administrative modules " +
        "are available in the application sidebar.",

      permissions:
        sort(administrative),
    },

    {
      key: "PERSONAL",

      title: "Personal workspaces",

      description:
        "Controls access to personal member " +
        "features and assigned responsibilities.",

      permissions:
        sort(personal),
    },

    {
      key: "OPERATIONS",

      title: "Operation permissions",

      description:
        "Controls individual actions such as " +
        "viewing, creating, updating, approving " +
        "and deleting records.",

      permissions:
        sort(operations),
    },
  ];
}

// ======================================================
// COMPONENT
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
    useState<PermissionFilter>(
      "ALL",
    );

  const [
    collapsedGroups,
    setCollapsedGroups,
  ] = useState<Set<string>>(
    new Set(),
  );

  // ==================================================
  // SELECTED PERMISSIONS
  // ==================================================

  const selected =
    useMemo(
      () =>
        new Set(
          selectedPermissions,
        ),

      [selectedPermissions],
    );

  const groups =
    useMemo(
      () =>
        createPermissionGroups(
          permissions,
        ),

      [permissions],
    );

  const selectedCount =
    permissions.filter(
      (permission) =>
        selected.has(
          permission.id,
        ),
    ).length;

  // ==================================================
  // SEARCH AND FILTER
  // ==================================================

  const visibleGroups =
    useMemo(() => {
      const query =
        search.trim().toLowerCase();

      return groups.map(
        (group) => ({
          ...group,

          permissions:
            group.permissions.filter(
              (permission) => {
                const isSelected =
                  selected.has(
                    permission.id,
                  );

                if (
                  filter === "SELECTED" &&
                  !isSelected
                ) {
                  return false;
                }

                if (
                  filter === "UNSELECTED" &&
                  isSelected
                ) {
                  return false;
                }

                if (!query) {
                  return true;
                }

                const searchable = [
                  permission.name,

                  permission.slug,

                  permission.description ?? "",
                ]
                  .join(" ")
                  .toLowerCase();

                return searchable.includes(
                  query,
                );
              },
            ),
        }),
      ).filter(
        (group) =>
          group.permissions.length > 0,
      );

    }, [
      groups,
      search,
      filter,
      selected,
    ]);

  const visibleCount =
    visibleGroups.reduce(
      (total, group) =>
        total +
        group.permissions.length,

      0,
    );

  // ==================================================
  // TOGGLE INDIVIDUAL PERMISSION
  // ==================================================

  function togglePermission(
    permissionId: string,
  ) {
    if (disabled) {
      return;
    }

    const next =
      new Set(selected);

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
    items: Permission[],

    shouldSelect: boolean,
  ) {
    if (disabled) {
      return;
    }

    const next =
      new Set(selected);

    for (const permission of items) {
      if (shouldSelect) {
        next.add(permission.id);

      } else {
        next.delete(permission.id);
      }
    }

    onChange([...next]);
  }

  // ==================================================
  // COLLAPSE GROUP
  // ==================================================

  function toggleGroup(
    key: string,
  ) {
    setCollapsedGroups(
      (previous) => {
        const next =
          new Set(previous);

        if (next.has(key)) {
          next.delete(key);

        } else {
          next.add(key);
        }

        return next;
      },
    );
  }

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
                dark:text-gray-400
            ">
        No permissions available.
      </div>
    );
  }

  // ==================================================
  // RENDER
  // ==================================================

  return (
    <div className="space-y-6">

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
                            text-base font-semibold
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
              {selectedCount} of{" "}
              {permissions.length}{" "}
              permissions selected
            </p>
          </div>

          <span className="
                        rounded-full
                        bg-brand-50 px-3 py-1
                        text-sm font-medium
                        text-brand-600
                        dark:bg-brand-500/10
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
              width:
                `${selectedCount /
                permissions.length *
                100
                }%`,
            }}
          />
        </div>
      </div>

      {/* SEARCH AND FILTERS */}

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

          placeholder="
                        Search permissions...
                    "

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


          onChange={(event) =>
            setFilter(event.target.value as PermissionFilter)
          }

          className="
                        h-11 rounded-lg
                        border border-gray-300
                        bg-white px-3
                        text-sm text-gray-700
                        dark:border-gray-700
                        dark:bg-gray-900
                        dark:text-gray-200
                    "
        >
          <option value="ALL">
            All permissions
          </option>

          <option value="SELECTED">
            Selected permissions
          </option>

          <option value="UNSELECTED">
            Unselected permissions
          </option>
        </select>
      </div>

      {/* SEARCH RESULT SUMMARY */}

      <div className="
                flex flex-wrap
                items-center
                justify-between gap-2
            ">
        <p className="
                    text-sm text-gray-500
                    dark:text-gray-400
                ">
          Showing {visibleCount} permissions
        </p>

        {(search || filter !== "ALL") && (
          <button
            type="button"

            onClick={() => {
              setSearch("");
              setFilter("ALL");
            }}

            className="
                            text-sm font-medium
                            text-brand-600
                            hover:underline
                            dark:text-brand-400
                        "
          >
            Clear filters
          </button>
        )}
      </div>

      {/* PERMISSION GROUPS */}

      {visibleGroups.map((group) => {
        const collapsed =
          collapsedGroups.has(
            group.key,
          );

        const groupSelected =
          group.permissions.filter(
            (permission) =>
              selected.has(
                permission.id,
              ),
          ).length;

        const allSelected =
          groupSelected ===
          group.permissions.length;

        return (
          <section
            key={group.key}

            className="
                            overflow-hidden
                            rounded-xl border
                            border-gray-200
                            dark:border-gray-800
                        "
          >
            {/* GROUP HEADER */}

            <div className="
                            border-b
                            border-gray-200
                            bg-gray-50 p-4
                            dark:border-gray-800
                            dark:bg-white/[0.03]
                        ">
              <div className="
                                flex flex-wrap
                                items-start
                                justify-between gap-3
                            ">
                <button
                  type="button"

                  aria-expanded={
                    !collapsed
                  }

                  onClick={() =>
                    toggleGroup(
                      group.key,
                    )
                  }

                  className="
                                        flex flex-1
                                        items-start gap-3
                                        text-left
                                    "
                >
                  <span className="
                                        mt-0.5
                                        text-gray-500
                                    ">
                    {collapsed
                      ? "▸"
                      : "▾"}
                  </span>

                  <div>
                    <h4 className="
                                            font-semibold
                                            text-gray-800
                                            dark:text-white
                                        ">
                      {group.title}
                    </h4>

                    <p className="
                                            mt-1 text-xs
                                            leading-5
                                            text-gray-500
                                            dark:text-gray-400
                                        ">
                      {group.description}
                    </p>

                    <p className="
                                            mt-2 text-xs
                                            font-medium
                                            text-brand-600
                                            dark:text-brand-400
                                        ">
                      {groupSelected}
                      {" / "}
                      {group.permissions.length}
                      {" selected"}
                    </p>
                  </div>
                </button>

                <button
                  type="button"

                  disabled={disabled}

                  onClick={() =>
                    updateSelection(
                      group.permissions,

                      !allSelected,
                    )
                  }

                  className="
                                        rounded-lg border
                                        border-gray-300
                                        px-3 py-2 text-xs
                                        font-medium
                                        text-gray-700
                                        hover:bg-gray-100
                                        disabled:opacity-50
                                        dark:border-gray-700
                                        dark:text-gray-200
                                        dark:hover:bg-gray-800
                                    "
                >
                  {allSelected
                    ? "Clear shown"
                    : "Select shown"}
                </button>
              </div>
            </div>

            {/* GROUP PERMISSIONS */}

            {!collapsed && (
              <div className="
                                grid grid-cols-1
                                gap-3 p-4
                                md:grid-cols-2
                                xl:grid-cols-3
                            ">
                {group.permissions.map(
                  (permission) => {
                    const isSelected =
                      selected.has(
                        permission.id,
                      );

                    return (
                      <label
                        key={
                          permission.id
                        }

                        className={`
                                                    flex items-start
                                                    gap-3 rounded-xl
                                                    border p-4
                                                    transition

                                                    ${disabled
                            ? "cursor-not-allowed opacity-60"
                            : "cursor-pointer"
                          }

                                                    ${isSelected
                            ? "border-brand-500 bg-brand-50 dark:bg-brand-500/10"
                            : "border-gray-200 bg-white hover:border-gray-300 dark:border-gray-800 dark:bg-gray-900"
                          }
                                                `}
                      >
                        <input
                          type="checkbox"

                          disabled={
                            disabled
                          }

                          checked={
                            isSelected
                          }

                          onChange={() =>
                            togglePermission(
                              permission.id,
                            )
                          }

                          className="
                                                        mt-1 h-4 w-4
                                                        shrink-0
                                                        accent-brand-500
                                                    "
                        />

                        <div className="
                                                    min-w-0
                                                ">
                          <p className="
                                                        break-words
                                                        text-sm
                                                        font-medium
                                                        text-gray-900
                                                        dark:text-white
                                                    ">
                            {permission.name}
                          </p>

                          {permission.description && (
                            <p className="
                                                            mt-1 text-xs
                                                            leading-5
                                                            text-gray-500
                                                            dark:text-gray-400
                                                        ">
                              {permission.description}
                            </p>
                          )}

                          <p className="
                                                        mt-2 break-all
                                                        font-mono
                                                        text-[11px]
                                                        text-gray-400
                                                    ">
                            {permission.slug}
                          </p>
                        </div>
                      </label>
                    );
                  },
                )}
              </div>
            )}
          </section>
        );
      })}

      {/* NO SEARCH RESULTS */}

      {visibleGroups.length === 0 && (
        <div className="
                    rounded-xl border
                    border-dashed
                    border-gray-300
                    p-8 text-center
                    dark:border-gray-700
                ">
          <p className="
                        text-sm text-gray-500
                        dark:text-gray-400
                    ">
            No permissions match
            your current filters.
          </p>
        </div>
      )}
    </div>
  );
}