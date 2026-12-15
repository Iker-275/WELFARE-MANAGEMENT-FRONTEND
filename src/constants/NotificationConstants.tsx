
import type {
    NotificationChannel,
    NotificationType,
    NotificationPriority,
    NotificationStatus,
    NotificationAudienceCriterionType,
} from "../types/NotificationType";

export const NOTIFICATION_CHANNELS: NotificationChannel[] = [
    "SYSTEM",
    "EMAIL",
    "SMS",
];

export const NOTIFICATION_CHANNEL_LABELS: Record<
    NotificationChannel,
    string
> = {
    SYSTEM: "In-app notification",
    EMAIL: "Email",
    SMS: "SMS",
};

export const NOTIFICATION_TYPES: NotificationType[] = [
    "SYSTEM",
    "ANNOUNCEMENT",
    "OTP",
    "SECURITY_ALERT",
    "PAYMENT",
    "CONTRIBUTION",
    "CLAIM",
    "MEETING",
    "ELECTION",
    "REMINDER",
];

export const MANUAL_NOTIFICATION_TYPES = NOTIFICATION_TYPES.filter(
    (
        type,
    ): type is Exclude<NotificationType, "OTP"> =>
        type !== "OTP",
);

export const NOTIFICATION_PRIORITIES: NotificationPriority[] = [
    "LOW",
    "NORMAL",
    "HIGH",
    "URGENT",
];

export const NOTIFICATION_STATUSES: NotificationStatus[] = [
    "DRAFT",
    "SCHEDULED",
    "QUEUED",
    "PROCESSING",
    "COMPLETED",
    "PARTIALLY_COMPLETED",
    "FAILED",
    "CANCELLED",
];

export const NOTIFICATION_AUDIENCE_CRITERIA: {
    value: NotificationAudienceCriterionType;
    label: string;
}[] = [
    { value: "USER_IDS", label: "Specific users" },
    { value: "MEMBER_IDS", label: "Specific members" },
    { value: "ROLE_IDS", label: "User roles" },
    { value: "USER_TYPES", label: "User types" },
    { value: "ACCOUNT_STATUSES", label: "Account statuses" },
    { value: "MEMBERSHIP_STATUSES", label: "Membership statuses" },
    { value: "REGION_IDS", label: "Regions" },
    { value: "BRANCH_IDS", label: "Branches" },
    { value: "CHAPTER_IDS", label: "Chapters" },
    { value: "COUNTY_IDS", label: "Counties" },
    { value: "GROUP_IDS", label: "Groups" },
    {
        value: "ORGANIZATION_POSITIONS",
        label: "Organization positions",
    },
];

export const NOTIFICATION_USER_TYPES = [
    "MEMBER",
    "STAFF",
    "ADMIN",
] as const;

export const NOTIFICATION_ACCOUNT_STATUSES = [
    "ACTIVE",
] as const;

export const NOTIFICATION_MEMBERSHIP_STATUSES = [
    "PENDING",
    "ACTIVE",
    "SUSPENDED",
    "RETIRED",
    "RESIGNED",
] as const;

export const NOTIFICATION_PERMISSIONS = {
    CREATE: "notification.create",
    READ: "notification.read",
    PREVIEW_AUDIENCE: "notification.audience.preview",
    QUEUE: "notification.queue",
    CANCEL: "notification.cancel",
    READ_RECIPIENTS: "notification.recipient.read",
    READ_DELIVERIES: "notification.delivery.read",
} as const;

export const NOTIFICATION_DEFAULT_PAGE_SIZE = 20;

export const NOTIFICATION_PAGE_SIZES = [
    10,
    20,
    50,
    100,
];
