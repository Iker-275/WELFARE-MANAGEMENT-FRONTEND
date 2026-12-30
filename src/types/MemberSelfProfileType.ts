import type {
    Gender,
} from "./GenderType";

// ======================================================
// SELF-SERVICE UPDATE DTO
// ======================================================

export interface UpdateMemberSelfProfileDto {
    firstName?: string;

    lastName?: string;

    otherNames?: string | null;

    gender?: Gender | null;

    dateOfBirth?: string | null;

    nationalId?: string;

    address?: string | null;
}

// ======================================================
// FORM VALUES
// ======================================================

export interface MemberSelfProfileFormValues {
    firstName: string;

    lastName: string;

    otherNames: string;

    gender: Gender | "";

    dateOfBirth: string;

    nationalId: string;

    address: string;
}

// ======================================================
// VALIDATION ERRORS
// ======================================================

export type MemberSelfProfileFormErrors =
    Partial<
        Record<
            keyof MemberSelfProfileFormValues,
            string
        >
    >;