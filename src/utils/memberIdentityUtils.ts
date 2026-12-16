import type {
    MemberIdentityRegion,
    MemberLookup,
} from "../types/MemberIdentityType";

interface NameFields {
    firstName?: string | null;

    otherNames?: string | null;

    lastName?: string | null;
}

export interface MemberDisplaySource extends NameFields {
    id?: string;

    fullName?: string | null;

    membershipNumber?: string | null;

    status?: string | null;

    email?: string | null;

    phoneNumber?: string | null;

    employeeNumber?: string | null;

    region?: MemberIdentityRegion | null;

    profile?: NameFields | null;

    user?: (
        NameFields & {
            email?: string | null;
            phoneNumber?: string | null;
        }
    ) | null;
}


// ======================================================
// NORMALIZE TEXT
// ======================================================

function cleanText(
    value?: string | null,
): string {
    return value?.trim() ?? "";
}


// ======================================================
// RESOLVE MEMBER NAME
// ======================================================

export function getMemberFullName(
    member?: MemberDisplaySource | null,
): string {
    if (!member) {
        return "Unknown member";
    }

    const fullName = cleanText(
        member.fullName,
    );

    if (fullName) {
        return fullName;
    }

    const firstName =
        cleanText(member.profile?.firstName) ||
        cleanText(member.firstName) ||
        cleanText(member.user?.firstName);

    const otherNames =
        cleanText(member.profile?.otherNames) ||
        cleanText(member.otherNames);

    const lastName =
        cleanText(member.profile?.lastName) ||
        cleanText(member.lastName) ||
        cleanText(member.user?.lastName);

    const resolvedName = [
        firstName,
        otherNames,
        lastName,
    ]
        .filter(Boolean)
        .join(" ");

    return (
        resolvedName ||
        cleanText(member.membershipNumber) ||
        "Unknown member"
    );
}


// ======================================================
// MEMBER DISPLAY LABEL
// ======================================================

export function getMemberLabel(
    member?: MemberDisplaySource | null,
): string {
    if (!member) {
        return "Unknown member";
    }

    const name = getMemberFullName(member);

    const membershipNumber = cleanText(
        member.membershipNumber,
    );

    if (
        !membershipNumber ||
        name === membershipNumber
    ) {
        return name;
    }

    return `${name} (${membershipNumber})`;
}


// ======================================================
// MEMBER DESCRIPTION
// ======================================================

export function getMemberDescription(
    member?: MemberDisplaySource | null,
): string {
    if (!member) {
        return "";
    }

    return [
        cleanText(member.region?.name),

        cleanText(member.status),

        cleanText(
            member.email ??
            member.user?.email,
        ),

        cleanText(
            member.phoneNumber ??
            member.user?.phoneNumber,
        ),
    ]
        .filter(Boolean)
        .join(" • ");
}


// ======================================================
// SEARCH NORMALIZATION
// ======================================================

function normalizeSearch(
    value: string,
): string {
    return value
        .normalize("NFKD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim();
}

function normalizePhone(
    value: string,
): string {
    const digits = value.replace(/\D/g, "");

    if (
        digits.startsWith("254") &&
        digits.length === 12
    ) {
        return `0${digits.slice(3)}`;
    }

    return digits;
}


// ======================================================
// SEARCH MEMBER
// ======================================================

export function matchesMemberSearch(
    member: MemberLookup,
    search: string,
): boolean {
    const terms = normalizeSearch(search)
        .split(/\s+/)
        .filter(Boolean);

    if (terms.length === 0) {
        return true;
    }

    const searchableText = normalizeSearch([
        getMemberFullName(member),

        member.firstName,

        member.lastName,

        member.membershipNumber,

        member.email,

        member.phoneNumber,

        member.employeeNumber,

        member.status,

        member.region?.name,

        member.branch?.name,

        member.chapter?.name,

        member.county?.name,

        member.group?.name,
    ]
        .filter(Boolean)
        .join(" "));

    const phone = normalizePhone(
        member.phoneNumber ?? "",
    );

    return terms.every((term) => {
        if (searchableText.includes(term)) {
            return true;
        }

        if (/^\+?\d{3,}$/.test(term)) {
            return phone.includes(
                normalizePhone(term),
            );
        }

        return false;
    });
}