
import {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";

import { Link, useLocation } from "react-router-dom";
import {
    ChevronDownIcon,
    HorizontaLDots,
} from "../icons";

import { ModuleIcon } from "../icons/ModuleIcons";

import { useSidebar } from "../context/SidebarContext";
import { useAuth } from "../hooks/useAuth";

import SidebarWidget from "./SidebarWidget";

import { useAuthorization } from "../hooks/useAuthorization";

import {
    filterAuthorizedNavigation,
} from "../utils/sidebarAuthorization";

import {
    PERSONAL_MODULES,
} from "../config/modulePermissions";
import {
    usePendingClaimApprovalCount,
} from "../hooks/usePendingClaimApprovalCount";

// ======================================================
// TYPES
// ======================================================

type MenuType = "main" | "others";

type NavSubItem = {
    name: string;
    path: string;
    pro?: boolean;
    new?: boolean;
};

type NavItem = {
    name: string;
    icon: React.ReactNode;
    path?: string;
    subItems?: NavSubItem[];
};

type OpenSubmenu = {
    type: MenuType;
    name: string;
};

// ======================================================
// MAIN NAVIGATION
// ======================================================

// const navItems: NavItem[] = [
//     {
//         icon: <GridIcon />,
//         name: "Dashboard",
//         path: "/",
//     },
//     {
//         icon: <UserCircleIcon />,
//         name: "My Profile",
//         path: "/profile",
//     },
//     {
//         icon: <GridIcon />,
//         name: "Users",
//         path: "/users",
//     },
//     {
//         icon: <GridIcon />,
//         name: "Imports",
//         path: "/imports",
//     },
//     {
//         icon: <UserCircleIcon />,
//         name: "Members",
//         path: "/members",
//     },
//     {
//         icon: <BoxCubeIcon />,
//         name: "Roles",
//         path: "/roles",
//     },
//     {
//         icon: <BoxCubeIcon />,
//         name: "Permissions",
//         path: "/permissions",
//     },
//     {
//         icon: <BoxCubeIcon />,
//         name: "Regions",
//         path: "/regions",
//     },

//     // ==================================================
//     // CONTRIBUTIONS
//     // ==================================================

//     {
//         icon: <GridIcon />,
//         name: "Contributions",
//         subItems: [
//             {
//                 name: "Contribution Plans",
//                 path: "/contribution-plans",
//                 pro: false,
//             },
//             {
//                 name: "Contribution Rules",
//                 path: "/contribution-rules",
//                 pro: false,
//             },
//             {
//                 name: "Contribution Periods",
//                 path: "/contribution-periods",
//                 pro: false,
//             },
//             {
//                 name: "Member Contributions",
//                 path: "/member-contributions",
//                 pro: false,
//             },
//         ],
//     },

//     // ==================================================
//     // PAYMENTS
//     // ==================================================

//     {
//         icon: <GridIcon />,
//         name: "Payments",
//         subItems: [
//             {
//                 name: "Payment Providers",
//                 path: "/payment-providers",
//                 pro: false,
//             },
//             {
//                 name: "Payments",
//                 path: "/payments",
//                 pro: false,
//             },
//         ],
//     },

//     // ==================================================
//     // PENALTIES
//     // ==================================================

//     {
//         icon: <GridIcon />,
//         name: "Penalty",
//         subItems: [
//             {
//                 name: "Penalty Rules",
//                 path: "/penalty-rules",
//                 pro: false,
//             },
//             {
//                 name: "Penalties",
//                 path: "/penalties",
//                 pro: false,
//             },
//             {
//                 name: "Penalty Adjustments",
//                 path: "/penalty-adjustments",
//                 pro: false,
//             },
//         ],
//     },

//     // ==================================================
//     // PERSONAL FINANCIAL MANAGEMENT
//     // ==================================================

//     {
//         icon: <BoxCubeIcon />,
//         name: "My Contributions",
//         path: "/my-contributions",
//     },
//     {
//         icon: <BoxCubeIcon />,
//         name: "My Payments",
//         path: "/member-payments",
//     },
//     {
//         icon: <BoxCubeIcon />,
//         name: "My Penalties",
//         path: "/my-penalties",
//     },
//     {
//         icon: <BoxCubeIcon />,
//         name: "Receipts",
//         path: "/receipts",
//     },
//     {
//         icon: <BoxCubeIcon />,
//         name: "Member Statements",
//         path: "/member-statements",
//     },
//     {
//         icon: <BoxCubeIcon />,
//         name: "My Statement",
//         path: "/my-statement",
//     },
//     {
//         icon: <BoxCubeIcon />,
//         name: "My Claims",
//         path: "/my-claims",

//     },

//     // ==================================================
//     // ORGANIZATION MANAGEMENT
//     // ==================================================

//     {
//         icon: <GridIcon />,
//         name: "Organization Management",
//         subItems: [
//             {
//                 name: "Organization Positions",
//                 path: "/organization-positions",
//                 pro: false,
//             },
//             {
//                 name: "Organization Assignments",
//                 path: "/organization-assignments",
//                 pro: false,
//             },
//             {
//                 name: "Resolve Approvers",
//                 path: "/organization-assignments/resolve",
//                 pro: false,
//             },
//         ],
//     },

//     // ==================================================
//     // WELFARE MANAGEMENT
//     // ==================================================

//     {
//         icon: <GridIcon />,
//         name: "Welfare Management",
//         subItems: [
//             {
//                 name: "Approval Workflows",
//                 path: "/welfare-workflows",
//                 pro: false,
//             },

//             {
//                 name: "My Pending Approvals",
//                 path: "/my-claim-approvals",
//                 pro: false,
//             },
//             {
//                 name: "Manage Claims",
//                 path: "/admin-claims",
//                 pro: false,
//             },
//             {
//                 name: "Claim Disbursements",
//                 path: "/welfare-disbursements",
//                 pro: false,
//             },
//         ],
//     },

//     // ==================================================
//     // PERSONAL NOTIFICATIONS
//     // ==================================================

//     {
//         icon: <GridIcon />,
//         name: "My Notifications",
//         path: "/my-notifications",
//     },

//     // ==================================================
//     // NOTIFICATION MANAGEMENT
//     // ==================================================

//     {
//         icon: <GridIcon />,
//         name: "Notification Management",
//         subItems: [
//             {
//                 name: "All Notifications",
//                 path: "/admin-notifications",
//                 pro: false,
//             },
//             {
//                 name: "Create Notification",
//                 path: "/admin-notifications/create",
//                 pro: false,
//             },
//             {
//                 name: "Notification Templates",
//                 path: "/notification-templates",
//                 pro: false,
//             },

//             {
//                 name: "Event Definitions",
//                 path: "/notification-event-definitions",
//                 pro: false,
//             },
//             {
//                 name: "Notification Triggers",
//                 path: "/notification-triggers",
//                 pro: false,
//             },
//             {
//                 name: "Notification Schedules",
//                 path: "/notification-schedules",
//                 pro: false,
//             },
//             {
//                 name: "Event Monitoring",
//                 path: "/notification-events",
//                 pro: false,
//             },
//         ],
//     },
//     {
//         name: "Meetings",
//         icon: <GrabIcon />,
//         subItems: [
//             {
//                 name: "All Meetings",
//                 path: "/meetings",
//                 pro: false,
//             },
//             {
//                 name: "Create Meeting",
//                 path: "/meetings/create",
//                 pro: false,
//             },
//         ],
//     },

//     {
//         icon: <GridIcon />,
//         name: "Meetings",
//         subItems: [
//             {
//                 name: "My Meetings",
//                 path: "/my-meetings",
//                 pro: false,
//             },
//             {
//                 name: "Meeting Minutes",
//                 path: "/my-meeting-minutes",
//                 pro: false,
//             },
//         ],
//     },

//     // ==================================================
//     // ELECTION MANAGEMENT
//     // ==================================================

//     {
//         name: "Elections",
//         icon: <GridIcon />,
//         subItems: [
//             {
//                 name: "All Elections",
//                 path: "/elections",
//                 pro: false,
//             },
//             {
//                 name: "Create Election",
//                 path: "/elections/create",
//                 pro: false,
//             },
//         ],
//     },
//     {
//         icon: <GridIcon />,

//         name: "Member Elections",

//         subItems: [
//             {
//                 name: "My Elections",
//                 path: "/my-elections",
//                 pro: false,
//             },
//         ],
//     },
//     {
//         icon: <GridIcon />,
//         name: "Dashboard Management",

//         subItems: [
//             {
//                 name: "Manage Dashboards",
//                 path: "/admin/dashboards",
//                 pro: false,
//             },
//         ],
//     },
// ];

const navItems: NavItem[] = [
    // ==================================================
    // GENERAL MANAGEMENT
    // ==================================================

    {
        icon: <ModuleIcon name="dashboard" />,
        name: "Dashboard",
        path: "/",
    },
    {
        icon: <ModuleIcon name="profile" />,
        name: "My Profile",
        path: "/profile",
    },
    {
        icon: <ModuleIcon name="users" />,
        name: "Users",
        path: "/users",
    },
    {
        icon: <ModuleIcon name="imports" />,
        name: "Imports",
        path: "/imports",
    },
    {
        icon: <ModuleIcon name="members" />,
        name: "Members",
        path: "/members",
    },
    {
        icon: <ModuleIcon name="roles" />,
        name: "Roles",
        path: "/roles",
    },
    {
        icon: <ModuleIcon name="permissions" />,
        name: "Permissions",
        path: "/permissions",
    },
    {
        icon: <ModuleIcon name="regions" />,
        name: "Regions",
        path: "/regions",
    },

    // ==================================================
    // CONTRIBUTIONS
    // ==================================================

    {
        icon: <ModuleIcon name="contributions" />,
        name: "Contributions",
        subItems: [
            {
                name: "Contribution Plans",
                path: "/contribution-plans",
                pro: false,
            },
            {
                name: "Contribution Rules",
                path: "/contribution-rules",
                pro: false,
            },
            {
                name: "Contribution Periods",
                path: "/contribution-periods",
                pro: false,
            },
            {
                name: "Member Contributions",
                path: "/member-contributions",
                pro: false,
            },
        ],
    },

    // ==================================================
    // PAYMENTS
    // ==================================================

    {
        icon: <ModuleIcon name="payments" />,
        name: "Payments",
        subItems: [
            {
                name: "Payment Providers",
                path: "/payment-providers",
                pro: false,
            },
            {
                name: "Payments",
                path: "/payments",
                pro: false,
            },
        ],
    },

    // ==================================================
    // PENALTIES
    // ==================================================

    {
        icon: <ModuleIcon name="penalties" />,
        name: "Penalties",
        subItems: [
            {
                name: "Penalty Rules",
                path: "/penalty-rules",
                pro: false,
            },
            {
                name: "Penalties",
                path: "/penalties",
                pro: false,
            },
            {
                name: "Penalty Adjustments",
                path: "/penalty-adjustments",
                pro: false,
            },
        ],
    },

    // ==================================================
    // PERSONAL FINANCIAL MANAGEMENT
    // ==================================================

    {
        icon: <ModuleIcon name="myContributions" />,
        name: "My Contributions",
        path: "/my-contributions",
    },
    {
        icon: <ModuleIcon name="myPayments" />,
        name: "My Payments",
        path: "/member-payments",
    },
    {
        icon: <ModuleIcon name="myPenalties" />,
        name: "My Penalties",
        path: "/my-penalties",
    },
    {
        icon: <ModuleIcon name="receipts" />,
        name: "Receipts",
        path: "/receipts",
    },
    {
        icon: <ModuleIcon name="memberStatements" />,
        name: "Member Statements",
        path: "/member-statements",
    },
    {
        icon: <ModuleIcon name="myStatement" />,
        name: "My Statement",
        path: "/my-statement",
    },
    {
        icon: <ModuleIcon name="myClaims" />,
        name: "My Claims",
        path: "/my-claims",
    },

    // ==================================================
    // ORGANIZATION MANAGEMENT
    // ==================================================

    {
        icon: <ModuleIcon name="organization" />,
        name: "Organization Management",
        subItems: [
            {
                name: "Organization Positions",
                path: "/organization-positions",
                pro: false,
            },
            {
                name: "Organization Assignments",
                path: "/organization-assignments",
                pro: false,
            },
            {
                name: "Resolve Approvers",
                path: "/organization-assignments/resolve",
                pro: false,
            },
        ],
    },

    // ==================================================
    // WELFARE MANAGEMENT
    // ==================================================

    {
        icon: <ModuleIcon name="welfare" />,
        name: "Welfare Management",
        subItems: [
            {
                name: "Approval Workflows",
                path: "/welfare-workflows",
                pro: false,
            },
            {
                name: "My Pending Approvals",
                path: "/my-claim-approvals",
                pro: false,
            },
            {
                name: "Manage Claims",
                path: "/admin-claims",
                pro: false,
            },
            {
                name: "Claim Disbursements",
                path: "/welfare-disbursements",
                pro: false,
            },
        ],
    },

    // ==================================================
    // PERSONAL NOTIFICATIONS
    // ==================================================

    {
        icon: <ModuleIcon name="myNotifications" />,
        name: "My Notifications",
        path: "/my-notifications",
    },

    // ==================================================
    // NOTIFICATION MANAGEMENT
    // ==================================================

    {
        icon: <ModuleIcon name="notifications" />,
        name: "Notification Management",
        subItems: [
            {
                name: "All Notifications",
                path: "/admin-notifications",
                pro: false,
            },
            {
                name: "Create Notification",
                path: "/admin-notifications/create",
                pro: false,
            },
            {
                name: "Notification Templates",
                path: "/notification-templates",
                pro: false,
            },
            {
                name: "Event Definitions",
                path: "/notification-event-definitions",
                pro: false,
            },
            {
                name: "Notification Triggers",
                path: "/notification-triggers",
                pro: false,
            },
            {
                name: "Notification Schedules",
                path: "/notification-schedules",
                pro: false,
            },
            {
                name: "Event Monitoring",
                path: "/notification-events",
                pro: false,
            },
        ],
    },

    // ==================================================
    // MEETING MANAGEMENT
    // ==================================================

    {
        icon: <ModuleIcon name="meetings" />,
        name: "Meeting Management",
        subItems: [
            {
                name: "All Meetings",
                path: "/meetings",
                pro: false,
            },
            {
                name: "Create Meeting",
                path: "/meetings/create",
                pro: false,
            },
        ],
    },

    // ==================================================
    // MEMBER MEETINGS
    // ==================================================

    {
        icon: <ModuleIcon name="memberMeetings" />,
        name: "Member Meetings",
        subItems: [
            {
                name: "My Meetings",
                path: "/my-meetings",
                pro: false,
            },
            {
                name: "Meeting Minutes",
                path: "/my-meeting-minutes",
                pro: false,
            },
        ],
    },

    // ==================================================
    // ELECTION MANAGEMENT
    // ==================================================

    {
        icon: <ModuleIcon name="elections" />,
        name: "Election Management",
        subItems: [
            {
                name: "All Elections",
                path: "/elections",
                pro: false,
            },
            {
                name: "Create Election",
                path: "/elections/create",
                pro: false,
            },
        ],
    },

    // ==================================================
    // MEMBER ELECTIONS
    // ==================================================

    {
        icon: <ModuleIcon name="memberElections" />,
        name: "Member Elections",
        subItems: [
            {
                name: "My Elections",
                path: "/my-elections",
                pro: false,
            },
        ],
    },

    // ==================================================
    // DASHBOARD MANAGEMENT
    // ==================================================

    {
        icon: <ModuleIcon name="dashboardManagement" />,
        name: "Dashboard Management",
        subItems: [
            {
                name: "Manage Dashboards",
                path: "/admin/dashboards",
                pro: false,
            },
        ],
    },
];

// ======================================================
// OTHER NAVIGATION
// ======================================================

const othersItems: NavItem[] = [];

// ======================================================
// ROUTE MATCHING
// ======================================================

function matchesRoute(
    pathname: string,
    path: string,
): boolean {
    if (path === "/") {
        return pathname === "/";
    }

    return (
        pathname === path ||
        pathname.startsWith(`${path}/`)
    );
}

function getSubmenuKey(
    menuType: MenuType,
    name: string,
): string {
    return `${menuType}-${name}`;
}

// ======================================================
// SIDEBAR
// ======================================================

const AppSidebar: React.FC = () => {
    const {
        isExpanded,
        isMobileOpen,
        isHovered,
        setIsHovered,
    } = useSidebar();

    const { user } = useAuth();

    const {
        hasPermission,
    } = useAuthorization();

    const location = useLocation();

    const {
        count: pendingApprovalCount,
        hasPendingApprovals,
    } = usePendingClaimApprovalCount(
        hasPermission(PERSONAL_MODULES.APPROVALS)
            ? user?.id
            : undefined,
        location.pathname,
    );

    const [openSubmenu, setOpenSubmenu] =
        useState<OpenSubmenu | null>(null);

    const [subMenuHeight, setSubMenuHeight] =
        useState<Record<string, number>>({});

    const subMenuRefs =
        useRef<Record<string, HTMLDivElement | null>>({});

    const showExpandedContent =
        isExpanded || isHovered || isMobileOpen;

    // ==================================================
    // FILTER NAVIGATION BY USER ACCESS
    // ==================================================

    const visibleNavItems = useMemo(
        () =>
            filterAuthorizedNavigation(
                navItems,
                hasPermission,
            ),
        [hasPermission],
    );

    // ==================================================
    // RESOLVE MOST SPECIFIC ACTIVE ROUTE
    // ==================================================

    const activePath = useMemo(() => {
        const paths: string[] = [];

        const allItems = [
            ...visibleNavItems,
            ...othersItems,
        ];

        for (const item of allItems) {
            if (item.subItems?.length) {
                for (const subItem of item.subItems) {
                    paths.push(subItem.path);
                }
            } else if (item.path) {
                paths.push(item.path);
            }
        }

        const matchingPaths = paths.filter((path) =>
            matchesRoute(location.pathname, path),
        );

        matchingPaths.sort(
            (first, second) =>
                second.length - first.length,
        );

        return matchingPaths[0] ?? null;
    }, [location.pathname, visibleNavItems]);

    const isActive = useCallback(
        (path: string) => activePath === path,
        [activePath],
    );

    // ==================================================
    // OPEN ACTIVE SUBMENU ON NAVIGATION
    // ==================================================

    useEffect(() => {
        const menus: {
            type: MenuType;
            items: NavItem[];
        }[] = [
                {
                    type: "main",
                    items: visibleNavItems,
                },
                {
                    type: "others",
                    items: othersItems,
                },
            ];

        for (const menu of menus) {
            const matchedItem = menu.items.find((item) =>
                item.subItems?.some((subItem) =>
                    isActive(subItem.path),
                ),
            );

            if (matchedItem) {
                setOpenSubmenu({
                    type: menu.type,
                    name: matchedItem.name,
                });

                return;
            }
        }

        setOpenSubmenu(null);
    }, [
        location.pathname,
        visibleNavItems,
        isActive,
    ]);

    // ==================================================
    // SUBMENU HEIGHT MANAGEMENT
    // ==================================================

    useEffect(() => {
        if (!openSubmenu || !showExpandedContent) {
            return;
        }

        const key = getSubmenuKey(
            openSubmenu.type,
            openSubmenu.name,
        );

        const element = subMenuRefs.current[key];

        if (!element) {
            return;
        }

        const updateHeight = () => {
            const height = element.scrollHeight;

            setSubMenuHeight((previous) => {
                if (previous[key] === height) {
                    return previous;
                }

                return {
                    ...previous,
                    [key]: height,
                };
            });
        };

        updateHeight();

        window.addEventListener(
            "resize",
            updateHeight,
        );

        return () => {
            window.removeEventListener(
                "resize",
                updateHeight,
            );
        };
    }, [
        openSubmenu,
        showExpandedContent,
        visibleNavItems,
    ]);

    // ==================================================
    // TOGGLE SUBMENU
    // ==================================================

    const handleSubmenuToggle = (
        name: string,
        menuType: MenuType,
    ) => {
        setOpenSubmenu((previous) => {
            if (
                previous?.type === menuType &&
                previous.name === name
            ) {
                return null;
            }

            return {
                type: menuType,
                name,
            };
        });
    };

    // ==================================================
    // RENDER NAVIGATION ITEMS
    // ==================================================

    const renderMenuItems = (
        items: NavItem[],
        menuType: MenuType,
    ) => (
        <ul className="flex flex-col gap-4">
            {items.map((nav) => {
                const submenuKey = getSubmenuKey(
                    menuType,
                    nav.name,
                );

                const isSubmenuOpen =
                    openSubmenu?.type === menuType &&
                    openSubmenu.name === nav.name;

                const hasActiveSubItem =
                    nav.subItems?.some((subItem) =>
                        isActive(subItem.path),
                    ) ?? false;

                const isParentActive =
                    isSubmenuOpen || hasActiveSubItem;

                return (
                    <li key={nav.name}>
                        {nav.subItems ? (
                            <button
                                type="button"
                                aria-expanded={isSubmenuOpen}
                                aria-label={nav.name}
                                onClick={() =>
                                    handleSubmenuToggle(
                                        nav.name,
                                        menuType,
                                    )
                                }
                                className={`menu-item group ${isParentActive
                                    ? "menu-item-active"
                                    : "menu-item-inactive"
                                    } cursor-pointer ${!isExpanded && !isHovered
                                        ? "lg:justify-center"
                                        : "lg:justify-start"
                                    }`}
                            >
                                <span
                                    className={`menu-item-icon-size ${isParentActive
                                        ? "menu-item-icon-active"
                                        : "menu-item-icon-inactive"
                                        }`}
                                >
                                    {nav.icon}
                                </span>

                                {showExpandedContent && (
                                    <span className="menu-item-text">
                                        {nav.name}
                                    </span>
                                )}

                                {showExpandedContent && (
                                    <ChevronDownIcon
                                        className={`ml-auto h-5 w-5 transition-transform duration-200 ${isSubmenuOpen
                                            ? "rotate-180 text-brand-500"
                                            : ""
                                            }`}
                                    />
                                )}
                            </button>
                        ) : (
                            nav.path && (
                                <Link
                                    to={nav.path}
                                    aria-label={nav.name}
                                    aria-current={
                                        isActive(nav.path)
                                            ? "page"
                                            : undefined
                                    }
                                    className={`menu-item group ${isActive(nav.path)
                                        ? "menu-item-active"
                                        : "menu-item-inactive"
                                        }`}
                                >
                                    <span
                                        className={`menu-item-icon-size ${isActive(nav.path)
                                            ? "menu-item-icon-active"
                                            : "menu-item-icon-inactive"
                                            }`}
                                    >
                                        {nav.icon}
                                    </span>

                                    {showExpandedContent && (
                                        <span className="menu-item-text">
                                            {nav.name}
                                        </span>
                                    )}
                                </Link>
                            )
                        )}

                        {nav.subItems && showExpandedContent && (
                            <div
                                ref={(element) => {
                                    subMenuRefs.current[
                                        submenuKey
                                    ] = element;
                                }}
                                className="overflow-hidden transition-all duration-300"
                                aria-hidden={!isSubmenuOpen}
                                style={{
                                    height: isSubmenuOpen
                                        ? `${subMenuHeight[
                                        submenuKey
                                        ] ?? 0
                                        }px`
                                        : "0px",
                                }}
                            >
                                <ul className="ml-9 mt-2 space-y-1">
                                    {nav.subItems.map(
                                        (subItem) => {
                                            const active =
                                                isActive(
                                                    subItem.path,
                                                );

                                            return (
                                                <li
                                                    key={
                                                        subItem.name
                                                    }
                                                >
                                                    <Link
                                                        to={
                                                            subItem.path
                                                        }
                                                        tabIndex={
                                                            isSubmenuOpen
                                                                ? undefined
                                                                : -1
                                                        }
                                                        aria-current={
                                                            active
                                                                ? "page"
                                                                : undefined
                                                        }
                                                        className={`menu-dropdown-item ${active
                                                            ? "menu-dropdown-item-active"
                                                            : "menu-dropdown-item-inactive"
                                                            }`}
                                                    >
                                                        {
                                                            subItem.name
                                                        }

                                                        <span className="ml-auto flex items-center gap-1">
                                                            {subItem.path === "/my-claim-approvals" &&
                                                                hasPendingApprovals &&
                                                                pendingApprovalCount !== null && (
                                                                    <span
                                                                        className="
                inline-flex
                min-w-[22px]
                items-center
                justify-center
                rounded-full
                bg-red-600
                px-2
                py-0.5
                text-xs
                font-semibold
                text-white
            "
                                                                        aria-label={
                                                                            `${pendingApprovalCount} pending approvals`
                                                                        }
                                                                        title={
                                                                            `${pendingApprovalCount} pending approvals`
                                                                        }
                                                                    >
                                                                        {pendingApprovalCount! > 99
                                                                            ? "99+"
                                                                            : pendingApprovalCount}
                                                                    </span>
                                                                )}
                                                            {subItem.new && (
                                                                <span
                                                                    className={`ml-auto ${active
                                                                        ? "menu-dropdown-badge-active"
                                                                        : "menu-dropdown-badge-inactive"
                                                                        } menu-dropdown-badge`}
                                                                >
                                                                    new
                                                                </span>
                                                            )}

                                                            {subItem.pro && (
                                                                <span
                                                                    className={`ml-auto ${active
                                                                        ? "menu-dropdown-badge-active"
                                                                        : "menu-dropdown-badge-inactive"
                                                                        } menu-dropdown-badge`}
                                                                >
                                                                    pro
                                                                </span>
                                                            )}
                                                        </span>
                                                    </Link>
                                                </li>
                                            );
                                        },
                                    )}
                                </ul>
                            </div>
                        )}
                    </li>
                );
            })}
        </ul>
    );

    // ==================================================
    // SIDEBAR LAYOUT
    // ==================================================

    return (
        <aside
            className={`fixed left-0 top-0 z-50 mt-16 flex h-screen flex-col border-r border-gray-200 bg-white px-5 text-gray-900 transition-all duration-300 ease-in-out dark:border-gray-800 dark:bg-gray-900 lg:mt-0 ${isExpanded || isMobileOpen
                ? "w-[290px]"
                : isHovered
                    ? "w-[290px]"
                    : "w-[90px]"
                } ${isMobileOpen
                    ? "translate-x-0"
                    : "-translate-x-full"
                } lg:translate-x-0`}
            onMouseEnter={() =>
                !isExpanded && setIsHovered(true)
            }
            onMouseLeave={() => setIsHovered(false)}
        >
            {/* ==========================================
                LOGO
            ========================================== */}

            <div
                className={`flex py-8 ${!isExpanded && !isHovered
                    ? "lg:justify-center"
                    : "justify-start"
                    }`}
            >
                <Link to="/" aria-label="Dashboard">
                    {showExpandedContent ? (
                        <>
                            <img
                                className="dark:hidden"
                                src="/images/logo/logo.png"
                                alt="Logo"
                                width={80}
                                height={40}
                            />

                            <img
                                className="hidden dark:block"
                                src="/images/logo/logo.png"
                                alt="Logo"
                                width={80}
                                height={40}
                            />
                        </>
                    ) : (
                        <img
                            src="/images/logo/logo.png"
                            alt="Logo"
                            width={32}
                            height={32}
                        />
                    )}
                </Link>
            </div>

            {/* ==========================================
                NAVIGATION
            ========================================== */}

            <div className="no-scrollbar flex flex-col overflow-y-auto duration-300 ease-linear">
                <nav
                    className="mb-6"
                    aria-label="Main navigation"
                >
                    <div className="flex flex-col gap-4">
                        <div>
                            <h2
                                className={`mb-4 flex text-xs uppercase leading-[20px] text-gray-400 ${!isExpanded && !isHovered
                                    ? "lg:justify-center"
                                    : "justify-start"
                                    }`}
                            >
                                {showExpandedContent ? (
                                    "Menu"
                                ) : (
                                    <HorizontaLDots className="size-6" />
                                )}
                            </h2>

                            {renderMenuItems(
                                visibleNavItems,
                                "main",
                            )}
                        </div>

                        {/* ==============================
                            OTHER MENU ITEMS
                        ============================== */}

                        {othersItems.length > 0 && (
                            <div>
                                <h2
                                    className={`mb-4 flex text-xs uppercase leading-[20px] text-gray-400 ${!isExpanded && !isHovered
                                        ? "lg:justify-center"
                                        : "justify-start"
                                        }`}
                                >
                                    {showExpandedContent ? (
                                        "Others"
                                    ) : (
                                        <HorizontaLDots />
                                    )}
                                </h2>

                                {renderMenuItems(
                                    othersItems,
                                    "others",
                                )}
                            </div>
                        )}
                    </div>
                </nav>

                {showExpandedContent && (
                    <SidebarWidget />
                )}
            </div>
        </aside>
    );
};

export default AppSidebar;
