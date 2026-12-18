import {
    DEFAULT_MEETING_TIMEZONE,
    MEETING_STATUS_OPTIONS,
    MEETING_TYPE_OPTIONS,
    MEETING_MODE_OPTIONS,
} from "../constants/meetingConstants";

import type {
    MeetingStatus,
    MeetingType,
    MeetingMode,
    MeetingMember,
    MeetingAudience,
    MeetingAudienceInput,
    Meeting,
    CreateMeetingDto,
} from "../types/MeetingType";

export function getMeetingStatusLabel(
    status: MeetingStatus,
): string {
    return (
        MEETING_STATUS_OPTIONS.find(
            (item) => item.value === status,
        )?.label ?? status
    );
}

export function getMeetingTypeLabel(
    type: MeetingType,
): string {
    return (
        MEETING_TYPE_OPTIONS.find(
            (item) => item.value === type,
        )?.label ?? type
    );
}

export function getMeetingModeLabel(
    mode: MeetingMode,
): string {
    return (
        MEETING_MODE_OPTIONS.find(
            (item) => item.value === mode,
        )?.label ?? mode
    );
}

export function formatMeetingDate(
    value?: string | null,

    timezone = DEFAULT_MEETING_TIMEZONE,
): string {
    if (!value) {
        return "—";
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "Invalid date";
    }

    try {
        return new Intl.DateTimeFormat(
            "en-GB",
            {
                dateStyle: "medium",
                timeStyle: "short",
                timeZone: timezone,
            },
        ).format(date);
    } catch {
        return date.toLocaleString("en-GB");
    }
}

export function getMeetingMemberName(
    member?: MeetingMember | null,
): string {
    if (!member) {
        return "Member";
    }

    if (member.fullName?.trim()) {
        return member.fullName.trim();
    }

    const firstName =
        member.firstName ??
        member.profile?.firstName ??
        member.user?.firstName ??
        "";

    const lastName =
        member.lastName ??
        member.profile?.lastName ??
        member.user?.lastName ??
        "";

    return (
        `${firstName} ${lastName}`.trim() ||
        member.membershipNumber ||
        "Member"
    );
}

export function getMeetingAudienceLabel(
    audience: MeetingAudience,
): string {
    switch (audience.type) {
        case "GLOBAL":
            return "All Members";

        case "REGION":
            return (
                audience.region?.name ??
                "Selected Region"
            );

        case "BRANCH":
            return (
                audience.branch?.name ??
                "Selected Branch"
            );

        case "CHAPTER":
            return (
                audience.chapter?.name ??
                "Selected Chapter"
            );

        case "GROUP":
            return (
                audience.group?.name ??
                "Selected Group"
            );

        case "MEMBER":
            return getMeetingMemberName(
                audience.member,
            );

        default:
            return "Selected Audience";
    }
}

export function getAudienceKey(
    audience: MeetingAudienceInput,
): string {
    const identity =
        audience.regionId ??
        audience.branchId ??
        audience.chapterId ??
        audience.groupId ??
        audience.memberId ??
        "";

    return `${audience.type}:${identity}`;
}

export function normalizeMeetingAudiences(
    audiences: MeetingAudienceInput[],
): MeetingAudienceInput[] {
    if (
        audiences.some(
            (audience) => audience.type === "GLOBAL",
        )
    ) {
        return [{ type: "GLOBAL" }];
    }

    const unique = new Map<
        string,
        MeetingAudienceInput
    >();

    for (const audience of audiences) {
        unique.set(
            getAudienceKey(audience),
            audience,
        );
    }

    return [...unique.values()];
}

export function meetingToUpdateDto(
    meeting: Meeting,
): CreateMeetingDto {
    return {
        title: meeting.title,

        description: meeting.description,

        type: meeting.type,

        mode: meeting.mode,

        scheduledStartAt:
            meeting.scheduledStartAt,

        scheduledEndAt:
            meeting.scheduledEndAt,

        timezone: meeting.timezone,

        venue: meeting.venue,

        virtualMeetingUrl:
            meeting.virtualMeetingUrl,

        quorumType: meeting.quorumType,

        quorumValue: meeting.quorumValue,

        audiences: (
            meeting.audiences ?? []
        ).map((audience) => ({
            type: audience.type,

            ...(audience.regionId
                ? { regionId: audience.regionId }
                : {}),

            ...(audience.branchId
                ? { branchId: audience.branchId }
                : {}),

            ...(audience.chapterId
                ? { chapterId: audience.chapterId }
                : {}),

            ...(audience.groupId
                ? { groupId: audience.groupId }
                : {}),

            ...(audience.memberId
                ? { memberId: audience.memberId }
                : {}),
        })),
    };
}

export function validateMeetingForm(
    payload: CreateMeetingDto,
): string | null {
    if (!payload.title.trim()) {
        return "Meeting title is required.";
    }

    if (payload.title.trim().length > 255) {
        return "Meeting title must not exceed 255 characters.";
    }

    const start = new Date(
        payload.scheduledStartAt,
    );

    if (Number.isNaN(start.getTime())) {
        return "A valid meeting start date is required.";
    }

    if (payload.scheduledEndAt) {
        const end = new Date(
            payload.scheduledEndAt,
        );

        if (
            Number.isNaN(end.getTime()) ||
            end.getTime() <= start.getTime()
        ) {
            return "Meeting end time must be after the start time.";
        }
    }

    try {
        new Intl.DateTimeFormat(
            "en-GB",
            {
                timeZone: payload.timezone,
            },
        );
    } catch {
        return "Select a valid meeting timezone.";
    }

    if (payload.virtualMeetingUrl) {
        try {
            const url = new URL(
                payload.virtualMeetingUrl,
            );

            if (
                url.protocol !== "https:" ||
                url.username ||
                url.password
            ) {
                return "Enter a valid HTTPS meeting link.";
            }
        } catch {
            return "Enter a valid meeting link.";
        }
    }

    if (
        payload.quorumType !== "NONE"
    ) {
        const value = payload.quorumValue;

        if (
            typeof value !== "number" ||
            !Number.isInteger(value) ||
            value <= 0
        ) {
            return "Enter a valid quorum value.";
        }

        if (
            payload.quorumType === "PERCENTAGE" &&
            value > 100
        ) {
            return "Quorum percentage cannot exceed 100.";
        }
    }

    if (!payload.audiences.length) {
        return "Select at least one meeting audience.";
    }

    for (const audience of payload.audiences) {
        const fieldMap = {
            REGION: audience.regionId,
            BRANCH: audience.branchId,
            CHAPTER: audience.chapterId,
            GROUP: audience.groupId,
            MEMBER: audience.memberId,
        };

        if (
            audience.type !== "GLOBAL" &&
            !fieldMap[audience.type]
        ) {
            return "Complete all meeting audience selections.";
        }
    }

    return null;
}