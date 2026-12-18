import type {
    MeetingStatus,
    MeetingType,
    MeetingMode,
    MeetingAudienceType,
    MeetingQuorumType,
    MeetingAttendanceStatus,
    MeetingInvitationStatus,
} from "../types/MeetingType";

export const MEETING_STATUS_OPTIONS: {
    value: MeetingStatus;
    label: string;
}[] = [
    { value: "DRAFT", label: "Draft" },
    { value: "SCHEDULED", label: "Scheduled" },
    { value: "IN_PROGRESS", label: "In Progress" },
    { value: "COMPLETED", label: "Completed" },
    { value: "CANCELLED", label: "Cancelled" },
];

export const MEETING_TYPE_OPTIONS: {
    value: MeetingType;
    label: string;
}[] = [
    {
        value: "ANNUAL_GENERAL",
        label: "Annual General Meeting",
    },
    {
        value: "SPECIAL_GENERAL",
        label: "Special General Meeting",
    },
    {
        value: "COMMITTEE",
        label: "Committee Meeting",
    },
    {
        value: "ORDINARY",
        label: "Ordinary Meeting",
    },
    {
        value: "OTHER",
        label: "Other",
    },
];

export const MEETING_MODE_OPTIONS: {
    value: MeetingMode;
    label: string;
}[] = [
    { value: "PHYSICAL", label: "Physical" },
    { value: "VIRTUAL", label: "Virtual" },
    { value: "HYBRID", label: "Hybrid" },
];

export const MEETING_AUDIENCE_OPTIONS: {
    value: MeetingAudienceType;
    label: string;
}[] = [
    { value: "GLOBAL", label: "All Members" },
    { value: "REGION", label: "Region" },
    { value: "BRANCH", label: "Branch" },
    { value: "CHAPTER", label: "Chapter" },
    { value: "GROUP", label: "Group" },
    { value: "MEMBER", label: "Individual Member" },
];

export const MEETING_QUORUM_OPTIONS: {
    value: MeetingQuorumType;
    label: string;
}[] = [
    { value: "NONE", label: "No Quorum Required" },
    { value: "FIXED_COUNT", label: "Fixed Number" },
    { value: "PERCENTAGE", label: "Percentage" },
];

export const MEETING_ATTENDANCE_OPTIONS: {
    value: MeetingAttendanceStatus;
    label: string;
}[] = [
    { value: "NOT_RECORDED", label: "Not Recorded" },
    { value: "PRESENT", label: "Present" },
    { value: "ABSENT", label: "Absent" },
    { value: "EXCUSED", label: "Excused" },
];

export const MEETING_INVITATION_OPTIONS: {
    value: MeetingInvitationStatus;
    label: string;
}[] = [
    { value: "PENDING", label: "Awaiting Response" },
    { value: "ACCEPTED", label: "Accepted" },
    { value: "DECLINED", label: "Declined" },
];

export const MEETING_PERMISSIONS = {
    VIEW: "view-meetings",

    CREATE: "create-meetings",

    UPDATE: "update-meetings",

    SCHEDULE: "schedule-meetings",

    CANCEL: "cancel-meetings",

    CONDUCT: "conduct-meetings",

    ATTENDANCE: "manage-meeting-attendance",

    AGENDA: "manage-meeting-agenda",

    RESOLUTIONS: "manage-meeting-resolutions",

    VIEW_MINUTES: "view-meeting-minutes",

    MANAGE_MINUTES: "manage-meeting-minutes",

    PUBLISH_MINUTES: "publish-meeting-minutes",
} as const;

export const DEFAULT_MEETING_TIMEZONE =
    "Africa/Nairobi";

export const MEETING_STATUS_CLASSES: Record<
    MeetingStatus,
    string
> = {
    DRAFT:
        "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",

    SCHEDULED:
        "bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400",

    IN_PROGRESS:
        "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400",

    COMPLETED:
        "bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-400",

    CANCELLED:
        "bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400",
};