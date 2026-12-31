export interface OrganizationSelection {
    regionId: string;

    branchId: string;

    chapterId: string;

    countyId: string;

    groupId: string;
}

export const EMPTY_ORGANIZATION_SELECTION:
    OrganizationSelection = {
        regionId: "",

        branchId: "",

        chapterId: "",

        countyId: "",

        groupId: "",
    };