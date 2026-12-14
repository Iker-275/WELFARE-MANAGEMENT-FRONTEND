export interface OrganizationPosition {
    id: string;
    name: string;
    code: string;
    description: string | null;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;

    _count?: {
        assignments: number;
    };
}

export interface CreateOrganizationPositionDto {
    name: string;
    code: string;
    description?: string | null;
}

export type UpdateOrganizationPositionDto =
    Partial<CreateOrganizationPositionDto>;

export interface OrganizationPositionFilters {
    search?: string;
    isActive?: boolean;

    page?: number;
    limit?: number;

    sortBy?:
        | "name"
        | "code"
        | "createdAt"
        | "updatedAt"
        | "isActive";

    sortOrder?: "asc" | "desc";
}

export interface OrganizationPaginatedData<T> {
    data: T[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}

export interface OrganizationResponse<T> {
    success: boolean;
    message: string;
    data: T;
}

export type OrganizationPositionResponse =
    OrganizationResponse<OrganizationPosition>;

export type OrganizationPositionsResponse =
    OrganizationResponse<
        OrganizationPaginatedData<OrganizationPosition>
    >;