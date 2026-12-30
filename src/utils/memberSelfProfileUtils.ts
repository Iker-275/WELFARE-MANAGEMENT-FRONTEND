import type {
    MemberSelfProfileFormValues,
    MemberSelfProfileFormErrors,
    UpdateMemberSelfProfileDto,
} from "../types/MemberSelfProfileType";

import {
    toMemberDateInput,
    isValidMemberJoiningDate,
} from "./memberHistoryUtils";

// ======================================================
// INITIAL VALUES
// ======================================================

export function normalizeSelfProfileValues(
    values: MemberSelfProfileFormValues,
): MemberSelfProfileFormValues {
    return {
        firstName:
            values.firstName ?? "",

        lastName:
            values.lastName ?? "",

        otherNames:
            values.otherNames ?? "",

        gender:
            values.gender ?? "",

        dateOfBirth:
            toMemberDateInput(
                values.dateOfBirth,
            ),

        nationalId:
            values.nationalId ?? "",

        address:
            values.address ?? "",
    };
}

// ======================================================
// VALIDATE FORM
// ======================================================

export function validateSelfProfileForm(
    values: MemberSelfProfileFormValues,
): MemberSelfProfileFormErrors {
    const errors: MemberSelfProfileFormErrors = {};

    if (!values.firstName.trim()) {
        errors.firstName =
            "First name is required.";
    } else if (
        values.firstName.trim().length > 100
    ) {
        errors.firstName =
            "First name cannot exceed 100 characters.";
    }

    if (!values.lastName.trim()) {
        errors.lastName =
            "Last name is required.";
    } else if (
        values.lastName.trim().length > 100
    ) {
        errors.lastName =
            "Last name cannot exceed 100 characters.";
    }

    if (
        values.otherNames.trim().length > 150
    ) {
        errors.otherNames =
            "Other names cannot exceed 150 characters.";
    }

    if (
        values.dateOfBirth &&
        !isValidMemberJoiningDate(
            values.dateOfBirth,
        )
    ) {
        errors.dateOfBirth =
            "Enter a valid date of birth.";
    }

    if (
        values.nationalId.trim().length > 50
    ) {
        errors.nationalId =
            "National ID cannot exceed 50 characters.";
    }

    if (
        values.address.trim().length > 500
    ) {
        errors.address =
            "Address cannot exceed 500 characters.";
    }

    return errors;
}

// ======================================================
// BUILD CHANGED FIELDS ONLY
// ======================================================

export function buildSelfProfilePayload(
    values: MemberSelfProfileFormValues,

    initialValues: MemberSelfProfileFormValues,
): UpdateMemberSelfProfileDto {
    const payload: UpdateMemberSelfProfileDto = {};

    const changed = (
        field: keyof MemberSelfProfileFormValues,
    ) =>
        values[field].trim() !==
        initialValues[field].trim();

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
            values.otherNames.trim() || null;
    }

    if (changed("gender")) {
        payload.gender =
            values.gender || null;
    }

    if (changed("dateOfBirth")) {
        payload.dateOfBirth =
            values.dateOfBirth || null;
    }

    if (changed("address")) {
        payload.address =
            values.address.trim() || null;
    }

    // Only allow initial national ID entry.

    if (
        !initialValues.nationalId.trim() &&
        values.nationalId.trim()
    ) {
        payload.nationalId =
            values.nationalId.trim();
    }

    return payload;
}