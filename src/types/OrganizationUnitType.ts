export type OrganizationUnitType =
    | "REGION"
    | "BRANCH"
    | "CHAPTER"
    | "COUNTY"
    | "GROUP";

export interface OrganizationUnitReference {
    id: string;
    name: string;
    code: string;
    isActive: boolean;
}

export interface OrganizationBranchReference
    extends OrganizationUnitReference {
    regionId: string;
    region?: OrganizationUnitReference | null;
}

export interface OrganizationChapterReference
    extends OrganizationUnitReference {
    branchId: string;
    regionId?: string | null;
    branch?: OrganizationBranchReference | null;
}

export interface OrganizationUnit
    extends OrganizationUnitReference {
    description?: string | null;

    regionId?: string | null;
    branchId?: string | null;
    chapterId?: string | null;

    region?: OrganizationUnitReference | null;
    branch?: OrganizationBranchReference | null;
    chapter?: OrganizationChapterReference | null;

    createdAt: string;
    updatedAt: string;

    _count?: {
        members?: number;
        branches?: number;
        chapters?: number;
        counties?: number;
        groups?: number;
    };
}

export interface OrganizationUnitPayload {
    name: string;
    code: string;
    description?: string | null;

    regionId?: string | null;
    branchId?: string;
    chapterId?: string;
}

export type UpdateOrganizationUnitPayload =
    Partial<OrganizationUnitPayload>;

export interface OrganizationUnitFilters {
    search?: string;
    isActive?: boolean;

    regionId?: string;
    branchId?: string;
    chapterId?: string;

    page?: number;
    limit?: number;
}

export interface OrganizationUnitPagination {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
}

export interface OrganizationUnitList {
    items: OrganizationUnit[];
    pagination: OrganizationUnitPagination;
}

export interface OrganizationUnitResponse {
    success: boolean;
    message: string;
    data: OrganizationUnit;
}

export interface OrganizationUnitListResponse {
    success: boolean;
    message: string;
    data: OrganizationUnitList;
}

export type OrganizationParentField =
    | "regionId"
    | "branchId"
    | "chapterId";

export interface OrganizationUnitConfiguration {
    label: string;
    pluralLabel: string;
    endpoint: string;
    route: string;

    parentType?: OrganizationUnitType;
    parentField?: OrganizationParentField;
    parentLabel?: string;
    parentRequired?: boolean;
}