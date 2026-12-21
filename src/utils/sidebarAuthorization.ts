import {
    canAccessRoute,
} from "../config/routePermissions";

// ======================================================
// NAVIGATION STRUCTURE
// ======================================================

interface NavigationChild {
    path: string;
}

interface NavigationItem {
    path?: string;

    subItems?: NavigationChild[];
}

// ======================================================
// FILTER NAVIGATION
// ======================================================

export function filterAuthorizedNavigation<
    T extends NavigationItem,
>(
    items: readonly T[],

    hasPermission: (
        permission: string,
    ) => boolean,
): T[] {
    const result: T[] = [];

    for (const item of items) {

        // ==============================================
        // SUBMENU
        // ==============================================

        if (item.subItems) {
            const visibleChildren =
                item.subItems.filter(
                    (child) =>
                        canAccessRoute(
                            child.path,
                            hasPermission,
                        ),
                );

            // Hide parent menu when no children
            // are accessible.

            if (
                visibleChildren.length === 0
            ) {
                continue;
            }

            result.push({
                ...item,

                subItems:
                    visibleChildren,
            });

            continue;
        }

        // ==============================================
        // DIRECT NAVIGATION ITEM
        // ==============================================

        if (
            item.path &&
            canAccessRoute(
                item.path,
                hasPermission,
            )
        ) {
            result.push(item);
        }
    }

    return result;
}