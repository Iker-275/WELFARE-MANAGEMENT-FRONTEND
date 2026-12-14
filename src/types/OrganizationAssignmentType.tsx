import type {
    OrganizationResponse,
    OrganizationPaginatedData,
    OrganizationPosition,
} from "./OrganizationPositionType";

export type OrganizationScopeType =
    | "GLOBAL"
    | "REGION"
    | "BRANCH"
    | "CHAPTER"
    | "GROUP";

export const ORGANIZATION_SCOPE_TYPES: OrganizationScopeType[] = [
    "GLOBAL",
    "REGION",
    "BRANCH",
    "CHAPTER",
    "GROUP",
];

export interface OrganizationAssignmentUser {
    id: string;
    firstName: string | null;
    lastName: string | null;
    email: string | null;
    accountStatus: string;
}

export type OrganizationAssignmentAppointer =
    Omit<OrganizationAssignmentUser, "accountStatus">;

export interface OrganizationScopeRecord {
    id: string;
    name: string;
    code: string | null;
}

export interface OrganizationAssignment {
    id: string;

    userId: string;
    positionId: string;

    scopeType: OrganizationScopeType;

    regionId: string | null;
    branchId: string | null;
    chapterId: string | null;
    groupId: string | null;

    startsAt: string;
    endsAt: string | null;

    isActive: boolean;

    appointedById: string | null;
    notes: string | null;

    createdAt: string;
    updatedAt: string;

    user: OrganizationAssignmentUser;

    position: Pick<
        OrganizationPosition,
        "id" | "name" | "code" | "isActive"
    >;

    region: OrganizationScopeRecord | null;

    branch: (
        OrganizationScopeRecord & {
            regionId: string;
        }
    ) | null;

    chapter: (
        OrganizationScopeRecord & {
            regionId: string | null;
            branchId: string | null;
        }
    ) | null;

    group: (
        OrganizationScopeRecord & {
            chapterId: string;
        }
    ) | null;

    appointedBy: OrganizationAssignmentAppointer | null;
}

export interface CreateOrganizationAssignmentDto {
    userId: string;
    positionId: string;

    scopeType: OrganizationScopeType;

    regionId?: string | null;
    branchId?: string | null;
    chapterId?: string | null;
    groupId?: string | null;

    startsAt?: string;
    endsAt?: string | null;

    notes?: string | null;
}

export interface UpdateOrganizationAssignmentDto {
    startsAt?: string;
    endsAt?: string | null;
    notes?: string | null;
}

export interface OrganizationAssignmentFilters {
    search?: string;

    userId?: string;
    positionId?: string;

    scopeType?: OrganizationScopeType;

    regionId?: string;
    branchId?: string;
    chapterId?: string;
    groupId?: string;

    isActive?: boolean;
    effectiveOnly?: boolean;

    page?: number;
    limit?: number;

    sortBy?:
        | "createdAt"
        | "updatedAt"
        | "startsAt"
        | "endsAt"
        | "scopeType";

    sortOrder?: "asc" | "desc";
}

export type ResolveOrganizationApproversDto = {
    positionId: string;
    at?: string;
    excludeUserId?: string;
} & (
    | {
        scopeType: "GLOBAL";
        scopeId?: never;
    }
    | {
        scopeType: Exclude<
            OrganizationScopeType,
            "GLOBAL"
        >;

        scopeId: string;
    }
);

export type OrganizationAssignmentResponse =
    OrganizationResponse<OrganizationAssignment>;

export type OrganizationAssignmentsResponse =
    OrganizationResponse<
        OrganizationPaginatedData<OrganizationAssignment>
    >;