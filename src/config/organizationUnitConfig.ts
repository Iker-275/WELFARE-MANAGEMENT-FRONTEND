import type {
    OrganizationUnitConfiguration,
    OrganizationUnitType,
} from "../types/OrganizationUnitType";

export const ORGANIZATION_UNIT_PERMISSIONS = {
    MODULE: "module.regions.access",

    VIEW: "view_regions",

    MANAGE: "manage_regions",
} as const;

export const ORGANIZATION_UNIT_CONFIG: Record<
    OrganizationUnitType,
    OrganizationUnitConfiguration
> = {
    REGION: {
        label: "Region",
        pluralLabel: "Regions",
        endpoint: "/regions",
        route: "/regions",
    },

    BRANCH: {
        label: "Branch",
        pluralLabel: "Branches",
        endpoint: "/regions/branches",
        route: "/regions/branches",

        parentType: "REGION",
        parentField: "regionId",
        parentLabel: "Region",
        parentRequired: true,
    },

    CHAPTER: {
        label: "Chapter",
        pluralLabel: "Chapters",
        endpoint: "/regions/chapters",
        route: "/regions/chapters",

        parentType: "BRANCH",
        parentField: "branchId",
        parentLabel: "Branch",
        parentRequired: true,
    },

    COUNTY: {
        label: "County",
        pluralLabel: "Counties",
        endpoint: "/regions/counties",
        route: "/regions/counties",

        parentType: "REGION",
        parentField: "regionId",
        parentLabel: "Region",
        parentRequired: false,
    },

    GROUP: {
        label: "Group",
        pluralLabel: "Groups",
        endpoint: "/regions/groups",
        route: "/regions/groups",

        parentType: "CHAPTER",
        parentField: "chapterId",
        parentLabel: "Chapter",
        parentRequired: true,
    },
};

export const ORGANIZATION_UNIT_ORDER:
    OrganizationUnitType[] = [
        "REGION",
        "BRANCH",
        "CHAPTER",
        "COUNTY",
        "GROUP",
    ];