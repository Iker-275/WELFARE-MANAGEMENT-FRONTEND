import type {
    MembershipStatus,
} from "./MemberType";

export interface MemberIdentityRegion {
    id: string;

    name: string;

    code?: string | null;
}

export interface MemberIdentity {
    id: string;

    membershipNumber: string;

    formerMembershipNumber?: string | null;

    joinedAt?: string | null;

    firstName: string | null;

    lastName: string | null;

    fullName: string;

    status: MembershipStatus;

    region: MemberIdentityRegion | null;
}

export interface MemberLookup extends MemberIdentity {
    email?: string | null;

    phoneNumber?: string | null;

    employeeNumber?: string | null;

    branch?: MemberIdentityRegion | null;

    chapter?: MemberIdentityRegion | null;

    county?: MemberIdentityRegion | null;

    group?: MemberIdentityRegion | null;
}

export interface MemberLookupFilters {
    search?: string;

    membershipNumber?: string;

    formerMembershipNumber?: string;

    status?: MembershipStatus;

    regionId?: string;

    branchId?: string;

    chapterId?: string;

    countyId?: string;

    groupId?: string;

    includeContact?: boolean;

    includeEmployment?: boolean;
}

export interface MemberLookupResponse {
    success: boolean;

    message: string;

    data: MemberLookup[];
}