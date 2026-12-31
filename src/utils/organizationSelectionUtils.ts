import type {
    OrganizationSelection,
} from "../types/OrganizationSelectionType";

export function updateOrganizationSelection(
    current: OrganizationSelection,

    field: keyof OrganizationSelection,

    value: string,
): OrganizationSelection {
    if (current[field] === value) {
        return current;
    }

    switch (field) {
        case "regionId":
            return {
                regionId: value,

                branchId: "",

                chapterId: "",

                countyId: "",

                groupId: "",
            };

        case "branchId":
            return {
                ...current,

                branchId: value,

                chapterId: "",

                groupId: "",
            };

        case "chapterId":
            return {
                ...current,

                chapterId: value,

                groupId: "",
            };

        case "countyId":
            return {
                ...current,

                countyId: value,
            };

        case "groupId":
            return {
                ...current,

                groupId: value,
            };
    }
}

export function validateOrganizationSelection(
    selection: OrganizationSelection,
    regionRequired = false,
): string | null {
    if (
        regionRequired &&
        !selection.regionId
    ) {
        return "Select a region.";
    }

    if (
        selection.branchId &&
        !selection.regionId
    ) {
        return "Select a region before selecting a branch.";
    }

    if (
        selection.chapterId &&
        !selection.branchId
    ) {
        return "Select a branch before selecting a chapter.";
    }

    if (
        selection.groupId &&
        !selection.chapterId
    ) {
        return "Select a chapter before selecting a group.";
    }

    return null;
}