import type { Gender } from "./GenderType";
import type { MemberDetails } from "./MemberType";
import type { MemberIdentity } from "./MemberIdentityType";

export interface MemberManagementProfile {
    dateOfBirth?: string | null;

    nationalId?: string | null;

    address?: string | null;

    profilePhotoId?: string | null;
}

export interface MemberManagementEmployment {
    employeeNumber?: string;

    employerName?: string | null;

    jobTitle?: string | null;

    employmentStartAt?: string | null;

    employmentEndAt?: string | null;
}

export interface MemberOrganizationFields {
    regionId?: string | null;

    branchId?: string | null;

    chapterId?: string | null;

    countyId?: string | null;

    groupId?: string | null;
}

export interface UpdateMemberManagementDto
    extends MemberOrganizationFields {
    firstName?: string;

    lastName?: string;

    otherNames?: string | null;

    email?: string;

    phoneNumber?: string | null;

    gender?: Gender | null;

    formerMembershipNumber?: string | null;

    joinedAt?: string | null;

    profile?: MemberManagementProfile;

    employment?: MemberManagementEmployment;
}

export interface CreateMemberAccountDto
    extends UpdateMemberManagementDto {
    firstName: string;

    lastName: string;

    email: string;

    regionId: string;
}

export interface ManagedMember
    extends MemberDetails {
    firstName?: string | null;

    lastName?: string | null;

    otherNames?: string | null;

    fullName?: string;

    email?: string | null;

    phoneNumber?: string | null;

    user?: {
        id: string;

        firstName?: string | null;

        lastName?: string | null;

        email?: string | null;

        phoneNumber?: string | null;

        gender?: Gender | null;

        emailVerified?: boolean;

        phoneVerified?: boolean;

        requiresAccountSetup?: boolean;

        accountStatus?: string;

        userType?: string;
    } | null;
}

export interface MemberManagementResponse {
    success: boolean;

    message: string;

    data: ManagedMember;
}

export interface CreateMemberAccountResponse {
    success: boolean;

    message: string;

    data: {
        user: {
            id: string;

            email: string;

            firstName?: string | null;

            lastName?: string | null;

            requiresAccountSetup?: boolean;
        };

        member: MemberIdentity;
    };
}