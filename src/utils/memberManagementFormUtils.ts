import type { Gender } from "../types/GenderType";

import type {
    ManagedMember,
    CreateMemberAccountDto,
    UpdateMemberManagementDto,
} from "../types/MemberManagementType";

import {
    MAX_FORMER_MEMBERSHIP_NUMBER_LENGTH,
    normalizeFormerMembershipNumber,
    toMemberDateInput,
    isValidMemberJoiningDate,
} from "./memberHistoryUtils";

// ======================================================
// FORM TYPES
// ======================================================

export interface MemberManagementFormValues {
    firstName: string;

    lastName: string;

    otherNames: string;

    email: string;

    phoneNumber: string;

    gender: Gender | "";

    regionId: string;

    formerMembershipNumber: string;

    joinedAt: string;

    dateOfBirth: string;

    nationalId: string;

    address: string;

    employeeNumber: string;

    employerName: string;

    jobTitle: string;
}

export type MemberManagementFormErrors =
    Partial<
        Record<
            keyof MemberManagementFormValues,
            string
        >
    >;

// ======================================================
// HELPERS
// ======================================================

function nullableText(
    value: string,
): string | null {
    return value.trim() || null;
}

// ======================================================
// INITIAL FORM VALUES
// ======================================================

export function getMemberManagementFormValues(
    member?: ManagedMember | null,
): MemberManagementFormValues {
    return {
        firstName:
            member?.firstName ??
            member?.profile?.firstName ??
            member?.user?.firstName ??
            "",

        lastName:
            member?.lastName ??
            member?.profile?.lastName ??
            member?.user?.lastName ??
            "",

        otherNames:
            member?.otherNames ??
            member?.profile?.otherNames ??
            "",

        email:
            member?.email ??
            member?.user?.email ??
            "",

        phoneNumber:
            member?.phoneNumber ??
            member?.user?.phoneNumber ??
            "",

        gender:
            member?.profile?.gender ??
            member?.user?.gender ??
            "",

        regionId:
            member?.regionId ??
            member?.region?.id ??
            "",

        formerMembershipNumber:
            member?.formerMembershipNumber ??
            "",

        joinedAt:
            toMemberDateInput(
                member?.joinedAt,
            ),

        dateOfBirth:
            toMemberDateInput(
                member?.profile?.dateOfBirth,
            ),

        nationalId:
            member?.profile?.nationalId ??
            "",

        address:
            member?.profile?.address ??
            "",

        employeeNumber:
            member?.employment?.employeeNumber ??
            "",

        employerName:
            member?.employment?.employerName ??
            "",

        jobTitle:
            member?.employment?.jobTitle ??
            "",
    };
}

// ======================================================
// VALIDATE FORM
// ======================================================

export function validateMemberManagementForm(
    values: MemberManagementFormValues,
    {
        creating = false,
        allowEmailChange = false,
        initialValues,
    }: {
        creating?: boolean;

        allowEmailChange?: boolean;

        initialValues?: MemberManagementFormValues;
    } = {},
): MemberManagementFormErrors {
    const errors: MemberManagementFormErrors = {};

    if (values.firstName.trim().length < 2) {
        errors.firstName =
            "Enter a valid first name.";
    }

    if (values.lastName.trim().length < 2) {
        errors.lastName =
            "Enter a valid last name.";
    }

    const emailChanged =
        values.email.trim().toLowerCase() !==
        initialValues?.email.trim().toLowerCase();

    if (
        creating ||
        (allowEmailChange && emailChanged)
    ) {
        if (
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
                values.email.trim(),
            )
        ) {
            errors.email =
                "Enter a valid email address.";
        }
    }

    if (values.phoneNumber.trim()) {
        const phone =
            values.phoneNumber.replace(
                /[\s()-]/g,
                "",
            );

        if (
            !/^(?:\+254|254|0)[17]\d{8}$/.test(
                phone,
            )
        ) {
            errors.phoneNumber =
                "Enter a valid Kenyan phone number.";
        }
    }

    if (!values.regionId) {
        errors.regionId =
            "Select a membership region.";
    }

    // ==================================================
    // MEMBERSHIP HISTORY
    // ==================================================

    if (
        values.formerMembershipNumber.trim().length >
        MAX_FORMER_MEMBERSHIP_NUMBER_LENGTH
    ) {
        errors.formerMembershipNumber =
            "Former membership number cannot exceed 100 characters.";
    }

    if (
        !isValidMemberJoiningDate(
            values.joinedAt,
        )
    ) {
        errors.joinedAt =
            "Enter a valid joining date that is not in the future.";
    }

    // ==================================================
    // EMPLOYMENT
    // ==================================================

    const employmentProvided =
        Boolean(
            values.employeeNumber.trim() ||
            values.employerName.trim() ||
            values.jobTitle.trim(),
        );

    if (
        employmentProvided &&
        !values.employeeNumber.trim()
    ) {
        errors.employeeNumber =
            "Employee number is required when employment details are provided.";
    }

    // ==================================================
    // PERSONAL INFORMATION
    // ==================================================

    if (
        values.dateOfBirth &&
        !isValidMemberJoiningDate(
            values.dateOfBirth,
        )
    ) {
        errors.dateOfBirth =
            "Enter a valid date of birth.";
    }

    return errors;
}

// ======================================================
// BUILD CREATE PAYLOAD
// ======================================================

export function buildCreateMemberAccountPayload(
    values: MemberManagementFormValues,
): CreateMemberAccountDto {
    const payload: CreateMemberAccountDto = {
        firstName:
            values.firstName.trim(),

        lastName:
            values.lastName.trim(),

        email:
            values.email.trim().toLowerCase(),

        regionId:
            values.regionId,

        formerMembershipNumber:
            normalizeFormerMembershipNumber(
                values.formerMembershipNumber,
            ),

        joinedAt:
            values.joinedAt || null,
    };

    if (values.otherNames.trim()) {
        payload.otherNames =
            values.otherNames.trim();
    }

    if (values.phoneNumber.trim()) {
        payload.phoneNumber =
            values.phoneNumber.trim();
    }

    if (values.gender) {
        payload.gender =
            values.gender;
    }

    // ==================================================
    // PROFILE
    // ==================================================

    const profile = {
        ...(values.dateOfBirth
            ? {
                dateOfBirth:
                    values.dateOfBirth,
            }
            : {}),

        ...(values.nationalId.trim()
            ? {
                nationalId:
                    values.nationalId.trim(),
            }
            : {}),

        ...(values.address.trim()
            ? {
                address:
                    values.address.trim(),
            }
            : {}),
    };

    if (Object.keys(profile).length > 0) {
        payload.profile = profile;
    }

    // ==================================================
    // EMPLOYMENT
    // ==================================================

    if (values.employeeNumber.trim()) {
        payload.employment = {
            employeeNumber:
                values.employeeNumber.trim(),

            ...(values.employerName.trim()
                ? {
                    employerName:
                        values.employerName.trim(),
                }
                : {}),

            ...(values.jobTitle.trim()
                ? {
                    jobTitle:
                        values.jobTitle.trim(),
                }
                : {}),
        };
    }

    return payload;
}

// ======================================================
// BUILD UPDATE PAYLOAD
// ======================================================

export function buildUpdateMemberManagementPayload(
    values: MemberManagementFormValues,
    initialValues: MemberManagementFormValues,
    {
        allowEmailChange = false,
    }: {
        allowEmailChange?: boolean;
    } = {},
): UpdateMemberManagementDto {
    const payload: UpdateMemberManagementDto = {};

    const changed = (
        field: keyof MemberManagementFormValues,
    ) =>
        values[field].trim() !==
        initialValues[field].trim();

    // ==================================================
    // ACCOUNT IDENTITY
    // ==================================================

    if (changed("firstName")) {
        payload.firstName =
            values.firstName.trim();
    }

    if (changed("lastName")) {
        payload.lastName =
            values.lastName.trim();
    }

    if (changed("otherNames")) {
        payload.otherNames =
            nullableText(values.otherNames);
    }

    if (
        allowEmailChange &&
        changed("email")
    ) {
        payload.email =
            values.email.trim().toLowerCase();
    }

    if (changed("phoneNumber")) {
        payload.phoneNumber =
            nullableText(values.phoneNumber);
    }

    if (changed("gender")) {
        payload.gender =
            values.gender || null;
    }

    // ==================================================
    // MEMBERSHIP
    // ==================================================

    if (changed("regionId")) {
        payload.regionId =
            values.regionId || null;
    }

    if (changed("formerMembershipNumber")) {
        payload.formerMembershipNumber =
            normalizeFormerMembershipNumber(
                values.formerMembershipNumber,
            );
    }

    if (changed("joinedAt")) {
        payload.joinedAt =
            values.joinedAt || null;
    }

    // ==================================================
    // PROFILE
    // ==================================================

    const profile:
        NonNullable<
            UpdateMemberManagementDto["profile"]
        > = {};

    if (changed("dateOfBirth")) {
        profile.dateOfBirth =
            values.dateOfBirth || null;
    }

    if (changed("nationalId")) {
        profile.nationalId =
            nullableText(values.nationalId);
    }

    if (changed("address")) {
        profile.address =
            nullableText(values.address);
    }

    if (Object.keys(profile).length > 0) {
        payload.profile = profile;
    }

    // ==================================================
    // EMPLOYMENT
    // ==================================================

    const employment:
        NonNullable<
            UpdateMemberManagementDto["employment"]
        > = {};

    if (
        changed("employeeNumber") &&
        values.employeeNumber.trim()
    ) {
        employment.employeeNumber =
            values.employeeNumber.trim();
    }

    if (changed("employerName")) {
        employment.employerName =
            nullableText(values.employerName);
    }

    if (changed("jobTitle")) {
        employment.jobTitle =
            nullableText(values.jobTitle);
    }

    if (Object.keys(employment).length > 0) {
        payload.employment = employment;
    }

    return payload;
}